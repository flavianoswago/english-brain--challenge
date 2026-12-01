"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getFlashcardDashboardSummaryAction } from "./actions";
import { readFlashcardProgress, readFlashcardSessions } from "../offline/offline-store";

export default function FlashcardDashboardSummary() {
  const [summary,setSummary]=useState({cards:0,mastered:0,revision:0,sessions:0,lastReviewedAt:null,loading:true});
  useEffect(()=>{
    let active=true;
    Promise.all([getFlashcardDashboardSummaryAction(),readFlashcardProgress(),readFlashcardSessions()]).then(([server,local,localSessions])=>{
      if(!active)return;
      const merged={};
      for(const row of server.progress||[])merged[row.card_key]={studied:Number(row.studied_count)||0,lastResponse:row.last_response,lastReviewedAt:row.last_reviewed_at};
      for(const [id,row] of Object.entries(local||{})){
        const previous=merged[id];
        if(!previous)merged[id]=row;
        else merged[id]={...previous,studied:Math.max(previous.studied||0,row.studied||0),...(new Date(row.lastReviewedAt)>new Date(previous.lastReviewedAt)?{lastResponse:row.lastResponse,lastReviewedAt:row.lastReviewedAt}:{})};
      }
      const rows=Object.values(merged);
      const reviewed=rows.map((item)=>item.lastReviewedAt).filter(Boolean).sort().at(-1)||null;
      setSummary({cards:rows.length,mastered:rows.filter((item)=>item.lastResponse==="know").length,revision:rows.filter((item)=>item.lastResponse==="practice").length,sessions:new Set([...Object.keys(localSessions||{}),...(server.reviews||[]).map((item)=>item.session_id)]).size,lastReviewedAt:reviewed,loading:false});
    }).catch(()=>{if(active)setSummary((current)=>({...current,loading:false}));});
    return()=>{active=false;};
  },[]);
  return <section className="dashboard-panel flashcard-dashboard-summary" aria-labelledby="dashboard-flashcards-title"><div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">SPACED PRACTICE</div><h2 id="dashboard-flashcards-title">Flashcard progress</h2></div><Link href="/flashcards">Open Flashcards Academy →</Link></div><div className="flashcard-dashboard-metrics"><article><small>CARDS STUDIED</small><strong>{summary.loading?"…":summary.cards}</strong></article><article><small>MASTERED</small><strong>{summary.loading?"…":summary.mastered}</strong></article><article><small>TO REVISE</small><strong>{summary.loading?"…":summary.revision}</strong></article><article><small>STUDY SESSIONS</small><strong>{summary.loading?"…":summary.sessions}</strong></article></div><p>{summary.lastReviewedAt?`Last card reviewed ${new Date(summary.lastReviewedAt).toLocaleDateString()}.`:"Study a flashcard to start tracking category progress here."}</p></section>;
}
