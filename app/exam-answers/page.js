import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getExamAnswerGuides } from "../exams/actions";
import ExamAnswerGuides from "./exam-answer-guides";

export const metadata={title:"Exam Answers & Marking Guides | English Brain Challenge"};
export default function ExamAnswersPage(){return <Suspense fallback={<main className="exam-shell">Loading answer guides…</main>}><ExamAnswersContent/></Suspense>;}
async function ExamAnswersContent(){await connection();const data=await getExamAnswerGuides();return <main className="exam-page"><header className="exam-header"><Link href="/" className="downloads-brand">English Brain Challenge</Link><nav><Link href="/exams">Exam papers</Link><Link href="/downloads">Downloads Centre</Link><Link href="/dashboard">Student dashboard</Link></nav></header><div className="exam-shell"><section className="exam-hero"><span>LEARN FROM EVERY ANSWER</span><h1>Exam Answers &amp; Marking Guides</h1><p>Use the explanations to understand the rule, then return to any question you found challenging.</p></section>{data.guides?<ExamAnswerGuides guides={data.guides}/>:<p className="exam-status-message" role="status">{data.error||"Answer guides are unavailable."} {data.blocked&&<Link href="/exams">Return to your examination</Link>}</p>}</div></main>;}
