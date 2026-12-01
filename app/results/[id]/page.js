import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import { isSupabaseConfigured } from "../../lib/supabase/config";

export const metadata = { title:"Quiz Result | English Brain Challenge" };

export default async function ResultPage({ params }) {
  if (!isSupabaseConfigured()) redirect("/login?setup=missing");
  const { id } = await params;
  const supabase = await createClient();
  const { data:{ user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/results/${id}`)}`);
  const { data } = await supabase.from("quiz_results").select("*").eq("id",id).eq("student_id",user.id).maybeSingle();
  if (!data) notFound();
  return <main className="student-dashboard"><div className="dashboard-shell result-page"><Link href="/dashboard">← Back to dashboard</Link><section className="dashboard-panel result-sheet"><div className="dashboard-eyebrow">QUIZ RESULT · {new Intl.DateTimeFormat("en",{dateStyle:"long"}).format(new Date(data.completed_at))}</div><h1>{data.quiz_title}</h1><p className="result-student">{data.student_name} · {data.subject} · {data.difficulty}</p><div className="result-grade-hero"><b>{data.grade}</b><div><strong>{data.percentage}%</strong><span>{data.remarks}</span></div></div><div className="grading-bar result-progress"><span style={{width:`${data.percentage}%`}} /></div><div className="result-metrics"><span>Score <b>{data.marks_awarded}/{data.total_marks}</b></span><span>Correct <b>{data.correct_answers}</b></span><span>Incorrect <b>{data.wrong_answers}</b></span><span>Total questions <b>{data.total_questions}</b></span></div><h2>Answer review</h2><div className="result-answer-list">{data.answers.map((item,index)=><article key={index} className={item.isCorrect?"correct":"incorrect"}><strong>{index+1}. {item.prompt}</strong><small>Your answer: {item.selected || "Not answered"} · Correct answer: {item.correctAnswer}</small><p>{item.explanation}</p></article>)}</div><Link className="dashboard-home-link" href="/quizzes">Take another quiz →</Link></section></div></main>;
}
