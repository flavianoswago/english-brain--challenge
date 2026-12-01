"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { saveExaminationPassMark } from "../../exams/actions";

export default function AdminExamResults({ results, initialPassMark = 50 }) {
  const [student, setStudent] = useState("");
  const [paper, setPaper] = useState("all");
  const [subject, setSubject] = useState("all");
  const [date, setDate] = useState("");
  const [passMark, setPassMark] = useState(String(initialPassMark));
  const [settingsMessage, setSettingsMessage] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const visible = useMemo(() => results.filter(item => (!student || item.student_name.toLowerCase().includes(student.toLowerCase())) && (paper === "all" || String(item.paper_number) === paper) && (subject === "all" || (item.topic_results || []).some(topic => topic.name.toLowerCase().includes(subject.toLowerCase()))) && (!date || item.submitted_at?.slice(0, 10) === date)), [results, student, paper, subject, date]);
  const marked = visible.filter(item => item.status === "submitted");
  const average = marked.length ? Math.round(marked.reduce((sum, item) => sum + (item.percentage || 0), 0) / marked.length) : 0;

  async function updatePassMark(event) {
    event.preventDefault();
    setSavingSettings(true);
    setSettingsMessage("");
    const response = await saveExaminationPassMark(Number(passMark));
    setSettingsMessage(response.error || "Pass mark saved. This applies to new submissions.");
    setSavingSettings(false);
  }

  function exportCsv() {
    const rows = [["Student", "Paper", "Mode", "Submitted", "Score", "Percentage", "Grade", "Status", "Topics"], ...visible.map(item => [item.student_name, item.paper_title, item.mode, item.submitted_at || "", `${item.score ?? ""}/100`, `${item.percentage ?? ""}%`, item.grade || "", item.status, (item.topic_results || []).map(topic => `${topic.name} ${topic.percentage}%`).join("; ")])];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "english-brain-challenge-exam-results.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return <>
    <section className="dashboard-welcome"><div><div className="dashboard-eyebrow">CLASS EXAM PERFORMANCE</div><h1>Examination <em>results.</em></h1><p>Filter student attempts, review topic results, and export a class report.</p></div></section>
    <section className="dashboard-stats"><article><small>ATTEMPTS</small><strong>{visible.length}</strong><span>matching examinations</span></article><article><small>CLASS AVERAGE</small><strong>{average}%</strong><span>fully marked papers</span></article><article><small>STUDENTS</small><strong>{new Set(visible.map(item => item.student_id)).size}</strong><span>represented</span></article><article><small>WRITTEN REVIEW</small><strong>{visible.filter(item => item.status === "pending_review").length}</strong><span>provisional results</span></article></section>
    <section className="dashboard-panel exam-pass-settings"><form onSubmit={updatePassMark}><label htmlFor="exam-pass-mark">Examination pass mark (%)</label><input id="exam-pass-mark" type="number" min="0" max="100" value={passMark} onChange={event => setPassMark(event.target.value)} required/><button className="dashboard-logout" type="submit" disabled={savingSettings}>{savingSettings ? "Saving…" : "Save pass mark"}</button>{settingsMessage && <p role="status">{settingsMessage}</p>}</form></section>
    <section className="dashboard-panel admin-filter-panel"><div className="dashboard-panel-heading"><h2>Filter examination results</h2><button className="dashboard-logout" type="button" onClick={exportCsv}>Export CSV</button></div><div className="admin-filters"><label>Student<input value={student} onChange={event => setStudent(event.target.value)} placeholder="Search student"/></label><label>Paper<select value={paper} onChange={event => setPaper(event.target.value)}><option value="all">All papers</option>{[1, 2, 3, 4, 5].map(item => <option value={item} key={item}>Paper {item}</option>)}</select></label><label>Topic<select value={subject} onChange={event => setSubject(event.target.value)}><option value="all">All topics</option>{["Grammar", "Vocabulary", "Spelling", "Punctuation", "Reading", "Writing"].map(item => <option value={item} key={item}>{item}</option>)}</select></label><label>Date<input type="date" value={date} onChange={event => setDate(event.target.value)}/></label></div><div className="admin-results-table-wrap"><table className="admin-results-table"><thead><tr><th>Student</th><th>Paper</th><th>Submitted</th><th>Score</th><th>Grade / Status</th><th>Review</th></tr></thead><tbody>{visible.map(item => <tr key={item.id}><td>{item.student_name}</td><td>{item.paper_title}<small>{item.mode} mode · {item.correct_count} correct · {item.wrong_count} incorrect</small></td><td>{item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : "—"}</td><td>{item.score ?? "—"}/100 · {item.percentage ?? "—"}%</td><td><b>{item.status === "pending_review" ? "Provisional" : item.grade || "—"}</b><small>{item.remarks || `${item.pending_marks || 0} marks awaiting review`}</small></td><td><Link href={`/exam-results/${item.id}`}>Open result</Link></td></tr>)}</tbody></table>{!visible.length && <p className="dashboard-grading-empty">No examination attempts match these filters.</p>}</div></section>
  </>;
}
