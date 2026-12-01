"use client";

import { useEffect, useMemo, useState } from "react";
import { vocabularyWords } from "./vocabulary-data";

const KEY = "ebc-spaced-repetition-v1";
const getCurrentTimestamp = () => Date.now();

export default function SpacedReview() {
  const [schedule, setSchedule] = useState({});
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [revealed, setRevealed] = useState({});
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      // Hydrate the saved queue after rendering the same defaults on server and client.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && typeof saved === "object") setSchedule(saved);
    } catch { /* Start with new cards when storage is blocked. */ }
    setNow(Date.now());
    setReady(true);
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(KEY, JSON.stringify(schedule)); } catch { /* Keep the current review usable without storage. */ } } }, [ready,schedule]);

  const due = useMemo(() => vocabularyWords.filter((word) => !schedule[word.word] || Date.parse(schedule[word.word].dueAt) <= now), [schedule,now]);
  const dueWords = due.slice(0,8);

  function review(word, remembered) {
    const previous = schedule[word.word] || { repetitions:0, intervalDays:0 };
    const repetitions = remembered ? previous.repetitions + 1 : 0;
    const intervalDays = remembered ? [1,3,7,14][Math.min(repetitions-1,3)] : 0;
    const reviewedAt = getCurrentTimestamp();
    const dueAt = new Date(reviewedAt + (remembered ? intervalDays * 86400000 : 10 * 60000)).toISOString();
    setSchedule((current) => ({ ...current, [word.word]:{ repetitions, intervalDays, dueAt, lastReviewed:new Date(reviewedAt).toISOString() } }));
    setRevealed((current)=>({...current,[word.word]:false}));
    setMessage(remembered ? `“${word.word}” scheduled again in ${intervalDays} day${intervalDays===1?"":"s"}.` : `“${word.word}” will come back for another review in 10 minutes.`);
  }

  return <section className="spaced-review-section" id="spaced-review" aria-labelledby="spaced-review-title">
    <div className="vocabulary-section-heading"><div><div className="vocabulary-eyebrow">A LITTLE REVIEW HELPS IT STICK</div><h2 id="spaced-review-title">Daily word review</h2><p>New words and due words come back here. Your schedule is saved on this device.</p></div><span className="dictionary-total">{due.length} due</span></div>
    {message && <p className="spaced-review-message" role="status">{message}</p>}
    {dueWords.length ? <div className="spaced-review-grid">{dueWords.map((word)=><article key={word.word} className="spaced-review-card"><div><span>{word.partOfSpeech} · {word.pronunciation}</span><h3>{word.word}</h3></div>{revealed[word.word] ? <><p>{word.definition}</p><small>Example: {word.example}</small><div className="spaced-review-actions"><button type="button" onClick={()=>review(word,false)}>Review again soon</button><button type="button" onClick={()=>review(word,true)}>I remembered</button></div></> : <button type="button" className="spaced-reveal" onClick={()=>setRevealed((current)=>({...current,[word.word]:true}))}>Reveal meaning</button>}</article>)}</div> : <div className="spaced-review-empty"><strong>You’re up to date.</strong><p>Come back later for the next scheduled review.</p></div>}
  </section>;
}
