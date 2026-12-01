"use server";

import { createClient } from "../lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { gradePercentage,defaultGradingScale } from "../lib/grading";
import { examPapers,markExam,sanitizePaper } from "./exam-content";

async function session(){if(!isSupabaseConfigured())return {user:null};const supabase=await createClient();if(!supabase)return {user:null};const {data:{user},error}=await supabase.auth.getUser();return {user:error?null:user};}
function service(){const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key||!isSupabaseConfigured())return null;return createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL,key,{auth:{autoRefreshToken:false,persistSession:false}});}
const validPaper=(number)=>examPapers.find((paper)=>paper.number===Number(number));
async function gradingScale(admin){const {data}=await admin.from("grading_scale").select("minimum_percentage,grade,remarks").order("minimum_percentage",{ascending:false});return data?.length===5?data.map(row=>({min:row.minimum_percentage,grade:row.grade,remarks:row.remarks})):defaultGradingScale;}
async function examinationPassMark(admin){const {data}=await admin.from("examination_settings").select("pass_mark").eq("id",true).maybeSingle();return Number.isInteger(data?.pass_mark)?data.pass_mark:50;}

export async function getExaminationPassMark(){const {user}=await session();if(!user||!['admin','teacher'].includes(user.app_metadata?.role))return {passMark:50};const admin=service();return {passMark:admin?await examinationPassMark(admin):50};}

export async function saveExaminationPassMark(passMark){const {user}=await session();if(!user||user.app_metadata?.role!=="admin")return {error:"Administrator access is required."};if(!Number.isInteger(passMark)||passMark<0||passMark>100)return {error:"Enter a pass mark from 0 to 100."};const admin=service();if(!admin)return {error:"Secure database access is not configured."};const {error}=await admin.from("examination_settings").upsert({id:true,pass_mark:passMark,updated_at:new Date().toISOString()},{onConflict:"id"});return error?{error:"The pass mark could not be saved."}:{success:true};}

export async function startExamAttempt(paperNumber,mode){
  const paper=validPaper(paperNumber);if(!paper||!['practice','exam'].includes(mode))return {error:"Choose a valid paper and mode."};
  const {user}=await session();if(mode==="exam"&&!user)return {error:"Sign in before starting a timed examination."};
  const admin=service();if(!user||!admin){if(mode==="exam")return {error:"Secure exam storage is not configured. Please contact your teacher."};return {id:null,startedAt:new Date().toISOString(),endsAt:null,saved:false};}
  const startedAt=new Date();const endsAt=mode==="exam"?new Date(startedAt.getTime()+paper.durationMinutes*60000):null;
  const {data:profile}=await admin.from("students").select("full_name").eq("student_id",user.id).maybeSingle();
  const {data,error}=await admin.from("examination_attempts").insert({student_id:user.id,student_name:profile?.full_name||user.user_metadata?.full_name||user.email||"Student",paper_number:paper.number,paper_title:paper.title,mode,status:"in_progress",started_at:startedAt.toISOString(),ends_at:endsAt?.toISOString()||null,answers:{}}).select("id").single();
  if(error)return {error:"Your attempt could not be started. Run the examinations database migration and try again."};
  return {id:data.id,startedAt:startedAt.toISOString(),endsAt:endsAt?.toISOString()||null,saved:true};
}

export async function saveExamAnswers(attemptId,paperNumber,answers){
  if(!attemptId||typeof answers!=="object"||!answers||Array.isArray(answers))return {ok:false};const paper=validPaper(paperNumber);if(!paper)return {ok:false};
  const {user}=await session();const admin=service();if(!user||!admin)return {ok:false};
  const safe={};for(const [key,value]of Object.entries(answers)){const index=Number(key);if(!Number.isInteger(index)||index<0||index>=paper.questions.length||typeof value!=="string")return {ok:false};safe[index]=value.slice(0,2000);}
  const {data:attempt}=await admin.from("examination_attempts").select("paper_number,ends_at,status").eq("id",attemptId).eq("student_id",user.id).maybeSingle();if(!attempt||attempt.paper_number!==paper.number||attempt.status!=="in_progress"||(attempt.ends_at&&Date.now()>new Date(attempt.ends_at).getTime()))return {ok:false};
  const {error}=await admin.from("examination_attempts").update({answers:safe,last_saved_at:new Date().toISOString()}).eq("id",attemptId).eq("student_id",user.id).eq("status","in_progress");return {ok:!error};
}

export async function checkPracticeAnswer(paperNumber,index,value){
  const {user}=await session();if(!user)return {error:"Sign in to check practice answers."};if(!['admin','teacher'].includes(user.app_metadata?.role)){const admin=service();if(admin){const {data:active}=await admin.from("examination_attempts").select("id").eq("student_id",user.id).eq("mode","exam").eq("status","in_progress").limit(1);if(active?.length)return {error:"Answer feedback is disabled while your timed examination is in progress."};}}
  const paper=validPaper(paperNumber);const question=paper?.questions[Number(index)];if(!question||question.type==="written"||typeof value!=="string")return {error:"This response is reviewed when you submit the paper."};
  const result=markExam(paper,{[Number(index)]:value}).review[Number(index)];return {correct:result.awarded===question.marks,answer:result.correctAnswer,explanation:result.explanation};
}

export async function submitExamAttempt(paperNumber,mode,attemptId,answers){
  const paper=validPaper(paperNumber);if(!paper||!['practice','exam'].includes(mode)||!answers||typeof answers!=="object"||Array.isArray(answers))return {error:"This submission could not be verified."};
  const sanitized={};for(const [key,value]of Object.entries(answers)){const index=Number(key);if(!Number.isInteger(index)||index<0||index>=paper.questions.length||typeof value!=="string")return {error:"An answer could not be verified."};sanitized[index]=value.slice(0,2000);}
  const result=markExam(paper,sanitized);const {user}=await session();const admin=service();
  if(!user||!admin){if(mode==="exam")return {error:"Sign in and configure secure storage to submit an examination."};return {result,saved:false};}
  if(!attemptId)return {error:"Start a new attempt before submitting."};
  const {data:attempt,error:readError}=await admin.from("examination_attempts").select("id,paper_number,status,mode,ends_at,answers").eq("id",attemptId).eq("student_id",user.id).maybeSingle();
  if(readError||!attempt||attempt.paper_number!==paper.number||attempt.status!=="in_progress"||attempt.mode!==mode)return {error:"This attempt is no longer open."};
  const expired=mode==="exam"&&attempt.ends_at&&Date.now()>new Date(attempt.ends_at).getTime();
  const finalAnswers=expired?(attempt.answers||{}):sanitized;
  const finalResult=expired?markExam(paper,finalAnswers):result;
  const grade=gradePercentage(finalResult.percentage,await gradingScale(admin));const passMark=await examinationPassMark(admin);const status=finalResult.isProvisional?"pending_review":"submitted";const submittedAt=new Date().toISOString();
  const {data:savedAttempt,error}=await admin.from("examination_attempts").update({answers:finalAnswers,total_questions:paper.totalQuestions,total_marks:paper.totalMarks,score:finalResult.score,percentage:finalResult.percentage,correct_count:finalResult.correct,wrong_count:finalResult.wrong,unanswered_count:finalResult.unanswered,pending_marks:finalResult.pendingMarks,grade:grade.grade,remarks:grade.remarks,pass_mark:passMark,passed:finalResult.percentage>=passMark,status,submitted_at:submittedAt,topic_results:finalResult.topics,review_items:finalResult.review}).eq("id",attemptId).eq("student_id",user.id).eq("status","in_progress").select("id").maybeSingle();
  if(error||!savedAttempt)return {error:"This attempt has already been submitted or your result could not be saved."};
  return {result:{...finalResult,grade:grade.grade,remarks:grade.remarks,passMark,passed:finalResult.percentage>=passMark,submittedAt},saved:true,attemptId,expired:Boolean(expired)};
}

export async function getOpenExamAttempt(paperNumber,mode){const paper=validPaper(paperNumber);const {user}=await session();const admin=service();if(!paper||!user||!admin)return null;const {data}=await admin.from("examination_attempts").select("id,started_at,ends_at,answers").eq("student_id",user.id).eq("paper_number",paper.number).eq("mode",mode).eq("status","in_progress").order("started_at",{ascending:false}).limit(1).maybeSingle();return data||null;}

export async function getExamReview(attemptId){
  const {user}=await session();const admin=service();if(!user||!admin)return {error:"Sign in to review a saved examination."};
  const {data:attempt,error}=await admin.from("examination_attempts").select("student_id,student_name,paper_number,paper_title,mode,status,answers,total_questions,total_marks,pass_mark,passed,score,percentage,correct_count,wrong_count,unanswered_count,pending_marks,grade,remarks,topic_results,review_items,submitted_at,teacher_marks,teacher_feedback").eq("id",attemptId).maybeSingle();
  if(error||!attempt||attempt.student_id!==user.id&&!['admin','teacher'].includes(user.app_metadata?.role))return {error:"That result is not available to this account."};if(attempt.status==="in_progress")return {error:"Answer keys are available after submission."};
  if(!["admin","teacher"].includes(user.app_metadata?.role)){const {data:active}=await admin.from("examination_attempts").select("id").eq("student_id",user.id).eq("mode","exam").eq("status","in_progress").neq("id",attemptId).limit(1);if(active?.length)return {error:"Answer review is paused while you have another timed examination in progress."};}
  const paper=validPaper(attempt.paper_number);if(!paper)return {error:"This paper is no longer available."};
  const result=markExam(paper,attempt.answers||{});return {attempt,result:{...result,totalQuestions:attempt.total_questions||paper.totalQuestions,totalMarks:attempt.total_marks||paper.totalMarks,review:attempt.review_items?.length?attempt.review_items:result.review,topics:attempt.topic_results||result.topics,grade:attempt.grade,remarks:attempt.remarks,score:attempt.score,passed:attempt.passed,passMark:attempt.pass_mark??50,teacherMarks:attempt.teacher_marks,teacherFeedback:attempt.teacher_feedback},paper:sanitizePaper(paper)};
}

export async function getExamDashboardSummary(){
  const {user}=await session();if(!user)return {attempts:[],papersAvailable:examPapers.length,loggedIn:false,role:null};const admin=service();if(!admin)return {attempts:[],papersAvailable:examPapers.length,loggedIn:true,role:user.app_metadata?.role||"student"};
  const {data}=await admin.from("examination_attempts").select("id,paper_number,paper_title,mode,status,score,percentage,grade,remarks,correct_count,wrong_count,unanswered_count,pending_marks,topic_results,started_at,submitted_at").eq("student_id",user.id).neq("status","in_progress").order("submitted_at",{ascending:false}).limit(200);
  return {attempts:data||[],papersAvailable:examPapers.length,loggedIn:true,role:user.app_metadata?.role||"student"};
}

export async function getExamAnswerGuides(){
  const {user}=await session();if(!user)return {error:"Sign in to open the answer guides."};const admin=service();if(!admin)return {error:"Secure answer guide access is not configured."};
  if(!["admin","teacher"].includes(user.app_metadata?.role)){const {data:active}=await admin.from("examination_attempts").select("id").eq("student_id",user.id).eq("status","in_progress").eq("mode","exam").limit(1);if(active?.length)return {blocked:true,error:"Answer guides are locked while your timed examination is in progress."};}
  return {guides:examPapers.map(paper=>({number:paper.number,title:paper.title,answers:paper.questions.map((question,index)=>({number:index+1,prompt:question.prompt,area:question.area,answer:question.answer||question.sampleAnswer,explanation:question.explanation||question.criteria,marks:question.marks,alternatives:question.alternatives||[]}))}))};
}

export async function getTeacherExamQueue(){const {user}=await session();if(!user||!["admin","teacher"].includes(user.app_metadata?.role))return {error:"Teacher access is required."};const admin=service();if(!admin)return {error:"Secure database access is not configured."};const {data,error}=await admin.from("examination_attempts").select("id,student_id,student_name,paper_number,paper_title,answers,score,percentage,pending_marks,started_at,submitted_at,review_items").eq("status","pending_review").order("submitted_at",{ascending:true}).limit(200);return {attempts:error?[]:data||[]};}

export async function markWrittenResponses(attemptId,marks,feedback){
  const {user}=await session();
  if(!user||!["admin","teacher"].includes(user.app_metadata?.role))return {error:"Teacher access is required."};
  if(!Array.isArray(marks)||marks.length!==5||marks.some((mark)=>!Number.isInteger(mark)||mark<0||mark>3)||typeof feedback!=="string"||feedback.length>1000)return {error:"Enter a mark from 0 to 3 for each written response and feedback under 1,000 characters."};
  const admin=service();if(!admin)return {error:"Secure database access is not configured."};
  const {data:attempt,error:fetchError}=await admin.from("examination_attempts").select("paper_number,score,answers,review_items,topic_results,correct_count,wrong_count,unanswered_count,pass_mark,status").eq("id",attemptId).maybeSingle();
  if(fetchError||!attempt||attempt.status!=="pending_review")return {error:"This attempt is not awaiting teacher review."};
  const paper=validPaper(attempt.paper_number);const writtenIndexes=paper.questions.map((question,index)=>question.type==="written"?index:-1).filter(index=>index>=0);
  if(writtenIndexes.length!==5)return {error:"The paper marking guide is unavailable."};
  let added=0;let fullCredit=0;let incorrectWritten=0;let unansweredWritten=0;const review=[...(attempt.review_items||[])];const topics=[...(attempt.topic_results||[])];
  for(let i=0;i<5;i++){
    const index=writtenIndexes[i],question=paper.questions[index],award=marks[i];added+=award;
    const response=String(attempt.answers?.[index]||"").trim();if(award===question.marks)fullCredit++;else if(response)incorrectWritten++;else unansweredWritten++;
    const row=review.find(item=>item.number===index+1);if(row){row.awarded=award;row.explanation=`Teacher marking: ${award}/${question.marks}. ${feedback.trim()}`;}
    const topic=topics.find(item=>item.name===question.area);if(topic){topic.awarded+=award;if(response)topic.attempted++;topic.percentage=topic.total?Math.round(topic.awarded/topic.total*100):0;}
  }
  const score=Math.min(100,(attempt.score||0)+added);const grade=gradePercentage(score,await gradingScale(admin));
  const passMark=Number.isInteger(attempt.pass_mark)?attempt.pass_mark:await examinationPassMark(admin);
  const {data:updated,error}=await admin.from("examination_attempts").update({score,percentage:score,passed:score>=passMark,correct_count:(attempt.correct_count||0)+fullCredit,wrong_count:(attempt.wrong_count||0)+incorrectWritten,unanswered_count:(attempt.unanswered_count||0)+unansweredWritten,pending_marks:0,status:"submitted",teacher_marks:marks,teacher_feedback:feedback.trim(),review_items:review,topic_results:topics}).eq("id",attemptId).eq("status","pending_review").select("id").maybeSingle();
  if(error||!updated)return {error:"Marks could not be saved. Try again."};
  return {success:true};
}

export async function getPublicExamPapers(){return examPapers.map(({number,title,durationMinutes,totalQuestions,totalMarks,instructions})=>({number,title,durationMinutes,totalQuestions,totalMarks,instructions}));}
