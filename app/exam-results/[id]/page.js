import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getExamReview } from "../../exams/actions";
import PrintResultButton from "./print-result-button";
import "../../exams/results.css";

export const metadata = { title: "Examination Result | English Brain Challenge" };

export default function ExamResultPage({ params, searchParams }) {
  return <Suspense fallback={<main className="exam-shell">Loading resultâ€¦</main>}><ExamResultContent params={params} searchParams={searchParams} /></Suspense>;
}

async function ExamResultContent({ params, searchParams }) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const data = await getExamReview(id);
  const passMark = data.error ? 50 : data.attempt.pass_mark ?? 50;
  const passed = data.error ? false : data.attempt.passed ?? (data.attempt.percentage >= passMark);

  return <main className="exam-page"><header className="exam-header"><Link href="/" className="downloads-brand">English Brain Challenge</Link><nav><Link href="/exams">Exam papers</Link><Link href="/dashboard">Student dashboard</Link></nav></header><div className="exam-shell">{data.error ? <section className="exam-hero"><h1>Result unavailable</h1><p>{data.error}</p><Link className="exam-primary-button" href="/exams">Return to exam papers</Link></section> : <section className="exam-result-card">
    {query.submitted === "1" && <p className="exam-success-message" role="status">Exam submitted successfully!</p>}
    <span className="exam-runner-kicker">{data.attempt.status === "pending_review" ? "PROVISIONAL RESULT" : "EXAMINATION RESULT"}</span>
    <h1>{data.attempt.paper_title}</h1>
    <p className="exam-result-meta">Learner: <strong>{data.attempt.student_name || "Student"}</strong><br />Submitted: {data.attempt.submitted_at ? new Date(data.attempt.submitted_at).toLocaleString() : "Completed"}</p>
    <p>{data.attempt.remarks}{data.attempt.status === "pending_review" ? ` Â· ${data.attempt.pending_marks} written marks are awaiting teacher review.` : ""}</p>
    <div className="exam-result-score"><strong>{data.attempt.score ?? "â€”"}</strong><span>/ {data.result.totalMarks} marks</span><b>{data.attempt.percentage ?? 0}%</b><i>Grade {data.attempt.grade || "Pending"}</i></div>
    <div className="exam-score-indicator" role="img" aria-label={`Score ${data.attempt.percentage ?? 0} percent`}><i style={{ width: `${Math.max(0, Math.min(100, data.attempt.percentage ?? 0))}%` }} /></div>
    <p className={`exam-pass-status ${data.attempt.status === "pending_review" ? "pending" : passed ? "passed" : "failed"}`}>{data.attempt.status === "pending_review" ? "Final pass status pending teacher marking" : passed ? "Pass" : "Fail"} Â· Pass mark: {passMark}%</p>
    <p>{data.attempt.correct_count} correct Â· {data.attempt.wrong_count} incorrect Â· {data.attempt.unanswered_count} unanswered Â· {data.result.totalQuestions} questions</p>
    {data.attempt.status !== "pending_review" && <p className="exam-performance-message">{data.attempt.percentage >= 80 ? "Congratulations! Excellent performance!" : data.attempt.percentage >= 50 ? "Good job! Keep practising." : "Keep learning. Review your mistakes and try again."}</p>}
    {data.attempt.teacher_feedback && <p className="exam-status-message">Teacher feedback: {data.attempt.teacher_feedback}</p>}
    <div className="exam-topic-results"><h2>Topic performance</h2>{data.result.topics.map(topic => <div key={topic.name}><span>{topic.name}</span><div><i style={{ width: `${topic.percentage}%` }} /></div><b>{topic.percentage}%</b></div>)}</div>
    <details className="exam-review-details" open><summary>Review Your Answers</summary>{data.result.review.map(item => <article key={item.number} className={`exam-review-item ${item.awarded === null ? "pending" : item.awarded === item.marks ? "correct" : "incorrect"}`}><strong>Question {item.number} Â· {item.area} Â· {item.awarded === null ? "Awaiting marking" : `${item.awarded}/${item.marks} marks`}</strong><p>{item.prompt}</p><p>Your answer: {item.selected || "Not answered"}</p>{item.correctAnswer && <p>Correct answer: {item.correctAnswer}</p>}{item.sampleAnswer && <p>Sample answer: {item.sampleAnswer}</p>}<small>{item.explanation || item.criteria}</small></article>)}</details>
    <div className="exam-result-actions"><Link className="exam-primary-button" href="/exams">Return to exam papers</Link><Link className="exam-secondary-button" href="/dashboard">Return to dashboard</Link><PrintResultButton /></div>
  </section>}</div></main>;
}
