"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { evaluateReadingAnswer, readingCategories, readingLevels, readingPassages } from "./reading-data";
import { progressChangeEvent, readProgress, recordActivityCompletion } from "../lib/progress-store";

function ReadingChoices({ options, selected, answer, checked, onChoose }) {
  return <div className="reading-options">{options.map((option) => {
    const state = checked ? option === answer ? "correct" : option === selected ? "incorrect" : "" : option === selected ? "selected" : "";
    return <button type="button" key={option} className={state} onClick={() => onChoose(option)} disabled={checked}>{option}</button>;
  })}</div>;
}

export default function ReadingAcademy() {
  const [level, setLevel] = useState("Beginner");
  const [category, setCategory] = useState("All categories");
  const [passageId, setPassageId] = useState(readingPassages[0].id);
  const [fontSize, setFontSize] = useState("normal");
  const [readingPercent, setReadingPercent] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [completedIds, setCompletedIds] = useState([]);
  const roundSaved = useRef(false);

  useEffect(() => {
    const sync = () => setCompletedIds(readProgress().activities.filter((item) => item.moduleId === "reading" && item.passageId).map((item) => item.passageId));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(progressChangeEvent, sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(progressChangeEvent, sync); };
  }, []);

  const availablePassages = readingPassages.filter((item) => (level === "All levels" || item.level === level) && (category === "All categories" || item.category === category));
  const passages = availablePassages;
  const passage = passages.find((item) => item.id === passageId) || passages[0];
  const passageIndex = passages.findIndex((item) => item.id === passage.id);
  const question = passage.questions[questionIndex];
  const complete = questionIndex >= passage.questions.length;
  const answered = Boolean(feedback && feedback.kind !== "empty");
  const progress = complete ? 100 : ((questionIndex + (answered ? 1 : 0)) / passage.questions.length) * 100;
  const autoQuestions = passage.questions.filter((item) => item.type !== "short").length;
  const currentAutoCorrect = roundCorrect;

  function resetQuestions() {
    roundSaved.current = false;
    setQuestionIndex(0);
    setAnswer("");
    setSelectedOption("");
    setFeedback(null);
    setRoundCorrect(0);
  }

  function selectPassage(item) {
    setPassageId(item.id);
    setReadingPercent(0);
    resetQuestions();
  }

  function changeFilters(nextLevel, nextCategory) {
    const matchingPassages = readingPassages.filter((item) => (nextLevel === "All levels" || item.level === nextLevel) && (nextCategory === "All categories" || item.category === nextCategory));
    const safeCategory = matchingPassages.length || nextCategory === "All categories" ? nextCategory : "All categories";
    const nextPassages = safeCategory === nextCategory ? matchingPassages : readingPassages.filter((item) => nextLevel === "All levels" || item.level === nextLevel);
    setLevel(nextLevel);
    setCategory(safeCategory);
    if (nextPassages[0]) { setPassageId(nextPassages[0].id); setReadingPercent(0); }
    resetQuestions();
  }

  function movePassage(direction) {
    const nextIndex = Math.min(Math.max(passageIndex + direction, 0), passages.length - 1);
    selectPassage(passages[nextIndex]);
  }

  function recordAttempt(isCorrect) {
    if (isCorrect) {
      setScore((value) => value + 10);
      setCorrectCount((value) => value + 1);
      setRoundCorrect((value) => value + 1);
    } else setIncorrectCount((value) => value + 1);
  }

  function submitAnswer() {
    if ((feedback && feedback.kind !== "empty") || !question) return;
    const chosen = question.type === "multiple" || question.type === "truefalse" ? selectedOption : answer;
    if (question.type === "short") {
      if (!chosen.trim()) {
        setFeedback({kind:"empty",message:"Write a short response before asking for guidance."});
        return;
      }
      setFeedback({kind:"subjective",message:"Thanks for sharing your thinking. Compare your response with the passage and sample idea below.",explanation:`Sample idea: ${question.sampleAnswer} ${question.guidance}`});
      return;
    }
    const result = evaluateReadingAnswer(chosen, question.answer, question.accepted || []);
    if (result.kind === "empty") {
      setFeedback({kind:"empty",message:question.type === "blank" ? "Fill in the missing word first." : "Choose an answer first."});
      return;
    }
    const isCorrect = result.kind === "correct";
    recordAttempt(isCorrect);
    setFeedback({kind:result.kind,message:isCorrect ? "Correct! You found that detail in the passage." : `Good try. One correct answer is: “${question.answer}”`,explanation:question.explanation});
  }

  function nextQuestion() {
    if (questionIndex === passage.questions.length - 1 && !roundSaved.current) {
      roundSaved.current = true;
      recordActivityCompletion({moduleId:"reading",kind:"quiz",title:`${passage.title} comprehension check`,difficulty:passage.level,correct:roundCorrect,incorrect:autoQuestions-roundCorrect,total:autoQuestions,points:roundCorrect*10});
    }
    setQuestionIndex((value) => value + 1);
    setAnswer("");
    setSelectedOption("");
    setFeedback(null);
  }

  function markCompleted() {
    if (completedIds.includes(passage.id)) return;
    recordActivityCompletion({moduleId:"reading",title:passage.title,difficulty:passage.level,passageId:passage.id,total:0,correct:0,points:0});
    setCompletedIds((current) => current.includes(passage.id) ? current : [...current, passage.id]);
  }

  function restartAll() {
    resetQuestions();
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
  }

  return <main className="reading-page">
    <header className="site-header reading-header"><div className="nav-wrap"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><nav className="reading-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/spelling">Spelling</Link><Link href="/grammar">Grammar</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/punctuation">Punctuation</Link><AuthNav/></nav><Link href="/dashboard" className="reading-nav-cta">All lessons <span>↗</span></Link></div></header>
    <div className="reading-shell">
      <section className="reading-welcome"><div><div className="reading-eyebrow"><span/> STORIES, IDEAS, AND NEW DISCOVERIES</div><h1>Welcome to <em>Reading and Comprehension</em></h1><p>Reading helps us explore new ideas and understand the world. Take your time with each passage, notice the details, and practice explaining what you have learned.</p><a className="reading-primary-link" href="#reading-library">Choose a passage <span>↓</span></a></div><div className="reading-welcome-art" aria-hidden="true"><span className="reading-art-spark">✦</span><div className="reading-book"><small>OPEN A BOOK</small><strong>find a<br/><i>new world.</i></strong><span>read · wonder · grow</span></div><span className="reading-art-dot">Aa</span></div></section>
      <section className="reading-dashboard" aria-label="Reading progress overview"><div className="reading-dashboard-intro"><span>▤</span><div><small>YOUR READING JOURNEY</small><strong>Every page is progress</strong></div></div><div className="reading-stat"><small>PASSAGES READ</small><strong>{completedIds.length}<i> / {readingPassages.length}</i></strong></div><div className="reading-stat"><small>POINTS</small><strong>{score}</strong></div><div className="reading-stat"><small>ACCURACY</small><strong>{correctCount + incorrectCount ? Math.round(correctCount / (correctCount + incorrectCount) * 100) : 0}%</strong></div><button type="button" onClick={restartAll}>Restart practice session ↻</button></section>
    <section className="reading-library" id="reading-library"><div className="reading-section-heading"><div><div className="reading-eyebrow">FIND A STORY THAT INTERESTS YOU</div><h2>Choose your next <em>read.</em></h2><p>Browse by reading type and challenge level.</p></div><div className="reading-filters"><label htmlFor="reading-level">Level</label><select id="reading-level" value={level} onChange={(event) => changeFilters(event.target.value,category)}><option>All levels</option>{readingLevels.map((item) => <option key={item}>{item}</option>)}</select></div></div><div className="reading-category-row" role="group" aria-label="Filter reading categories">{readingCategories.map((item) => <button type="button" key={item} className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => changeFilters(level,item)}>{item}</button>)}</div><div className="reading-feature-grid">{passages.map((item) => <button type="button" key={item.id} className={`reading-feature-card ${item.id === passage.id ? "active" : ""}`} onClick={() => selectPassage(item)} aria-pressed={item.id === passage.id}><span className="reading-card-icon">{item.category === "Short Stories" ? "✧" : item.category === "Descriptive Passages" ? "◌" : item.category === "Informative Articles" ? "▤" : "✦"}</span><span className="reading-card-meta">{item.level} · {item.minutes} MIN</span><strong>{item.title}</strong><small>{item.subject}</small><span className={`reading-card-status ${completedIds.includes(item.id) ? "done" : ""}`}>{completedIds.includes(item.id) ? "✓ Completed" : "Read passage →"}</span></button>)}</div>
      </section>
      <section className="reading-workspace" aria-labelledby="passage-title"><div className="reading-workspace-top"><div><div className="reading-eyebrow">{passage.category.toUpperCase()} · {passage.subject.toUpperCase()}</div><h2 id="passage-title">{passage.title}</h2><div className="reading-passage-meta"><span>{passage.level}</span><span>◷ {passage.minutes} min read</span><span>{passage.questions.length} questions</span></div></div><div className="reading-font-controls" role="group" aria-label="Passage font size"><span>Text size</span><button type="button" onClick={() => setFontSize((value) => value === "large" ? "normal" : "small")} aria-label="Decrease passage text size">A−</button><button type="button" onClick={() => setFontSize((value) => value === "small" ? "normal" : "large")} aria-label="Increase passage text size">A+</button></div></div><div className="reading-position"><span>PASSAGE {passageIndex + 1} OF {passages.length}</span><div><span style={{width:`${((passageIndex+1)/passages.length)*100}%`}}/></div><span>{completedIds.length} completed</span></div>
        <article className={`reading-passage reading-text-${fontSize}`}><div className="reading-passage-label"><span>✧</span> TAKE YOUR TIME</div><div className="reading-scroll-progress"><span>READING PROGRESS</span><div><span style={{width:`${readingPercent}%`}}/></div><strong>{readingPercent}%</strong></div><div className="reading-passage-body" onScroll={(event) => {const node=event.currentTarget;setReadingPercent(node.scrollHeight<=node.clientHeight?100:Math.round(node.scrollTop/(node.scrollHeight-node.clientHeight)*100));}}><p>{passage.passage}</p><div className="reading-vocabulary"><strong>Words to notice</strong>{passage.vocabulary.map((item) => <div key={item.word}><b>{item.word}</b><span>{item.definition}</span></div>)}</div></div><div className="reading-completion-row"><span>{completedIds.includes(passage.id) ? "You’ve marked this passage as read." : "Finished reading? Mark this passage complete."}</span><button type="button" onClick={markCompleted} disabled={completedIds.includes(passage.id)}>{completedIds.includes(passage.id) ? "Completed ✓" : "Mark as completed"}</button></div></article>
        <div className="reading-passage-navigation"><button type="button" onClick={() => movePassage(-1)} disabled={passageIndex===0}>← Previous passage</button><span>{passageIndex + 1} / {passages.length}</span><button type="button" onClick={() => movePassage(1)} disabled={passageIndex===passages.length-1}>Next passage →</button></div>
      </section>
      <section className="reading-quiz" aria-labelledby="reading-quiz-title"><div className="reading-section-heading"><div><div className="reading-eyebrow">READ CLOSELY, THINK IT THROUGH</div><h2 id="reading-quiz-title">Comprehension <em>check.</em></h2><p>Automatically marked questions earn 10 points each. Short answers include guidance for your own review.</p></div><div className="reading-score"><span>★</span><div><small>YOUR SCORE</small><strong>{score} <i>pts</i></strong></div></div></div><div className="reading-quiz-board"><div className="reading-quiz-top"><span>{passage.title}</span><span>{complete ? `${passage.questions.length} of ${passage.questions.length}` : `${questionIndex + (answered ? 1 : 0)} of ${passage.questions.length}`}</span></div><div className="reading-progress-track"><span style={{width:`${progress}%`}}/></div>{!complete ? <div className="reading-question"><div className="reading-eyebrow">QUESTION {questionIndex+1} · {question.type === "truefalse" ? "TRUE OR FALSE" : question.type === "short" ? "SHORT ANSWER · SELF REVIEW" : question.type.toUpperCase()}</div><h3>{question.prompt}</h3>{question.type === "multiple" || question.type === "truefalse" ? <ReadingChoices options={question.options} selected={selectedOption} answer={question.answer} checked={answered} onChoose={(option) => {setSelectedOption(option); if(feedback?.kind==="empty")setFeedback(null);}}/> : question.type === "short" ? <><label className="visually-hidden" htmlFor="reading-answer">Your short answer</label><textarea id="reading-answer" rows="3" maxLength={500} value={answer} onChange={(event) => {setAnswer(event.target.value.slice(0,500));if(feedback?.kind==="empty")setFeedback(null);}} placeholder="Write what you understood in your own words…" disabled={answered}/><small className="reading-subjective-note">Short answers are for reflection and are not automatically scored.</small></> : <><label className="visually-hidden" htmlFor="reading-answer">Fill in the missing word</label><input id="reading-answer" value={answer} maxLength={100} onChange={(event) => {setAnswer(event.target.value.slice(0,100));if(feedback?.kind==="empty")setFeedback(null);}} placeholder="Type the missing word…" disabled={answered}/></>}{feedback && <div className={`reading-feedback ${feedback.kind}`} role="status">{feedback.message}{feedback.explanation && <span>{feedback.explanation}</span>}</div>}<div className="reading-question-actions">{answered ? <button type="button" onClick={nextQuestion} className="reading-action-button">{questionIndex===passage.questions.length-1 ? "See results" : "Next question"} <span>→</span></button> : <button type="button" onClick={submitAnswer} className="reading-action-button">{question.type === "short" ? "Review my response" : "Check answer"} <span>→</span></button>}</div></div> : <div className="reading-results" role="status"><span>✦</span><div className="reading-eyebrow">PASSAGE COMPLETE</div><h3>Thoughtful reading, well done!</h3><p>You finished the questions for “{passage.title}.” Automatically marked questions count toward your points.</p><div className="reading-result-stats"><div><strong>{currentAutoCorrect}<small>/{autoQuestions}</small></strong><span>auto-marked correct</span></div><div><strong>{currentAutoCorrect*10}<small> pts</small></strong><span>this passage</span></div><div><strong>{completedIds.length}</strong><span>passages completed</span></div></div><p className="reading-self-review">Use the short-answer sample and guidance to reflect on your response.</p><button type="button" className="reading-action-button" onClick={resetQuestions}>Try the questions again <span>↻</span></button></div>}</div></section>
      <section className="reading-encouragement"><span>✧</span><p>Every passage is a chance to notice something new.<br/><strong>Keep reading, wondering, and sharing what you learn.</strong></p><Link href="/vocabulary">Explore Vocabulary Builder ↗</Link></section>
    </div>
    <footer className="site-footer reading-footer"><div className="footer-inner"><Link href="/" className="brand brand-light"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/spelling">Spelling</Link> · <Link href="/grammar">Grammar</Link> · <Link href="/vocabulary">Vocabulary</Link> · <Link href="/punctuation">Punctuation</Link></div></div></footer>
  </main>;
}
