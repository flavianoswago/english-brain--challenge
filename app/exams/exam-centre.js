"use client";

import Link from "next/link";

function ScoreHistoryChart({ attempts }) {
  const rows = [...attempts].slice(0, 8).reverse();
  const points = rows.map((item, index) => ({ ...item, x: rows.length === 1 ? 300 : 36 + index * 528 / (rows.length - 1), y: 184 - (item.percentage || 0) * 1.55 }));
  if (!points.length) return null;
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  return <section className="exam-history-chart"><h3>Score progress over time</h3><p>Your latest {points.length} fully marked papers, oldest to newest.</p><svg viewBox="0 0 600 215" role="img" aria-label={`Examination scores: ${points.map(point => `${point.paper_title} ${point.percentage} percent`).join(", ")}`}><line x1="36" y1="29" x2="564" y2="29"/><line x1="36" y1="106" x2="564" y2="106"/><line x1="36" y1="184" x2="564" y2="184"/><text x="4" y="33">100%</text><text x="12" y="110">50%</text><text x="22" y="188">0%</text>{points.length > 1 && <polyline points={line} />}{points.map((point,index)=><g key={point.id}><circle cx={point.x} cy={point.y} r="6"/><text x={point.x} y={point.y-12} textAnchor="middle">{point.percentage}%</text><text x={point.x} y="207" textAnchor="middle">{index+1}</text></g>)}</svg><div><span>Oldest</span><span>Most recent</span></div></section>;
}

export default function ExamCentre({ papers, summary }) {
  const completed = summary.attempts;
  const marked = completed.filter(item => item.status === "submitted");
  const avg = marked.length ? Math.round(marked.reduce((sum,item) => sum+(item.percentage||0),0)/marked.length) : null;
  const best = marked.length ? Math.max(...marked.map(item => item.percentage||0)) : null;
  const latest = completed[0];
  const remaining = Math.max(0,5-new Set(marked.map(item=>item.paper_number)).size);
  return <div className="exam-shell">
    <section className="exam-hero"><span>BUILD CONFIDENCE THROUGH PRACTICE</span><h1>Exam Papers &amp; Past Papers Revision</h1><p>Try five original, mixed-skills practice papers. Each paper has 50 questions, 100 marks, and a recommended 90-minute examination duration.</p><div className="exam-integrity-note">These are original practice papers, not official past papers from an examination board.</div>{["admin","teacher"].includes(summary.role)&&<p><Link href="/exams/review">Review written student answers →</Link></p>}</section>
    {summary.loggedIn&&<section className="exam-summary"><article><small>PAPERS ATTEMPTED</small><strong>{completed.length}</strong></article><article><small>BEST SCORE</small><strong>{best===null?"—":`${best}%`}</strong></article><article><small>AVERAGE SCORE</small><strong>{avg===null?"—":`${avg}%`}</strong></article><article><small>REMAINING PAPERS</small><strong>{remaining}</strong></article><article><small>LATEST RESULT</small><strong>{latest?`${latest.paper_title.replace("English Examination ","")} · ${latest.percentage}%`:"—"}</strong></article></section>}
    <div className="exam-centre-heading"><div><h2>Choose a practice paper</h2><p>Start with a relaxed practice attempt or choose a timed examination.</p></div><Link className="exam-secondary-button" href="/exam-answers">Review answer guides</Link></div>
    <section className="exam-paper-grid">{papers.map(paper=><article className="exam-paper-card" key={paper.number}><div className="exam-paper-number">PAPER {paper.number}</div><h3>{paper.title}</h3><p>Grammar, vocabulary, spelling, punctuation, reading, and writing.</p><div className="exam-paper-facts"><span>{paper.totalQuestions} questions</span><span>{paper.totalMarks} marks</span><span>{paper.durationMinutes} minutes</span></div><div className="exam-paper-actions"><Link href={`/exams/${paper.number}?mode=practice`}>Practice mode</Link><Link href={`/exams/${paper.number}?mode=exam`}>Timed exam</Link></div></article>)}</section>
    <section className="exam-history"><div className="exam-centre-heading"><div><h2>Your examination history</h2><p>{summary.loggedIn?"Saved results for your student account.":"Sign in to save attempts and review results across devices."}</p></div></div><ScoreHistoryChart attempts={marked}/>{completed.length?<div className="exam-history-list">{completed.map(attempt=><article key={attempt.id}><div><strong>{attempt.paper_title}</strong><small>{attempt.submitted_at?new Date(attempt.submitted_at).toLocaleString():"Submitted"} · {attempt.mode==="exam"?"Timed exam":"Practice"}</small></div><span className={attempt.status==="pending_review"?"pending":""}>{attempt.status==="pending_review"?"Provisional":`${attempt.score}/100 · ${attempt.grade||"—"}`}</span><Link href={`/exam-results/${attempt.id}`}>Review</Link></article>)}</div>:<p className="exam-empty">No completed papers yet. Choose a paper above to begin.</p>}</section>
  </div>;
}
