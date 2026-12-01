"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { flashcardCategories, makeDailyChallenge } from "./flashcard-data";
import { createFlashcardDeckAction, deleteFlashcardAction, getFlashcardWorkspaceAction, recordFlashcardReviewAction, saveFlashcardAction } from "./actions";
import { enqueueFlashcardReview, listOfflineContent, listQueuedActivities, offlineUpdateEvent, readFlashcardProgress, readFlashcardSessions, removeQueuedActivity, saveOfflineContent } from "../offline/offline-store";
import { useNetworkStatus } from "../offline/use-network-status";

function getLocalDateKey() {
  const now=new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}

function getStudySession() {
  try {
    const saved=JSON.parse(localStorage.getItem("ebc-flashcard-session")||"null");
    if(saved?.id&&Date.now()-saved.startedAt<30*60*1000){saved.startedAt=Date.now();localStorage.setItem("ebc-flashcard-session",JSON.stringify(saved));return saved.id;}
    const next={id:crypto.randomUUID(),startedAt:Date.now()};
    localStorage.setItem("ebc-flashcard-session",JSON.stringify(next));
    return next.id;
  } catch { return crypto.randomUUID(); }
}

function mergeProgress(serverRows, localProgress) {
  const merged={};
  for(const row of serverRows||[]) merged[row.card_key]={studied:Number(row.studied_count)||0,mastered:Number(row.mastered_count)||0,revision:Number(row.revision_count)||0,lastResponse:row.last_response,lastReviewedAt:row.last_reviewed_at,category:row.category};
  for(const [id,row] of Object.entries(localProgress||{})){
    const previous=merged[id];
    if(!previous) merged[id]=row;
    else merged[id]={...previous,studied:Math.max(previous.studied||0,row.studied||0),mastered:Math.max(previous.mastered||0,row.mastered||0),revision:Math.max(previous.revision||0,row.revision||0),...(new Date(row.lastReviewedAt)>new Date(previous.lastReviewedAt)?{lastResponse:row.lastResponse,lastReviewedAt:row.lastReviewedAt,category:row.category,lastChallengeDate:row.lastChallengeDate}: {})};
  }
  return merged;
}

function getStats(cards, progress) {
  const rows=Object.entries(progress||{});
  const uniqueCards=rows.length;
  const mastered=rows.filter(([,item])=>item.lastResponse==="know").length;
  const revision=rows.filter(([,item])=>item.lastResponse==="practice").length;
  const studied=rows.reduce((sum,[,item])=>sum+(Number(item.studied)||0),0);
  const lastReviewedAt=rows.reduce((latest,[,item])=>!latest||item.lastReviewedAt>latest?item.lastReviewedAt:latest,null);
  const byCategory=flashcardCategories.map((category)=>{
    const relevant=rows.filter(([,item])=>item.category===category.id);
    return {...category,studied:relevant.reduce((sum,[,item])=>sum+(Number(item.studied)||0),0),mastered:relevant.filter(([,item])=>item.lastResponse==="know").length,revision:relevant.filter(([,item])=>item.lastResponse==="practice").length,total:cards.filter((card)=>card.category===category.id).length};
  });
  return { uniqueCards,mastered,revision,studied,lastReviewedAt,byCategory };
}

export default function FlashcardsAcademy({ initialWorkspace }) {
  const [workspace,setWorkspace]=useState(initialWorkspace);
  const [category,setCategory]=useState("vocabulary");
  const [deckId,setDeckId]=useState("all");
  const [dailyMode,setDailyMode]=useState(false);
  const [dailyIndex,setDailyIndex]=useState(0);
  const [cardIndex,setCardIndex]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const [shuffle,setShuffle]=useState(false);
  const [reviewFilter,setReviewFilter]=useState("all");
  const [order,setOrder]=useState([]);
  const [progress,setProgress]=useState({});
  const [sessionId,setSessionId]=useState("");
  const [today,setToday]=useState("");
  const [pending,setPending]=useState(0);
  const [localSessions,setLocalSessions]=useState({});
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [editing,setEditing]=useState(null);
  const [deckForm,setDeckForm]=useState({title:"",category:"vocabulary",difficulty:"Beginner"});
  const [cardForm,setCardForm]=useState({deckId:"",front:"",back:"",explanation:"",difficulty:"Beginner"});
  const online=useNetworkStatus();
  const canManageOfficial=["admin","teacher"].includes(workspace.role);

  const refreshWorkspace=useCallback(async()=>{
    const data=await getFlashcardWorkspaceAction();
    setWorkspace(data);
  },[]);

  const cardsWithLocal=workspace.cards;
  const cards=useMemo(()=>{
    const merged=new Map(cardsWithLocal.map((item)=>[item.id,item]));
    return merged.values();
  },[cardsWithLocal]);
  const cardsArray=useMemo(()=>Array.from(cards),[cards]);
  const dailyCards=useMemo(()=>makeDailyChallenge(cardsArray,today),[cardsArray,today]);
  const challengeReviewMap=useMemo(()=>{
    const map={};
    for(const review of workspace.reviews||[]) if(review.challenge_date===today&&!map[review.card_key]) map[review.card_key]=review.response;
    for(const [id,item] of Object.entries(progress||{})) if(item.lastChallengeDate===today) map[id]=item.lastResponse;
    return map;
  },[workspace.reviews,progress,today]);

  useEffect(()=>{
    let active=true;
    async function hydrate(){
      try{
        setToday(getLocalDateKey());
        const [local,stored,queue,sessions]=await Promise.all([readFlashcardProgress(),listOfflineContent(),listQueuedActivities(),readFlashcardSessions()]);
        if(!active)return;
        const downloadable=stored.filter((item)=>item.type==="flashcard").map((item)=>({id:item.content?.cardKey||item.id,cardKey:item.content?.cardKey||item.id,category:item.subject||item.content?.category||"vocabulary",deckTitle:item.content?.deckTitle||"Saved flashcard",front:item.content?.front||`What does “${item.content?.word||item.title}” mean?`,back:item.content?.back||item.content?.definition||"",explanation:item.content?.explanation||item.content?.example||"",difficulty:item.content?.difficulty||item.content?.level||"Beginner",isOfficial:true,deckId:item.content?.deckId||null}));
        setWorkspace((current)=>({...current,cards:[...current.cards,...downloadable.filter((item)=>!current.cards.some((card)=>card.id===item.id||(card.category===item.category&&card.front===item.front)))]}));
        setProgress(mergeProgress(initialWorkspace.progress,local));
        setPending(queue.length);
        setLocalSessions(sessions);
        setSessionId(getStudySession());
      }catch{if(active)setMessage("This browser could not open the existing offline library. Online study is still available.");}
    }
    void hydrate();
    const refreshQueue=async()=>{try{setPending((await listQueuedActivities()).length);}catch{}};
    window.addEventListener(offlineUpdateEvent,refreshQueue);
    return()=>{active=false;window.removeEventListener(offlineUpdateEvent,refreshQueue);};
  },[initialWorkspace]);

  const currentDeckCards=useMemo(()=>cardsArray.filter((item)=>(category==="all"||item.category===category)&&(deckId==="all"||item.deckId===deckId)&&(reviewFilter==="all"||(reviewFilter==="practice"?progress[item.cardKey||item.id]?.lastResponse==="practice":reviewFilter==="mastered"?progress[item.cardKey||item.id]?.lastResponse==="know":Boolean(progress[item.cardKey||item.id]?.studied)))),[cardsArray,category,deckId,reviewFilter,progress]);
  const orderedCards=useMemo(()=>{
    if(dailyMode)return dailyCards;
    if(!shuffle)return currentDeckCards;
    const byId=new Map(currentDeckCards.map((item)=>[item.id,item]));
    return order.map((id)=>byId.get(id)).filter(Boolean).concat(currentDeckCards.filter((item)=>!order.includes(item.id)));
  },[dailyMode,dailyCards,shuffle,currentDeckCards,order]);
  const activeIndex=dailyMode?dailyIndex:cardIndex;
  const activeCard=orderedCards[activeIndex]||null;
  const stats=useMemo(()=>getStats(cardsArray,progress),[cardsArray,progress]);
  const dailyDone=dailyCards.filter((item)=>challengeReviewMap[item.id]).length;
  const dailyKnown=dailyCards.filter((item)=>challengeReviewMap[item.id]==="know").length;

  function selectCategory(nextCategory){setCategory(nextCategory);setDeckId("all");setCardIndex(0);setDailyMode(false);setFlipped(false);setShuffle(false);setOrder([]);setReviewFilter("all");}

  function filterFromStat(nextFilter){
    setCategory("all");setDailyMode(false);setReviewFilter(nextFilter);setDeckId("all");setCardIndex(0);setFlipped(false);setShuffle(false);setOrder([]);
    document.getElementById("flashcards-category-title")?.scrollIntoView({behavior:"smooth",block:"start"});
  }

  function moveCard(delta){
    const next=(activeIndex+delta+orderedCards.length)%orderedCards.length;
    if(dailyMode)setDailyIndex(next);else setCardIndex(next);
    setFlipped(false);
  }

  function shuffleDeck(){
    const ids=currentDeckCards.map((item)=>item.id);
    for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
    setOrder(ids);setShuffle(true);setCardIndex(0);setFlipped(false);setDailyMode(false);
  }

  async function markResponse(response){
    if(!activeCard||!flipped||busy||!sessionId)return;
    setBusy(true);
    const challengeDate=dailyMode?today:null;
    let event;
    try{
      event=await enqueueFlashcardReview({cardId:activeCard.cardKey||activeCard.id,category:activeCard.category,response,sessionId,challengeDate,title:dailyMode?"Daily Flashcard Challenge":activeCard.deckTitle,accountId:workspace.userId});
      const local=await readFlashcardProgress();
      setLocalSessions(await readFlashcardSessions());
      setProgress(mergeProgress(workspace.progress,local));
    }catch{setBusy(false);setMessage("This review could not be saved in this browser. Check storage permissions and try again.");return;}
    try{
      if(online&&workspace.userId){
        const result=await recordFlashcardReviewAction(event);
        if(result.synced){await removeQueuedActivity(event.eventId);setMessage("Review saved to your student account.");}
        else setMessage("Review saved on this device and waiting to sync.");
      }else setMessage(workspace.userId?"You’re offline. This review will sync when you reconnect.":"Review saved on this device. Sign in to sync progress across devices.");
    }catch{setMessage("Review saved on this device. It will retry syncing when you reconnect.");}
    try{setPending((await listQueuedActivities()).length);}catch{}
    setBusy(false);
    if(dailyMode&&dailyDone+1>=dailyCards.length)setMessage(`Daily challenge complete! You knew ${dailyKnown+(response==="know"?1:0)} of ${dailyCards.length} cards. Come back tomorrow for a new set.`);
    if(!dailyMode&&reviewFilter==="practice"&&response==="know")setCardIndex(Math.min(activeIndex,Math.max(0,orderedCards.length-2)));
    else if(activeIndex<orderedCards.length-1)moveCard(1);else setFlipped(false);
  }

  async function saveDeckOffline(){
    if(!currentDeckCards.length)return;
    try{
      const existing=await listOfflineContent();
      for(const item of currentDeckCards) {
        const cardKey=item.cardKey||item.id;
        if(existing.some((entry)=>entry.type==="flashcard"&&(entry.id===cardKey||entry.content?.cardKey===cardKey||entry.content?.front===item.front||(item.category==="vocabulary"&&entry.content?.word?.toLowerCase()===item.front.match(/“([^”]+)”/)?.[1]?.toLowerCase()))))continue;
        await saveOfflineContent({id:cardKey,type:"flashcard",title:item.front,subject:item.category,description:`${item.deckTitle} · ${item.difficulty}`,content:{cardKey,front:item.front,back:item.back,explanation:item.explanation,category:item.category,deckTitle:item.deckTitle,difficulty:item.difficulty,deckId:item.deckId}});
      }
      setMessage(`${currentDeckCards.length} ${category} flashcards saved using your existing offline library.`);
    }catch{setMessage("The deck could not be saved for offline use in this browser.");}
  }

  async function createDeck(event){
    event.preventDefault();setBusy(true);
    const result=await createFlashcardDeckAction(deckForm);
    if(result.ok){setMessage(`“${result.deck.title}” deck created.`);setDeckForm((current)=>({...current,title:""}));await refreshWorkspace();setCardForm((current)=>({...current,deckId:result.deck.id}));}
    else setMessage(result.message);
    setBusy(false);
  }

  async function saveCard(event){
    event.preventDefault();setBusy(true);
    const result=await saveFlashcardAction({...cardForm,id:editing?.databaseId,deckId:cardForm.deckId});
    if(result.ok){setMessage(editing?"Flashcard updated.":"Flashcard added to the deck.");setEditing(null);setCardForm((current)=>({...current,front:"",back:"",explanation:""}));await refreshWorkspace();}
    else setMessage(result.message);
    setBusy(false);
  }

  async function editCard(card){
    setEditing(card);setCardForm({deckId:card.deckId,front:card.front,back:card.back,explanation:card.explanation||"",difficulty:card.difficulty||"Beginner"});
    document.getElementById("flashcard-management")?.scrollIntoView({behavior:"smooth"});
  }

  async function removeCard(card){
    if(!window.confirm(`Delete “${card.front}” from ${card.deckTitle}? Review history will remain.`))return;
    const result=await deleteFlashcardAction(card.databaseId);
    if(result.ok){setMessage("Flashcard removed.");await refreshWorkspace();}else setMessage(result.message);
  }

  return <main className="flashcards-page" id="main-content">
    <header className="site-header flashcards-header"><div className="nav-wrap"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><nav className="flashcards-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/lessons">Lessons</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/quizzes">Quiz Arena</Link><AuthNav/></nav><Link className="flashcards-nav-cta" href="/dashboard">My progress</Link></div></header>
    <div className="flashcards-shell">
      <section className="flashcards-hero"><div><span className="flashcards-eyebrow">LEARN · REMEMBER · GROW</span><h1>Flashcards <em>Academy</em></h1><p>Practice a little every day. Choose a subject, reveal each answer, and tell us which cards you know or want to review again.</p><div className="flashcards-hero-actions"><button type="button" disabled={!today} onClick={()=>{setDailyMode(true);setDailyIndex(0);setFlipped(false);}}>Start today’s challenge <span>→</span></button><span className={`flashcards-online ${online===false?"offline":""}`}>{online===false?"Offline · saved cards ready":online===true?"Online · progress syncs when signed in":"Checking connection"}</span></div></div><div className="flashcards-hero-mark" aria-hidden="true"><span>Aa</span><small>one card<br/>at a time</small></div></section>

      {workspace.databaseMessage&&<p className="flashcards-notice" role="status">{workspace.databaseMessage} Built-in curriculum flashcards remain available.</p>}
      <section className="flashcards-stats" aria-label="Your flashcard progress"><button type="button" className={reviewFilter==="studied"?"active":""} aria-pressed={reviewFilter==="studied"} onClick={()=>filterFromStat("studied")}><small>CARDS STUDIED</small><strong>{stats.studied}</strong><span>{stats.uniqueCards} different cards · click to review</span></button><button type="button" className={reviewFilter==="mastered"?"active":""} aria-pressed={reviewFilter==="mastered"} onClick={()=>filterFromStat("mastered")}><small>MASTERED</small><strong>{stats.mastered}</strong><span>Cards marked “I know this” · click to review</span></button><button type="button" className={reviewFilter==="practice"?"active":""} aria-pressed={reviewFilter==="practice"} onClick={()=>filterFromStat("practice")}><small>NEED REVISION</small><strong>{stats.revision}</strong><span>Cards marked “more practice” · click to review</span></button><button type="button" onClick={()=>{selectCategory("all");document.getElementById("flashcards-progress-panel")?.scrollIntoView({behavior:"smooth",block:"center"});}}><small>STUDY SESSIONS</small><strong>{new Set([...Object.keys(localSessions),...(workspace.reviews||[]).map((item)=>item.session_id).filter(Boolean)]).size}</strong><span>{stats.lastReviewedAt?`Last reviewed ${new Date(stats.lastReviewedAt).toLocaleDateString()}`:"Start a session to begin"} · view category progress</span></button></section>

      <section className="flashcards-panel" aria-labelledby="flashcards-category-title"><div className="flashcards-section-heading"><div><span className="flashcards-eyebrow">PICK YOUR PRACTICE</span><h2 id="flashcards-category-title">Choose a category</h2></div><span>{pending?`${pending} review${pending===1?"":"s"} waiting to sync`:workspace.userId?"Account progress enabled":"Device progress enabled"}</span></div><div className="flashcards-category-grid"><button type="button" className={category==="all"&&!dailyMode?"active":""} aria-pressed={category==="all"&&!dailyMode} onClick={()=>selectCategory("all")}><span>✦</span><strong>All subjects</strong><small>{cardsArray.length} cards · vocabulary, spelling, grammar &amp; more</small></button>{flashcardCategories.map((item)=>{const summary=stats.byCategory.find((row)=>row.id===item.id);return <button key={item.id} type="button" className={category===item.id&&!dailyMode?"active":""} aria-pressed={category===item.id&&!dailyMode} onClick={()=>selectCategory(item.id)}><span>{item.icon}</span><strong>{item.title}</strong><small>{summary?.total||0} learning cards · {summary?.studied||0} studied</small></button>;})}</div>

        {!dailyMode&&<div className="flashcards-deck-toolbar"><label>Deck<select value={deckId} onChange={(event)=>{setDeckId(event.target.value);setCardIndex(0);setFlipped(false);}}><option value="all">All {category==="all"?"subjects":flashcardCategories.find((item)=>item.id===category)?.title} cards</option>{workspace.decks.filter((item)=>category==="all"||item.category===category).map((item)=><option key={item.id} value={item.id}>{item.title}{item.is_official?" · Academy":" · Personal"}</option>)}</select></label><span>{currentDeckCards.length} {reviewFilter==="all"?"learning":"matching"} cards in this collection</span><div className="flashcards-toolbar-actions"><button type="button" aria-pressed={reviewFilter==="all"} onClick={()=>{setReviewFilter((value)=>value==="all"?"practice":"all");setCardIndex(0);setFlipped(false);setShuffle(false);}}>{reviewFilter==="all"?"Show cards to revise":"Show all cards"}</button><button type="button" onClick={shuffleDeck} disabled={currentDeckCards.length<2}>Shuffle</button><button type="button" onClick={saveDeckOffline} disabled={!currentDeckCards.length||online===false}>Save this deck offline</button></div></div>}

        {dailyMode&&<div className="flashcards-daily-banner"><div><span className="flashcards-eyebrow">{today}</span><h2>Daily Flashcard Challenge</h2><p>Complete today’s {dailyCards.length}-card collection. Your progress stays saved if you refresh.</p></div><div className="flashcards-daily-count"><strong>{dailyDone}<small>/{dailyCards.length}</small></strong><span>studied · {dailyKnown} I know</span></div><div className="flashcards-progress-track"><span style={{width:`${dailyCards.length?dailyDone/dailyCards.length*100:0}%`}}/></div><button type="button" onClick={()=>{setDailyMode(false);setFlipped(false);}}>Return to categories</button></div>}

        {activeCard?<div className="flashcards-study-area"><div className="flashcards-study-top"><span>{dailyMode?"DAILY CHALLENGE":activeCard.deckTitle.toUpperCase()} · {activeCard.difficulty}</span><strong>Card {activeIndex+1} of {orderedCards.length}</strong></div><div className="flashcards-progress-track" role="progressbar" aria-label="Flashcard deck progress" aria-valuemin="0" aria-valuemax={orderedCards.length} aria-valuenow={activeIndex+1}><span style={{width:`${(activeIndex+1)/orderedCards.length*100}%`}}/></div><article className={`flashcard-flip-card ${flipped?"is-flipped":""}`} key={activeCard.id} aria-live="polite"><div className="flashcard-face flashcard-front"><span className="flashcard-face-label">{flipped?"ANSWER":"YOUR CARD"}</span><h3>{flipped?activeCard.back:activeCard.front}</h3>{flipped&&activeCard.explanation&&<p>{activeCard.explanation}</p>}<small>{flipped?"Take a moment to remember it":"Think of your answer, then reveal the back"}</small></div><button type="button" className="flashcard-reveal" onClick={()=>setFlipped((value)=>!value)}>{flipped?"Show question":"Reveal answer"}</button></article><div className="flashcards-controls"><button type="button" onClick={()=>moveCard(-1)} disabled={orderedCards.length<2}>← Previous</button>{flipped?<div className="flashcards-response-actions"><button type="button" disabled={busy} onClick={()=>markResponse("know")}>✓ I KNOW THIS</button><button type="button" disabled={busy} onClick={()=>markResponse("practice")}>↻ I NEED MORE PRACTICE</button></div>:<span>Reveal the answer to record your response</span>}<button type="button" onClick={()=>moveCard(1)} disabled={orderedCards.length<2}>Next →</button></div>{progress[activeCard.cardKey||activeCard.id]&&<p className="flashcards-last-response">Previously: {progress[activeCard.cardKey||activeCard.id].lastResponse==="know"?"I know this":"Needs more practice"} · studied {progress[activeCard.cardKey||activeCard.id].studied} time{progress[activeCard.cardKey||activeCard.id].studied===1?"":"s"} · last revision {progress[activeCard.cardKey||activeCard.id].lastReviewedAt?new Date(progress[activeCard.cardKey||activeCard.id].lastReviewedAt).toLocaleDateString():"not recorded"}</p>}</div>:<div className="flashcards-empty"><strong>No cards in this collection yet</strong><span>Choose another subject or add a card to one of your decks below.</span></div>}
      </section>

      <section className="flashcards-panel flashcards-progress-panel" id="flashcards-progress-panel"><div className="flashcards-section-heading"><div><span className="flashcards-eyebrow">YOUR LEARNING PATTERN</span><h2>Progress by category</h2></div><Link href="/dashboard">Full student dashboard →</Link></div><div className="flashcards-category-progress">{stats.byCategory.map((item)=><article key={item.id}><div><strong>{item.title}</strong><span>{item.mastered} mastered · {item.revision} to revise · {item.total} cards</span></div><div className="flashcards-progress-track"><span style={{width:`${item.total?Math.min(100,item.mastered/item.total*100):0}%`}}/></div><button type="button" onClick={()=>{selectCategory(item.id);document.getElementById("flashcards-category-title")?.scrollIntoView({behavior:"smooth",block:"start"});}}>Study {item.title}</button></article>)}</div></section>

      {(canManageOfficial||workspace.userId)&&<section className="flashcards-panel flashcards-management" id="flashcard-management"><div className="flashcards-section-heading"><div><span className="flashcards-eyebrow">{canManageOfficial?"TEACHER & ADMIN TOOLS":"YOUR OWN COLLECTIONS"}</span><h2>{canManageOfficial?"Manage learning cards":"Create personal flashcards"}</h2></div><span>{canManageOfficial?"Official material":"Private to your account"}</span></div><p>{canManageOfficial?"Create category decks, add cards, edit them, or remove outdated cards. Changes use the existing account role and database access policies.":"Your personal cards are visible only to you and stay separate from Academy materials."}</p><form className="flashcards-deck-form" onSubmit={createDeck}><label>Collection title<input required minLength={2} maxLength={100} value={deckForm.title} onChange={(event)=>setDeckForm({...deckForm,title:event.target.value})} placeholder="e.g. My difficult words"/></label><label>Category<select value={deckForm.category} onChange={(event)=>setDeckForm({...deckForm,category:event.target.value})}>{flashcardCategories.map((item)=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Difficulty<select value={deckForm.difficulty} onChange={(event)=>setDeckForm({...deckForm,difficulty:event.target.value})}>{["Beginner","Intermediate","Advanced"].map((item)=><option key={item}>{item}</option>)}</select></label><button type="submit" disabled={busy}>Create {canManageOfficial?"official":"personal"} deck</button></form>{workspace.decks.some((item)=>item.is_official&&["admin","teacher"].includes(workspace.role)||item.owner_id===workspace.userId)&&<form className="flashcards-card-form" onSubmit={saveCard}><h3>{editing?"Edit flashcard":"Add a card"}</h3><label>Deck<select required value={cardForm.deckId} onChange={(event)=>setCardForm({...cardForm,deckId:event.target.value})}><option value="">Choose a deck</option>{workspace.decks.filter((item)=>(item.is_official&&["admin","teacher"].includes(workspace.role))||item.owner_id===workspace.userId).map((item)=><option key={item.id} value={item.id}>{item.title} · {item.difficulty}</option>)}</select></label><label>Front<input required maxLength={500} value={cardForm.front} onChange={(event)=>setCardForm({...cardForm,front:event.target.value})} placeholder="Question, word, or concept"/></label><label>Answer<input required maxLength={1000} value={cardForm.back} onChange={(event)=>setCardForm({...cardForm,back:event.target.value})} placeholder="Correct answer"/></label><label>Explanation<textarea maxLength={2000} rows={3} value={cardForm.explanation} onChange={(event)=>setCardForm({...cardForm,explanation:event.target.value})} placeholder="Add a helpful explanation"/></label><label>Difficulty<select value={cardForm.difficulty} onChange={(event)=>setCardForm({...cardForm,difficulty:event.target.value})}>{["Beginner","Intermediate","Advanced"].map((item)=><option key={item}>{item}</option>)}</select></label><div><button type="submit" disabled={busy||!cardForm.deckId}>{editing?"Save changes":"Add flashcard"}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setCardForm({deckId:"",front:"",back:"",explanation:"",difficulty:"Beginner"});}}>Cancel edit</button>}</div></form>}{cardsArray.filter((item)=>item.deckId&&((canManageOfficial&&item.isOfficial)||(item.ownerId===workspace.userId))).length>0&&<div className="flashcards-managed-list"><h3>Cards you can manage</h3>{cardsArray.filter((item)=>item.deckId&&((canManageOfficial&&item.isOfficial)||(item.ownerId===workspace.userId))).map((item)=><article key={item.id}><div><strong>{item.front}</strong><small>{item.deckTitle} · {item.difficulty}</small></div><button type="button" onClick={()=>editCard(item)}>Edit</button><button type="button" className="delete" onClick={()=>removeCard(item)}>Delete</button></article>)}</div>}</section>}

      {message&&<p className="flashcards-message" role="status" aria-live="polite">{message}</p>}
      {workspace.userId&&<p className="flashcards-sync-note">Signed-in progress syncs to your account. Reviews made offline stay in the existing offline queue and sync to this same account when you reconnect. {pending?`${pending} review${pending===1?"":"s"} pending.`:"All reviews synced."}</p>}
      {!workspace.userId&&<p className="flashcards-sync-note">Study progress is saved on this device. <Link href="/login?next=%2Fflashcards">Sign in</Link> to sync across devices.</p>}
    </div>
  </main>;
}
