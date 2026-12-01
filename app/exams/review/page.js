import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getTeacherExamQueue } from "../actions";
import TeacherExamReview from "./teacher-exam-review";

export const metadata={title:"Review Written Exams | English Brain Challenge"};
export default function TeacherExamReviewPage(){return <Suspense fallback={<main className="exam-shell">Loading teacher review queue…</main>}><TeacherExamReviewContent/></Suspense>;}
async function TeacherExamReviewContent(){await connection();const data=await getTeacherExamQueue();return <main className="exam-page"><header className="exam-header"><Link href="/" className="downloads-brand">English Brain Challenge</Link><nav><Link href="/admin">Admin</Link><Link href="/exams">Exam papers</Link></nav></header><div className="exam-shell"><section className="exam-hero"><span>TEACHER WORKSPACE</span><h1>Written answer review</h1><p>Review student responses using the marking guidance and finalize provisional scores.</p></section>{data.attempts?<TeacherExamReview attempts={data.attempts}/>:<p className="exam-status-message">{data.error}</p>}</div></main>;}
