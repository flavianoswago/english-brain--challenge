"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { grammarLessons } from "../grammar/grammar-data";
import { readingPassages } from "../reading/reading-data";
import { vocabularyWords, vocabularyQuiz } from "../vocabulary/vocabulary-data";
import { spellingQuestions } from "../spelling/spelling-data";
import { punctuationQuestions } from "../punctuation/punctuation-data";
import { useNetworkStatus } from "./use-network-status";
import { enqueueFlashcardReview, enqueueOfflineActivity, listOfflineContent, listQueuedActivities, offlineUpdateEvent, removeOfflineContent, saveOfflineContent } from "./offline-store";

const offlineQuizCatalog = [
  { id:"offline-grammar-starter", type:"practice", title:"Grammar quick practice", subject:"grammar", description:"Short practice drawn from the existing grammar lessons.", content:{ questions:grammarLessons.filter((lesson)=>lesson.quiz?.options?.length).slice(0,8).map((lesson)=>({prompt:`${lesson.quiz.prompt} (${lesson.title})`,options:lesson.quiz.options,answer:lesson.quiz.answer,explanation:lesson.quiz.explanation})) } },
  { id:"offline-vocabulary-starter", type:"practice", title:"Vocabulary quick practice", subject:"vocabulary", description:"Practice word meanings and relationships from the Vocabulary Builder.", content:{ questions:vocabularyQuiz.Beginner.map((question)=>({prompt:question.prompt,options:question.options,answer:question.answer,explanation:question.explanation})) } },
  { id:"offline-spelling-starter", type:"practice", title:"Spelling quick practice", subject:"spelling", description:"Choose the correct spelling in this practice set.", content:{ questions:spellingQuestions.Beginner.choice.map((question)=>({prompt:"Which word is spelled correctly?",options:question.options,answer:question.answer,explanation:question.explanation})) } },
  { id:"offline-punctuation-starter", type:"practice", title:"Punctuation quick practice", subject:"punctuation", description:"Review punctuation marks and their use.", content:{ questions:punctuationQuestions.Beginner.identify.map((question)=>({prompt:question.prompt,options:question.options,answer:question.answer,explanation:question.explanation})) } },
  { id:"offline-reading-starter", type:"practice", title:"Lantern reading check", subject:"reading", description:"Answer the auto-marked questions for a saved reading passage.", content:{ passage:readingPassages[0].passage, questions:readingPassages[0].questions.filter((question)=>["multiple","truefalse"].includes(question.type)).map((question)=>({prompt:question.prompt,options:question.options,answer:question.answer,explanation:question.explanation})) } },
];

const contentCatalog = [
  ...grammarLessons.map((lesson)=>({ id:`lesson-${lesson.id}`, type:"lesson", title:lesson.title, subject:"grammar", description:`${lesson.level} grammar lesson · ${lesson.category}`, content:{ definition:lesson.definition, explanation:lesson.explanation, example:lesson.example, commonMistake:lesson.incorrect, practice:lesson.practice } })),
  ...readingPassages.map((passage)=>({ id:`reading-${passage.id}`, type:"reading", title:passage.title, subject:"reading", description:`${passage.level} reading · ${passage.minutes} minute read`, content:{ passage:passage.passage, vocabulary:passage.vocabulary } })),
  ...vocabularyWords.map((word)=>({ id:`vocabulary:${word.word.toLowerCase()}`, type:"flashcard", title:word.word, subject:"vocabulary", description:`${word.partOfSpeech} · ${word.level}`, content:{ cardKey:`vocabulary:${word.word.toLowerCase()}`, front:`What does “${word.word}” mean?`, back:word.definition, explanation:`${word.partOfSpeech} · ${word.example}`, word:word.word, pronunciation:word.pronunciation, partOfSpeech:word.partOfSpeech, definition:word.definition, example:word.example, synonyms:word.synonyms, antonyms:word.antonyms } })),
  ...offlineQuizCatalog,
];

const typeNames = { all:"All content", lesson:"Lessons", reading:"Reading", flashcard:"Flashcards", practice:"Practice quizzes" };

export default function OfflineLibrary() {
  const [saved, setSaved] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [opened, setOpened] = useState(null);
  const [message, setMessage] = useState("");
  const online = useNetworkStatus();
  const [loading, setLoading] = useState(true);
  const [installed, setInstalled] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [storageSummary, setStorageSummary] = useState("Checking device storage…");

  const refresh = useCallback(async () => {
    try {
      const [items, queue] = await Promise.all([listOfflineContent(), listQueuedActivities()]);
      setSaved(items.sort((a,b)=>new Date(b.savedAt)-new Date(a.savedAt)));
      setPendingCount(queue.length);
    } catch (error) { setMessage(error.message || "Offline storage could not be opened in this browser."); }
    setLoading(false);
  }, []);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => { void refresh(); }, 0);
    const installTimer = window.setTimeout(() => setInstalled(Boolean(window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true)), 0);
    window.addEventListener(offlineUpdateEvent,refresh);
    const checkPwaState = () => navigator.serviceWorker?.getRegistration().then(registration => setUpdateReady(Boolean(registration?.waiting))).catch(() => {});
    const onInstalled = () => setInstalled(true);
    const onPwaState = () => void checkPwaState();
    void checkPwaState();
    window.addEventListener("appinstalled",onInstalled);
    window.addEventListener("ebc-pwa-state",onPwaState);
    if (navigator.storage?.estimate) navigator.storage.estimate().then(({ usage, quota }) => {
      const format = bytes => bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
      setStorageSummary(`${format(usage || 0)} used of approximately ${format(quota || 0)} available`);
    }).catch(() => setStorageSummary("Storage estimate is not available in this browser."));
    else window.setTimeout(() => setStorageSummary("Storage estimate is not available in this browser."), 0);
    return () => { window.clearTimeout(loadTimer); window.clearTimeout(installTimer); window.removeEventListener(offlineUpdateEvent,refresh); window.removeEventListener("appinstalled",onInstalled); window.removeEventListener("ebc-pwa-state",onPwaState); };
  }, [refresh]);

  const visibleCatalog = contentCatalog.filter((item)=>filter === "all" || item.type === filter);

  async function download(item) {
    if (online !== true) { setMessage("Connect to the internet before saving new content for offline use."); return; }
    try {
      await saveOfflineContent(item);
      await refresh();
      setMessage(`“${item.title}” is ready for offline learning.`);
    } catch (error) { setMessage(error.message || "This content could not be saved on this device."); }
  }

  async function remove(item) {
    await removeOfflineContent(item.id);
    if (opened?.id === item.id) setOpened(null);
    await refresh();
    setMessage(`“${item.title}” was removed from this device.`);
  }

  return <main className="offline-page">
    <header className="offline-header"><div><Link href="/" className="offline-brand">English Brain Challenge</Link><span className={`offline-connectivity ${online===false ? "offline" : "online"}`}>{online===null?"Checking connection":online ? "Online" : "Offline"}</span></div><div><Link href="/flashcards">Flashcards Academy</Link> · <Link href="/dashboard">Student dashboard</Link></div></header>
    <section className="offline-intro"><div className="offline-eyebrow">LEARN WHEREVER YOU ARE</div><h1>Offline learning library</h1><p>Save approved lessons, reading, vocabulary cards, and practice quizzes while connected. Saved material stays on this device and is available without internet.</p><div className="offline-intro-note">🔒 Passwords, student records, paid materials, and secure Quiz Arena answer keys are never saved here.</div></section>

    <section className="offline-library-panel" id="app-installation" aria-labelledby="app-installation-title">
      <div className="offline-section-heading"><div><h2 id="app-installation-title">App Installation and Offline Access</h2><p>{installed ? "Installed on this device." : "Install English Brain Challenge for a full-screen app experience."} {online === false ? "You are currently offline." : ""}</p></div></div>
      <p>{saved.length} learning items saved on this device. {storageSummary}.</p>
      <div className="offline-filter-row" role="group" aria-label="App installation and updates">
        {!installed && <button type="button" onClick={() => window.dispatchEvent(new Event("ebc-request-pwa-install"))}>Install application</button>}
        {updateReady && <button type="button" onClick={() => window.dispatchEvent(new Event("ebc-request-pwa-update"))}>Update application</button>}
      </div>
      {!installed && <div className="offline-install-instructions"><p><strong>Android or desktop:</strong> Use your browser menu and choose Install app or Add to Home Screen.</p><p><strong>iPhone or iPad:</strong> In Safari, tap Share, choose Add to Home Screen, then tap Add.</p></div>}
      <p className="offline-save-notice">Previously saved lessons and pages can open offline. Sign-in, account sync, timed examinations, and private downloads require an internet connection. Queued practice syncs when you reconnect and sign in to the same account.</p>
    </section>

    <section className="offline-library-panel" aria-labelledby="offline-library-title"><div className="offline-section-heading"><div><h2 id="offline-library-title">Choose content to save</h2><p>Only the app’s existing free learning content is listed.</p></div><span>{saved.length} saved</span></div>
      <div className="offline-filter-row" role="group" aria-label="Filter content type">{Object.entries(typeNames).map(([id,label])=><button type="button" key={id} className={filter===id?"active":""} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div>
      {online===false && <p className="offline-save-notice" role="status">You are offline. Previously saved content remains available; connect to save more.</p>}
      <div className="offline-catalog">{visibleCatalog.map((item)=>{const savedItem=saved.find((entry)=>entry.id===item.id||(item.type==="flashcard"&&entry.type==="flashcard"&&entry.title.toLowerCase()===item.title.toLowerCase()));return <article className="offline-catalog-card" key={item.id}><div><span className="offline-type-tag">{typeNames[item.type]}</span><h3>{item.title}</h3><p>{item.description}</p></div>{savedItem?<button type="button" className="offline-saved-button" onClick={()=>setOpened(savedItem)}>Saved · Open</button>:<button type="button" className="offline-download-button" disabled={online!==true} onClick={()=>download(item)}>{online===true?"Save for offline":online===false?"Connect to save":"Checking connection"}</button>}</article>;})}</div>
    </section>

    <section className="offline-saved-panel" aria-labelledby="offline-saved-title"><div className="offline-section-heading"><div><h2 id="offline-saved-title">Your downloaded content</h2><p>{loading?"Loading this device’s library…":"Saved in this browser on this device."}</p></div><span>{pendingCount} pending activity{pendingCount===1?"":"ies"}</span></div>
      {saved.length ? <div className="offline-saved-list">{saved.map((item)=><article key={item.id} className="offline-saved-item"><button type="button" className="offline-open-item" onClick={()=>setOpened(item)}><span className="offline-type-tag">{typeNames[item.type]}</span><strong>{item.title}</strong><small>Saved {new Date(item.savedAt).toLocaleDateString()}</small></button><button type="button" className="offline-remove-button" onClick={()=>remove(item)} aria-label={`Remove ${item.title} from offline library`}>Remove</button></article>)}</div> : <div className="offline-empty"><strong>No saved content yet</strong><span>Choose a lesson, passage, flashcard, or practice quiz above.</span></div>}
      {pendingCount>0&&<p className="offline-queue-note" role="status">Offline practice is queued. Activities started under a student account sync only to that same account; activities completed while signed out stay on this device. Offline quiz counts remain unverified.</p>}
    </section>
    {message&&<p className="offline-message" role="status" aria-live="polite">{message}</p>}
    {opened&&<OfflineContentViewer item={opened} onClose={()=>setOpened(null)} onCompleted={async (item,quizSummary)=>{try{await enqueueOfflineActivity({subject:item.subject,kind:item.type==="practice"?"offline_practice":"offline_reading",title:item.title,contentId:item.id,quizSummary});await refresh();setMessage("Activity saved on this device. It will sync when you reconnect and sign in to the same account.");}catch(error){setMessage(error.message||"This activity could not be queued.");}}} />}
    <footer className="offline-footnote"><Link href="/accessibility">Accessibility settings</Link><span>Offline content is stored only on this device. It is removed if you clear this browser’s site data.</span></footer>
  </main>;
}

function OfflineContentViewer({ item, onClose, onCompleted }) {
  const [revealed,setRevealed]=useState(false);
  const [questionIndex,setQuestionIndex]=useState(0);
  const [selected,setSelected]=useState("");
  const [feedback,setFeedback]=useState(null);
  const [correct,setCorrect]=useState(0);
  const [finished,setFinished]=useState(false);
  const [busy,setBusy]=useState(false);
  const completionSent=useRef(false);
  const [completionSaved,setCompletionSaved]=useState(false);
  const flashcardSession=useRef(null);
  const quiz=item.type==="practice"?item.content.questions||[]:[];
  const question=quiz[questionIndex];

  async function reviewFlashcard(response){
    if(completionSaved||busy)return;
    setBusy(true);
    try{
      if(!flashcardSession.current)flashcardSession.current=crypto.randomUUID();
      await enqueueFlashcardReview({cardId:item.content.cardKey||item.id,category:item.content.category||item.subject||"vocabulary",response,sessionId:flashcardSession.current,title:item.content.deckTitle||item.title});
      setCompletionSaved(true);
      setBusy(false);
    }catch{setBusy(false);setCompletionSaved(false);}
  }

  async function markComplete(quizSummary=null){
    if(completionSent.current)return;
    completionSent.current=true;
    setBusy(true);
    await onCompleted(item,quizSummary);
    setCompletionSaved(true);
    setBusy(false);
  }

  async function checkAnswer() {
    if (!selected||!question) return;
    const isCorrect=selected.trim().toLowerCase()===String(question.answer).trim().toLowerCase();
    setFeedback({isCorrect, explanation:question.explanation});
    if (isCorrect) setCorrect((current)=>current+1);
    if (questionIndex===quiz.length-1) {
      setFinished(true);
      setBusy(true);
      await markComplete({correct:correct+(isCorrect?1:0),total:quiz.length,answered:quiz.length});
    }
  }

  function nextQuestion() {
    setQuestionIndex((current)=>current+1);
    setSelected("");
    setFeedback(null);
  }

  return <div className="offline-viewer-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose();}}>
    <section className="offline-viewer" role="dialog" aria-modal="true" aria-labelledby="offline-viewer-title"><div className="offline-viewer-heading"><div><span className="offline-type-tag">{typeNames[item.type]}</span><h2 id="offline-viewer-title">{item.title}</h2></div><button type="button" onClick={onClose} aria-label="Close offline content">×</button></div>
      {item.type==="lesson"&&<div className="offline-reader-content"><h3>{item.content.definition}</h3><p>{item.content.explanation}</p><blockquote>{item.content.example}</blockquote><h3>Try it</h3><p>{item.content.practice?.prompt}</p><details><summary>Check the answer</summary><p>{item.content.practice?.answer}</p><small>{item.content.practice?.explanation}</small></details><button type="button" className="offline-complete-button" disabled={completionSaved||busy} onClick={markComplete}>{completionSaved?"Lesson complete":busy?"Saving…":"Mark lesson complete"}</button></div>}
      {item.type==="reading"&&<div className="offline-reader-content"><p className="offline-passage-text">{item.content.passage}</p>{item.content.vocabulary?.map((entry)=><p key={entry.word}><strong>{entry.word}</strong> — {entry.definition}</p>)}<button type="button" className="offline-complete-button" disabled={completionSaved||busy} onClick={markComplete}>{completionSaved?"Reading complete":busy?"Saving…":"Mark reading complete"}</button></div>}
      {item.type==="flashcard"&&<div className="offline-flashcard"><div className="offline-flashcard-word">{item.content.front||item.content.word||item.title}</div>{(item.content.pronunciation||item.content.partOfSpeech)&&<span>{[item.content.pronunciation,item.content.partOfSpeech].filter(Boolean).join(" · ")}</span>}{revealed?<><p>{item.content.back||item.content.definition}</p>{(item.content.explanation||item.content.example)&&<p className="offline-example">{item.content.explanation||`“${item.content.example}”`}</p>}{item.content.synonyms?.length>0&&<p><strong>Synonyms:</strong> {item.content.synonyms.join(", ")}</p>}{item.content.antonyms?.length>0&&<p><strong>Antonyms:</strong> {item.content.antonyms.join(", ")}</p>}{completionSaved?<p className="offline-complete-button" role="status">Review saved on this device</p>:<div className="flashcards-response-actions"><button type="button" className="offline-complete-button" disabled={busy} onClick={()=>reviewFlashcard("know")}>I know this</button><button type="button" className="offline-complete-button" disabled={busy} onClick={()=>reviewFlashcard("practice")}>I need more practice</button></div>}</>:<button type="button" className="offline-complete-button" onClick={()=>setRevealed(true)}>Reveal this flashcard</button>}</div>}
      {item.type==="practice"&&(!finished&&question?<div className="offline-practice"><div className="offline-practice-progress">Question {questionIndex+1} of {quiz.length}</div>{item.content.passage&&<p className="offline-practice-passage">{item.content.passage}</p>}<h3>{question.prompt}</h3><div className="offline-practice-options" role="group" aria-label="Choose an answer">{question.options.map((option)=><button type="button" key={option} aria-pressed={selected===option} className={selected===option?"selected":""} disabled={Boolean(feedback)} onClick={()=>setSelected(option)}>{option}</button>)}</div>{feedback&&<p className={`offline-practice-feedback ${feedback.isCorrect?"correct":"incorrect"}`} role="status">{feedback.isCorrect?"Correct.":`The answer is ${question.answer}.`} {feedback.explanation}</p>}{!feedback?<button type="button" className="offline-complete-button" disabled={!selected} onClick={checkAnswer}>Check answer</button>:questionIndex<quiz.length-1?<button type="button" className="offline-complete-button" onClick={nextQuestion}>Next question</button>:null}</div>:<div className="offline-practice-finished" role="status"><h3>Practice complete</h3><p>You answered {correct} of {quiz.length} correctly on this device.</p><p>This is an offline practice result, not a verified Quiz Arena grade.</p>{busy&&<small>Saving activity…</small>}</div>)}
    </section>
  </div>;
}
