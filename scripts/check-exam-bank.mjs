import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");
const quizModule={exports:{}};
const quizSource=read("../app/quizzes/quiz-bank.js").replace(/\bexport\s+/g,"");
new Function("module","exports",`${quizSource}\nmodule.exports={quizQuestionBank};`)(quizModule,quizModule.exports);
const examModule={exports:{}};
const examSource=read("../app/exams/exam-content.js")
  .replace('import "server-only";','')
  .replace('import { quizQuestionBank } from "../quizzes/quiz-bank";','const {quizQuestionBank}=__quizModule;')
  .replace(/\bexport\s+/g,"");
new Function("module","exports","__quizModule",`${examSource}\nmodule.exports={examPapers,sanitizePaper,markExam};`)(examModule,examModule.exports,quizModule.exports);

const {examPapers,sanitizePaper,markExam}=examModule.exports;
assert.equal(examPapers.length,5,"exactly five papers are available");
for(const paper of examPapers){
  assert.equal(paper.questions.length,50,`${paper.title} has 50 questions`);
  assert.equal(paper.totalMarks,100,`${paper.title} totals 100 marks`);
  assert.equal(new Set(paper.questions.map(question=>question.id)).size,50,`${paper.title} question IDs are unique`);
  assert.deepEqual(paper.questions.map(question=>question.number),Array.from({length:50},(_,index)=>index+1));
  assert.equal(paper.questions.filter(question=>question.type==="written").length,5,`${paper.title} includes written responses`);
  assert.equal(paper.questions.filter(question=>question.passage).length,5,`${paper.title} includes five reading items`);
  for(const question of paper.questions.filter(item=>item.type!=="written"))assert.ok(String(question.answer||"").trim(),`${paper.title} question ${question.number} has a nonempty marking key`);
  const safe=sanitizePaper(paper);
  for(const question of safe.questions){for(const secret of ["answer","alternatives","explanation","sampleAnswer","criteria"])assert.equal(Object.hasOwn(question,secret),false,`${secret} is not sent with active paper data`);}
  const allObjectiveCorrect=Object.fromEntries(paper.questions.flatMap((question,index)=>question.type==="written"?[]:[[index,question.answer]]));
  const provisional=markExam(paper,allObjectiveCorrect);
  assert.equal(provisional.score,85,`${paper.title} automatically awards 85 objective marks`);
  assert.equal(provisional.correct,45,`${paper.title} counts correct objective responses`);
  assert.equal(provisional.pendingMarks,15,`${paper.title} reserves 15 marks for teacher review`);
  assert.equal(provisional.isProvisional,true,`${paper.title} is provisional until written marking`);
}
console.log("Verified five 50-question papers, 100 marks each, written and reading items, and sanitized active-exam payloads.");
