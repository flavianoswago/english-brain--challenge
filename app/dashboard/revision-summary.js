"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { vocabularyWords } from "../vocabulary/vocabulary-data";

const KEY="ebc-spaced-repetition-v1";

export default function RevisionSummary() {
  const [revision,setRevision]=useState({count:0,words:[]});
  useEffect(()=>{
    try {
      const schedule=JSON.parse(localStorage.getItem(KEY)||"{}");
      if (!schedule || typeof schedule!=="object") return;
      const due=vocabularyWords.filter((word)=>!schedule[word.word]||Date.parse(schedule[word.word].dueAt)<=Date.now());
      // Load the saved revision list after hydration to avoid server/client markup differences.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRevision({count:due.length,words:due.slice(0,5)});
    } catch { setRevision({count:vocabularyWords.length,words:vocabularyWords.slice(0,5)}); }
  },[]);
  return <section className="dashboard-panel revision-summary" aria-labelledby="revision-summary-title"><div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">SPACED REVISION</div><h2 id="revision-summary-title">Words to review today</h2></div><span>{revision.count} due</span></div>{revision.count?<><ul>{revision.words.map((word)=><li key={word.word}><strong>{word.word}</strong><span>{word.partOfSpeech}</span></li>)}</ul><Link href="/vocabulary#spaced-review">Start daily review →</Link></>:<p>You’re up to date. New review cards are waiting in the Vocabulary Builder.</p>}</section>;
}
