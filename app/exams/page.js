import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getExamDashboardSummary,getPublicExamPapers } from "./actions";
import "./results.css";
import ExamCentre from "./exam-centre";

export const metadata={title:"Exam Papers & Past Papers Revision | English Brain Challenge",description:"Prepare with original English practice examination papers and review your results."};
export default function ExamsPage(){return <Suspense fallback={<main className="exam-shell">Loading examination papers…</main>}><ExamCentrePage/></Suspense>;}
async function ExamCentrePage(){await connection();const [papers,summary]=await Promise.all([getPublicExamPapers(),getExamDashboardSummary()]);return <main className="exam-page"><header className="exam-header"><Link href="/" className="downloads-brand">English Brain Challenge</Link><nav><Link href="/dashboard">Student dashboard</Link><Link href="/downloads">Downloads Centre</Link><Link href="/exam-answers">Answer guides</Link></nav></header><ExamCentre papers={papers} summary={summary}/></main>;}
