import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExamRunner from "../exam-runner";
import { examPapers,sanitizePaper } from "../exam-content";

export async function generateMetadata({params}){const {paper:raw}=await params;const paper=examPapers.find(item=>item.number===Number(raw));return {title:paper?`${paper.title} | English Brain Challenge`:"Examination | English Brain Challenge"};}
export default function ExamPaperPage({params,searchParams}){return <Suspense fallback={<main className="exam-shell">Loading your paper…</main>}><ExamPaperContent params={params} searchParams={searchParams}/></Suspense>;}
async function ExamPaperContent({params,searchParams}){const [{paper:raw},{mode:requestedMode}]=await Promise.all([params,searchParams]);const paper=examPapers.find(item=>item.number===Number(raw));if(!paper)notFound();const mode=requestedMode==="exam"?"exam":"practice";return <ExamRunner paper={sanitizePaper(paper)} mode={mode}/>;}
