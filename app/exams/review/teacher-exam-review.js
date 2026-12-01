"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { markWrittenResponses } from "../actions";

export default function TeacherExamReview({attempts}){
  const [message,setMessage]=useState("");const [busy,setBusy]=useState("");const router=useRouter();
  async function submit(event,attempt){event.preventDefault();setBusy(attempt.id);setMessage("");const data=new FormData(event.currentTarget);const marks=Array.from({length:5},(_,index)=>Number(data.get(`mark-${index}`)));const result=await markWrittenResponses(attempt.id,marks,String(data.get("feedback")||""));if(result.error)setMessage(result.error);else{setMessage("Marks saved and final grade updated.");router.refresh();}setBusy("");}
  return <>
    {message&&<p role="status" className="exam-status-message">{message}</p>}
    {attempts.length?<div className="teacher-review-list">{attempts.map(attempt=><article key={attempt.id}><div className="teacher-review-heading"><div><span>{attempt.paper_title} · Paper {attempt.paper_number}</span><h2>{attempt.student_name||"Student"} · {attempt.submitted_at?new Date(attempt.submitted_at).toLocaleString():"Submitted"}</h2></div><strong>{attempt.score}/100 provisional</strong></div><form onSubmit={event=>submit(event,attempt)}>{attempt.review_items.filter(item=>item.sampleAnswer).map((item,index)=><section key={item.number} className="teacher-written-response"><div><span>Question {item.number} · {item.marks} marks</span><label>Mark (0–3)<input type="number" name={`mark-${index}`} min="0" max="3" defaultValue="0" required/></label></div><p><strong>Prompt:</strong> {item.prompt}</p><p><strong>Student response:</strong> {item.selected||"No response submitted"}</p><p><strong>Sample and criteria:</strong> {item.sampleAnswer} — {item.criteria}</p></section>)}<label className="teacher-feedback-label">Feedback for the student<textarea name="feedback" rows="3" maxLength="1000"/></label><button className="exam-submit-button" disabled={busy===attempt.id}>{busy===attempt.id?"Saving…":"Save marks and finalize result"}</button></form></article>)}</div>:<p className="exam-empty">No written examination responses are waiting for marking.</p>}
  </>;
}
