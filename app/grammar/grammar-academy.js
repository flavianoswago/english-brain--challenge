"use client";

import { useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { evaluateGrammarAnswer, grammarActivities, grammarCategories, grammarLessons, grammarLevels, grammarQuestions, normalizeGrammarAnswer } from "./grammar-data";
import { recordActivityCompletion } from "../lib/progress-store";

function GrammarOptionButtons({ options, selected, answer, checked, variant = "practice", onSelect }) {
  const className = variant === "lesson" ? "grammar-quiz-options" : "grammar-answer-options";
  return <div className={className}>{options.map((option) => {
    const state = checked ? normalizeGrammarAnswer(option) === normalizeGrammarAnswer(answer) ? "correct" : selected === option ? "incorrect" : "" : selected === option ? "chosen" : "";
    return <button type="button" key={option} className={state} onClick={() => onSelect(option)} disabled={checked}>{option}</button>;
  })}</div>;
}

export default function GrammarAcademy() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [category, setCategory] = useState("All topics");
  const [referenceSearch, setReferenceSearch] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("nouns");
  const [lessonQuizChoice, setLessonQuizChoice] = useState("");
  const [lessonQuizFeedback, setLessonQuizFeedback] = useState(null);
  const [activityId, setActivityId] = useState("identify");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [arrangedIndexes, setArrangedIndexes] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [revealedPractice, setRevealedPractice] = useState(false);

  const visibleLessons = grammarLessons.filter((lesson) => (category === "All topics" || lesson.category === category) && (!referenceSearch.trim() || `${lesson.title} ${lesson.category} ${lesson.definition} ${lesson.explanation}`.toLowerCase().includes(referenceSearch.trim().toLowerCase())));
  const selectedLesson = grammarLessons.find((lesson) => lesson.id === selectedLessonId) || grammarLessons[0];
  const recommendedLessons = [...grammarLessons.filter((lesson) => lesson.level === difficulty), ...grammarLessons.filter((lesson) => lesson.level !== difficulty)].slice(0, 3);
  const questions = grammarQuestions[difficulty][activityId];
  const question = questions[questionIndex];
  const activity = grammarActivities.find((item) => item.id === activityId);
  const complete = questionIndex >= questions.length;
  const answered = Boolean(feedback && feedback.kind !== "empty");
  const progress = complete ? 100 : ((questionIndex + (answered ? 1 : 0)) / questions.length) * 100;
  const roundProgress = `${Math.min(questionIndex + (answered ? 1 : 0), questions.length)} of ${questions.length}`;

  function recordAttempt(isCorrect, includeInCurrentRound = true) {
    if (isCorrect) {
      setScore((current) => current + 10);
      setCorrectCount((current) => current + 1);
      if (includeInCurrentRound) setRoundCorrect((current) => current + 1);
    } else {
      setIncorrectCount((current) => current + 1);
    }
  }

  function resetRound(nextDifficulty = difficulty, nextActivity = activityId) {
    setDifficulty(nextDifficulty);
    setActivityId(nextActivity);
    setQuestionIndex(0);
    setAnswer("");
    setSelectedOption("");
    setArrangedIndexes([]);
    setFeedback(null);
    setRoundCorrect(0);
  }

  function submitAnswer() {
    if ((feedback && feedback.kind !== "empty") || !question) return;
    const chosen = activityId === "correct" ? answer : activityId === "arrange" ? arrangedIndexes.map((index) => question.words[index]).join(" ") : selectedOption;
    const result = evaluateGrammarAnswer(chosen, question.answer, question.acceptedAnswers || []);
    if (result.kind === "empty") {
      setFeedback({ kind: "empty", message: activityId === "arrange" ? "Arrange the words first." : activityId === "correct" ? "Type your corrected sentence first." : "Choose an answer first." });
      return;
    }
    const isCorrect = result.kind === "correct";
    setFeedback({ kind: result.kind, message: isCorrect ? "Exactly right! Nice grammar." : `Good try. The answer is: “${question.answer}”`, explanation: question.explanation });
    recordAttempt(isCorrect);
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      recordActivityCompletion({moduleId:"grammar",title:`${activity.title} · ${difficulty}`,difficulty,correct:roundCorrect,total:questions.length,points:roundCorrect*10});
    }
    setQuestionIndex((current) => current + 1);
    setAnswer("");
    setSelectedOption("");
    setArrangedIndexes([]);
    setFeedback(null);
  }

  function restartSession() {
    resetRound();
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setLessonQuizFeedback(null);
    setLessonQuizChoice("");
  }

  function chooseLesson(lesson) {
    setSelectedLessonId(lesson.id);
    setLessonQuizChoice("");
    setLessonQuizFeedback(null);
    setRevealedPractice(false);
  }

  function submitLessonQuiz() {
    if (lessonQuizFeedback && lessonQuizFeedback.kind !== "empty") return;
    const result = evaluateGrammarAnswer(lessonQuizChoice, selectedLesson.quiz.answer);
    if (result.kind === "empty") {
      setLessonQuizFeedback({ kind: "empty", message: "Choose an answer to check your understanding." });
      return;
    }
    setLessonQuizFeedback({ kind: result.kind, message: result.kind === "correct" ? "Correct! You have the idea." : `Good effort. The answer is “${selectedLesson.quiz.answer}”.`, explanation: selectedLesson.quiz.explanation });
    recordAttempt(result.kind === "correct",false);
    recordActivityCompletion({moduleId:"grammar",kind:"quiz",title:`${selectedLesson.title} lesson quiz · ${difficulty}`,difficulty,correct:result.kind==="correct"?1:0,total:1,points:result.kind==="correct"?10:0});
  }

  function changeActivity(id) {
    resetRound(difficulty, id);
    document.getElementById("grammar-practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function addWord(index) {
    if ((!feedback || feedback.kind === "empty") && !arrangedIndexes.includes(index)) setArrangedIndexes((current) => [...current, index]);
    if (feedback?.kind === "empty") setFeedback(null);
  }

  return (
    <main className="grammar-page">
      <header className="site-header grammar-header"><div className="nav-wrap"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br />challenge</span></Link><nav className="grammar-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/spelling">Spelling</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/quizzes">Quizzes</Link><AuthNav/></nav><Link href="/" className="grammar-home-link">← <span>Back home</span></Link></div></header>

      <div className="grammar-shell">
        <section className="grammar-welcome"><div className="grammar-welcome-copy"><div className="grammar-eyebrow"><span /> BUILD CLEAR, CONFIDENT SENTENCES</div><h1>Welcome to <em>Grammar Academy</em></h1><p>Grammar is the set of patterns that helps words work together. Learn how sentences fit, practice at your own pace, and make your ideas easier to understand.</p><a className="grammar-primary-link" href="#grammar-topics">Explore the lessons <span>↓</span></a></div><div className="grammar-welcome-art" aria-hidden="true"><span className="grammar-spark grammar-spark-a">✦</span><div className="grammar-orbit"><div className="grammar-art-card"><small>PUT WORDS</small><strong>in the<br /><i>right place.</i></strong><span>subject + verb → ✨</span></div></div><span className="grammar-spark grammar-spark-b">✳</span><div className="grammar-art-caption">little rules, big clarity</div></div></section>

        <section className="grammar-dashboard" aria-label="Your learning dashboard"><div className="grammar-dashboard-intro"><span className="grammar-dash-icon">✦</span><div><small>YOUR LEARNING DASHBOARD</small><strong>Keep your skills growing</strong></div></div><div className="grammar-dash-stat"><small>POINTS</small><strong>{score}</strong></div><div className="grammar-dash-stat"><small>CORRECT</small><strong>{correctCount}</strong></div><div className="grammar-dash-stat"><small>TOPICS</small><strong>{grammarLessons.length}</strong></div><button type="button" onClick={restartSession}>↻ Restart</button></section>

        <section className="grammar-topics" id="grammar-topics" aria-labelledby="grammar-topics-title"><div className="grammar-section-heading"><div><div className="grammar-eyebrow">A DASHBOARD FOR WORDS</div><h2 id="grammar-topics-title">Choose a grammar topic</h2></div><div className="grammar-level-control"><label htmlFor="grammar-level">Your level</label><select id="grammar-level" value={difficulty} onChange={(event) => resetRound(event.target.value)}>{grammarLevels.map((level) => <option key={level}>{level}</option>)}</select></div></div>
          <label className="grammar-reference-search">Search grammar rules<input type="search" value={referenceSearch} maxLength={60} onChange={(event)=>setReferenceSearch(event.target.value.slice(0,60))} placeholder="Search a rule, example, or topic" /></label>
          <div className="grammar-category-filters" role="group" aria-label="Filter grammar topics">{grammarCategories.map((item) => <button type="button" key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
          <div className="grammar-topic-grid">{visibleLessons.map((lesson, index) => <button type="button" className={`grammar-topic-card ${selectedLessonId === lesson.id ? "selected" : ""}`} key={lesson.id} onClick={() => chooseLesson(lesson)} aria-pressed={selectedLessonId === lesson.id}><span className="grammar-topic-number">{String(grammarLessons.indexOf(lesson) + 1).padStart(2,"0")}</span><span className="grammar-topic-icon">{["Aa","I","↗","✦"][index % 4]}</span><strong>{lesson.title}</strong><small>{lesson.category}</small><span className="grammar-topic-level">{lesson.level}</span></button>)}</div>
        </section>

        <section className="grammar-recommended" aria-labelledby="recommended-title"><div className="grammar-recommended-heading"><div><div className="grammar-eyebrow">A GOOD PLACE TO START</div><h2 id="recommended-title">Recommended for {difficulty.toLowerCase()}</h2></div><span>Picked from your {difficulty.toLowerCase()} level</span></div><div className="grammar-recommend-grid">{recommendedLessons.map((lesson, index) => <button type="button" key={lesson.id} onClick={() => { chooseLesson(lesson); document.getElementById("lesson-detail")?.scrollIntoView({ behavior:"smooth", block:"start" }); }}><span>0{index + 1}</span><strong>{lesson.title}</strong><small>{lesson.category}</small><b>Open lesson ↗</b></button>)}</div></section>

        <section className="grammar-lesson-detail" id="lesson-detail" aria-labelledby="lesson-detail-title"><div className="grammar-lesson-heading"><div><div className="grammar-eyebrow">LESSON {String(grammarLessons.indexOf(selectedLesson) + 1).padStart(2,"0")} · {selectedLesson.category.toUpperCase()}</div><h2 id="lesson-detail-title">{selectedLesson.title}</h2></div><span className="grammar-topic-level">{selectedLesson.level}</span></div><div className="grammar-definition"><small>THE DEFINITION</small><p>{selectedLesson.definition}</p><div>{selectedLesson.explanation}</div></div><div className="grammar-example-grid"><article><span className="grammar-example-label good">✓ CORRECT EXAMPLE</span><p>{selectedLesson.correct}</p></article><article><span className="grammar-example-label needs-work">↗ WATCH OUT</span><p>{selectedLesson.incorrect}</p></article></div><div className="grammar-practice-tip"><div><small>TRY IT YOURSELF</small><p>{selectedLesson.practice.prompt}</p>{revealedPractice && <div className="grammar-practice-answer"><strong>Answer:</strong> {selectedLesson.practice.answer}<span>{selectedLesson.practice.explanation}</span></div>}</div><button type="button" onClick={() => setRevealedPractice((current) => !current)}>{revealedPractice ? "Hide answer" : "Show answer"}</button></div><div className="grammar-mini-quiz"><div><small>QUICK LESSON QUIZ</small><p>{selectedLesson.quiz.prompt}</p></div><GrammarOptionButtons variant="lesson" options={selectedLesson.quiz.options} selected={lessonQuizChoice} answer={selectedLesson.quiz.answer} checked={Boolean(lessonQuizFeedback && lessonQuizFeedback.kind !== "empty")} onSelect={(option) => { setLessonQuizChoice(option); if (lessonQuizFeedback?.kind === "empty") setLessonQuizFeedback(null); }} />{lessonQuizFeedback && <div className={`grammar-feedback ${lessonQuizFeedback.kind}`} role="status">{lessonQuizFeedback.message}{lessonQuizFeedback.explanation && <span>{lessonQuizFeedback.explanation}</span>}</div>}<button type="button" className="grammar-check-button" onClick={submitLessonQuiz} disabled={Boolean(lessonQuizFeedback && lessonQuizFeedback.kind !== "empty")}>{lessonQuizFeedback && lessonQuizFeedback.kind !== "empty" ? "Answered" : "Check lesson quiz"} <span>→</span></button></div></section>

        <section className="grammar-practice" id="grammar-practice" aria-labelledby="grammar-practice-title"><div className="grammar-section-heading"><div><div className="grammar-eyebrow">PRACTICE MAKES IT CLICK</div><h2 id="grammar-practice-title">Choose an exercise</h2><p>Try a quick round. Every correct answer earns 10 points.</p></div><div className="grammar-score-panel"><span>★</span><div><small>YOUR SCORE</small><strong>{score} <i>pts</i></strong></div></div></div><div className="grammar-activity-grid">{grammarActivities.map((item, index) => <button type="button" key={item.id} className={`grammar-activity-card ${activityId === item.id ? "active" : ""}`} onClick={() => changeActivity(item.id)} aria-pressed={activityId === item.id}><span className={`grammar-activity-icon tone-${index}`}>{item.icon}</span><small>0{index + 1}</small><strong>{item.title}</strong><span>{item.description}</span></button>)}</div>
          <div className="grammar-exercise-board"><div className="grammar-exercise-top"><div><span>{activity.icon}</span><div><small>NOW PRACTICING</small><strong>{activity.title}</strong></div></div><div><span>{difficulty}</span><span>Question {roundProgress}</span></div></div><div className="grammar-progress-track" aria-label={`Exercise progress ${roundProgress}`}><span style={{width:`${progress}%`}} /></div>
            {!complete ? <div className="grammar-question-area" key={`${difficulty}-${activityId}-${questionIndex}`}>
              {activityId === "identify" && <><div className="grammar-question-prompt"><small>READ THE SENTENCE</small><blockquote>{question.sentence}</blockquote><p>{question.focus}</p></div><GrammarOptionButtons options={question.options} selected={selectedOption} answer={question.answer} checked={Boolean(feedback && feedback.kind !== "empty")} onSelect={(option) => { setSelectedOption(option); if (feedback?.kind === "empty") setFeedback(null); }} /></>}
              {activityId === "complete" && <><div className="grammar-question-prompt"><small>FILL IN THE BLANK</small><blockquote>{question.sentence}</blockquote><p>Choose the word that completes the sentence.</p></div><GrammarOptionButtons options={question.options} selected={selectedOption} answer={question.answer} checked={Boolean(feedback && feedback.kind !== "empty")} onSelect={(option) => { setSelectedOption(option); if (feedback?.kind === "empty") setFeedback(null); }} /></>}
              {activityId === "multiple" && <><div className="grammar-question-prompt"><small>GRAMMAR MULTIPLE CHOICE</small><blockquote>{question.prompt}</blockquote></div><GrammarOptionButtons options={question.options} selected={selectedOption} answer={question.answer} checked={Boolean(feedback && feedback.kind !== "empty")} onSelect={(option) => { setSelectedOption(option); if (feedback?.kind === "empty") setFeedback(null); }} /></>}
              {activityId === "correct" && <><div className="grammar-question-prompt"><small>FIND AND FIX THE ERROR</small><blockquote>{question.sentence}</blockquote><p>Type the whole sentence with the grammar corrected.</p></div><label className="grammar-answer-label" htmlFor="grammar-correction">Your corrected sentence</label><input id="grammar-correction" className="grammar-answer-input" value={answer} onChange={(event) => { setAnswer(event.target.value); if (feedback?.kind === "empty") setFeedback(null); }} onKeyDown={(event) => { if (event.key === "Enter" && !feedback) submitAnswer(); }} placeholder="Rewrite the sentence..." disabled={Boolean(feedback && feedback.kind !== "empty")} autoComplete="off" /></>}
              {activityId === "arrange" && <><div className="grammar-question-prompt"><small>BUILD THE SENTENCE</small><blockquote>Tap the words in the right order.</blockquote><p>Tap a word below to add it. Use undo to change your order.</p></div><div className="grammar-arranged-answer" aria-label="Your sentence so far">{arrangedIndexes.length ? arrangedIndexes.map((wordIndex, index) => <button type="button" key={`${wordIndex}-${index}`} onClick={() => !feedback && setArrangedIndexes((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{question.words[wordIndex]}</button>) : <span>Your sentence will appear here…</span>}</div><div className="grammar-word-bank">{question.words.map((word, index) => <button type="button" key={`${word}-${index}`} className={arrangedIndexes.includes(index) ? "used" : ""} onClick={() => addWord(index)} disabled={arrangedIndexes.includes(index) || Boolean(feedback && feedback.kind !== "empty")}>{word}</button>)}</div><button type="button" className="grammar-undo-button" onClick={() => { setArrangedIndexes((current) => current.slice(0,-1)); if (feedback?.kind === "empty") setFeedback(null); }} disabled={!arrangedIndexes.length || Boolean(feedback && feedback.kind !== "empty")}>↶ Undo last word</button></>}
              {feedback && <div className={`grammar-feedback ${feedback.kind}`} role="status">{feedback.message}{feedback.explanation && <span>{feedback.explanation}</span>}</div>}
              <div className="grammar-question-actions">{!feedback || feedback.kind === "empty" ? <button type="button" className="grammar-check-button" onClick={submitAnswer}>Check answer <span>→</span></button> : <button type="button" className="grammar-check-button" onClick={nextQuestion}>{questionIndex === questions.length - 1 ? "See my results" : "Next question"} <span>→</span></button>}<span>Take your time. You’re learning.</span></div>
            </div> : <div className="grammar-results" role="status"><span>✦</span><div className="grammar-eyebrow">ROUND COMPLETE</div><h3>Great thinking!</h3><p>You finished {activity.title.toLowerCase()} at the {difficulty.toLowerCase()} level.</p><div className="grammar-result-stats"><div><strong>{roundCorrect}<small>/{questions.length}</small></strong><span>correct this round</span></div><div><strong>{score}<small> pts</small></strong><span>total points</span></div><div><strong>{correctCount + incorrectCount}</strong><span>answers checked</span></div></div><div className="grammar-result-actions"><button type="button" className="grammar-check-button" onClick={() => resetRound()}>Play again <span>↻</span></button><button type="button" onClick={restartSession}>Restart all progress</button></div></div>}
          </div><div className="grammar-progress-summary"><span><i className="grammar-dot dot-good" /> Correct <strong>{correctCount}</strong></span><span><i className="grammar-dot dot-try" /> Keep practicing <strong>{incorrectCount}</strong></span><button type="button" onClick={restartSession}>↻ Restart progress</button></div>
        </section>
        <section className="grammar-encouragement"><span>✦</span><p>Clear writing starts with curious practice.<br /><strong>One idea, one sentence, one win at a time.</strong></p><Link href="/spelling">Try Spelling Academy ↗</Link></section>
      </div>
      <footer className="site-footer grammar-footer"><div className="footer-inner"><Link href="/" className="brand brand-light"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br />challenge</span></Link><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/spelling">Spelling</Link> · <Link href="/vocabulary">Vocabulary</Link> · <Link href="/quizzes">Quizzes</Link></div></div></footer>
    </main>
  );
}
