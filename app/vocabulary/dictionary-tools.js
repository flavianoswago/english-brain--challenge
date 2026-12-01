"use client";

import { useEffect, useState } from "react";

const KEY = "ebc-dictionary-collection-v1";

export default function DictionaryTools({ words = [], query = "", onChoose = () => {} }) {
  const [saved, setSaved] = useState([]);
  const [recent, setRecent] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const value=JSON.parse(localStorage.getItem(KEY)||"{}");
      // Hydrate saved collections after rendering stable server markup.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaved(Array.isArray(value.saved)?value.saved:[]);
      setRecent(Array.isArray(value.recent)?value.recent:[]);
    } catch { /* Use an empty collection if storage is blocked. */ }
    setReady(true);
  },[]);
  const candidateWord = words[0]?.word;
  useEffect(() => {
    if (!ready) return;
    const candidate = words.find((item)=>item.word===candidateWord);
    if (!query.trim() || !candidate) return;
    if (recent[0]===candidate.word) return;
    // Record the newly searched result; the guard avoids repeated updates for an unchanged search.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecent((current)=>[candidate.word,...current.filter((word)=>word!==candidate.word)].slice(0,8));
  },[query,candidateWord,ready,recent,words]);
  useEffect(() => { if (ready) { try { localStorage.setItem(KEY,JSON.stringify({saved,recent})); } catch { /* The dictionary remains usable without persistence. */ } } },[saved,recent,ready]);

  function speak(word) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(word);
    utterance.lang="en-US";
    window.speechSynthesis.speak(utterance);
  }

  function toggle(word) { setSaved((current)=>current.includes(word)?current.filter((item)=>item!==word):[word,...current].slice(0,100)); }
  const lookup = (word) => <button type="button" key={word} onClick={()=>onChoose(word)}>{word}</button>;

  return <div className="dictionary-collection-tools" aria-label="Dictionary tools">
    {words.length>0 && <div className="dictionary-word-actions"><strong>Word actions</strong>{words.slice(0,6).map((item)=><span key={item.word}><button type="button" onClick={()=>speak(item.word)} aria-label={`Hear ${item.word} pronounced`}>Listen: {item.word}</button><button type="button" aria-pressed={saved.includes(item.word)} onClick={()=>toggle(item.word)}>{saved.includes(item.word)?"Saved":"Save word"}</button></span>)}</div>}
    <div className="dictionary-collections">{saved.length>0&&<div><strong>Saved words</strong>{saved.map(lookup)}</div>}{recent.length>0&&<div><strong>Recently searched</strong>{recent.slice(0,5).map(lookup)}</div>}</div>
  </div>;
}
