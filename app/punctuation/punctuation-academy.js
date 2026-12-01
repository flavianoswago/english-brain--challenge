"use client";

import { useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { evaluatePunctuationAnswer, punctuationActivities, punctuationLessons, punctuationLevels, punctuationQuestions } from "./punctuation-data";
import { recordActivityCompletion } from "../lib/progress-store";

function PunctuationOptions({ options, selected, answer, checked, onSelect }) {
  return <div className="punctuation-options">{options.map((option) => {
    const correct = option.toLowerCase() === answer.toLowerCase();
    const state = checked ? correct ? "correct" : selected === option ? "incorrect" : "" : selected === option ? "chosen" : "";
    return <button type="button" key={option} className={state} disabled={checked} onClick={() => onSelect(option)}>{option}</button>;
  })}</div>;
}

export default function PunctuationAcademy() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [category, setCategory] = useState("All topics");
  const [selectedLessonId, setSelectedLessonId] = useState("period");
  const [lessonAnswer, setLessonAnswer] = useState("");
  const [lessonFeedback, setLessonFeedback] = useState(null);
  const [activityId, setActivityId] = useState("insert");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);

  const categories = ["All topics", ...new Set(punctuationLessons.map((lesson) => lesson.category))];
  const visibleLessons = punctuationLessons.filter((lesson) => (category === "All topics" || lesson.category === category) && lesson.level === difficulty);
  const selectedLesson = punctuationLessons.find((lesson) => lesson.id === selectedLessonId) || punctuationLessons[0];
  const questions = punctuationQuestions[difficulty][activityId];
  const question = questions[questionIndex];
  const activity = punctuationActivities.find((item) => item.id === activityId);
  const complete = questionIndex >= questions.length;
  const answered = Boolean(feedback && feedback.kind !== "empty");
  const progress = complete ? 100 : ((questionIndex + (answered ? 1 : 0)) / questions.length) * 100;

  function recordAttempt(isCorrect, includeInCurrentRound = true) {
    if (isCorrect) {
      setScore((current) => current + 10);
      setCorrectCount((current) => current + 1);
      if (includeInCurrentRound) setRoundCorrect((current) => current + 1);
    } else setIncorrectCount((current) => current + 1);
  }

  function resetRound(nextDifficulty = difficulty, nextActivity = activityId) {
    setDifficulty(nextDifficulty);
    setActivityId(nextActivity);
    setQuestionIndex(0);
    setAnswer("");
    setSelectedOption("");
    setFeedback(null);
    setRoundCorrect(0);
  }

  function submitAnswer() {
    if ((feedback && feedback.kind !== "empty") || !question) return;
    const chosen = activityId === "multiple" || activityId === "identify" ? selectedOption : answer;
    const result = evaluatePunctuationAnswer(chosen, question.answer, question.accepted || []);
    if (result.kind === "empty") {
      setFeedback({ kind:"empty", message:activityId === "multiple" || activityId === "identify" ? "Choose an answer before checking." : "Write your corrected sentence before checking." });
      return;
    }
    const isCorrect = result.kind === "correct";
    setFeedback({ kind:result.kind, message:isCorrect ? "That’s right! You made the meaning clear." : `Good try. One correct answer is: “${question.answer}”`, explanation:question.explanation });
    recordAttempt(isCorrect);
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      recordActivityCompletion({moduleId:"punctuation",title:`${activity.title} · ${difficulty}`,difficulty,correct:roundCorrect,total:questions.length,points:roundCorrect*10});
    }
    setQuestionIndex((current) => current + 1);
    setAnswer("");
    setSelectedOption("");
    setFeedback(null);
  }

  function restartSession() {
    resetRound();
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setLessonAnswer("");
    setLessonFeedback(null);
  }

  function changeDifficulty(next) {
    resetRound(next, activityId);
    setCategory("All topics");
    setLessonFeedback(null);
    setLessonAnswer("");
    const firstLesson = punctuationLessons.find((lesson) => lesson.level === next);
    if (firstLesson) setSelectedLessonId(firstLesson.id);
  }

  function chooseLesson(lesson) {
    setSelectedLessonId(lesson.id);
    setLessonAnswer("");
    setLessonFeedback(null);
  }

  function submitLessonPractice() {
    if (lessonFeedback && lessonFeedback.kind !== "empty") return;
    const result = evaluatePunctuationAnswer(lessonAnswer, selectedLesson.practice.answer, selectedLesson.practice.accepted || []);
    if (result.kind === "empty") {
      setLessonFeedback({ kind:"empty", message:"Try writing the sentence first." });
      return;
    }
    const isCorrect = result.kind === "correct";
    setLessonFeedback({ kind:result.kind, message:isCorrect ? "Correct! Nice punctuation." : `Good effort. A correct version is: “${selectedLesson.practice.answer}”`, explanation:selectedLesson.practice.explanation });
    recordAttempt(isCorrect,false);
    recordActivityCompletion({moduleId:"punctuation",title:`${selectedLesson.title} lesson practice · ${difficulty}`,difficulty,correct:isCorrect?1:0,total:1,points:isCorrect?10:0});
  }

  const showOptions = activityId === "identify" || activityId === "multiple";
  const topicCount = punctuationLessons.filter((lesson) => lesson.level === difficulty).length;

  return <main className="punctuation-page">
    <header className="site-header punctuation-header"><div className="nav-wrap"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><nav className="punctuation-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/spelling">Spelling</Link><Link href="/grammar">Grammar</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/quizzes">Quizzes</Link><AuthNav/></nav><Link href="/lessons" className="punctuation-home-link">All lessons <span>↗</span></Link></div></header>
    <div className="punctuation-shell">
      <section className="punctuation-welcome"><div className="punctuation-welcome-copy"><div className="punctuation-eyebrow"><span/> MAKE EVERY SENTENCE CLEAR</div><h1>Welcome to <em>Punctuation Academy</em></h1><p>Punctuation helps readers hear your meaning. Learn how small marks and careful capitals turn words into clear, confident sentences.</p><a className="punctuation-primary-link" href="#punctuation-lessons">Explore the lessons <span>↓</span></a></div><div className="punctuation-welcome-art" aria-hidden="true"><span className="punctuation-spark">✦</span><div className="punctuation-note"><small>WORDS NEED</small><strong>the right<br/><i>pauses.</i></strong><span>.,?! : ;</span></div><div className="punctuation-art-caption">mark the moment</div><span className="punctuation-orbit">“ ”</span></div></section>
      <section className="punctuation-dashboard" aria-label="Your punctuation progress"><div className="punctuation-dashboard-intro"><span>✎</span><div><small>YOUR LEARNING DASHBOARD</small><strong>Punctuation practice</strong></div></div><div className="punctuation-dashboard-stat"><small>TOPICS</small><strong>{punctuationLessons.length}</strong></div><div className="punctuation-dashboard-stat"><small>POINTS</small><strong>{score}</strong></div><div className="punctuation-dashboard-stat"><small>ACCURACY</small><strong>{correctCount + incorrectCount ? Math.round(correctCount / (correctCount + incorrectCount) * 100) : 0}%</strong></div><button type="button" onClick={restartSession}>Restart progress ↻</button></section>
      <section className="punctuation-lessons" id="punctuation-lessons"><div className="punctuation-section-heading"><div><div className="punctuation-eyebrow">LEARN THE MARKS</div><h2>Small marks, <em>big meaning.</em></h2><p>Choose a topic and explore its examples and practice question.</p></div><div className="punctuation-difficulty"><label htmlFor="punctuation-difficulty">Your level</label><select id="punctuation-difficulty" value={difficulty} onChange={(event) => changeDifficulty(event.target.value)}>{punctuationLevels.map((level) => <option key={level}>{level}</option>)}</select></div></div><div className="punctuation-category-filters" role="group" aria-label="Filter punctuation topics">{categories.map((item) => <button type="button" key={item} className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="punctuation-topic-grid">{visibleLessons.map((lesson, index) => <button type="button" key={lesson.id} className={`punctuation-topic-card ${selectedLessonId === lesson.id ? "selected" : ""}`} onClick={() => chooseLesson(lesson)} aria-pressed={selectedLessonId === lesson.id}><span className="punctuation-topic-mark">{lesson.mark}</span><small>TOPIC {String(index + 1).padStart(2,"0")}</small><strong>{lesson.title}</strong><span>{lesson.category}</span><i>→</i></button>)}</div>
        <article className="punctuation-lesson-detail"><div className="punctuation-lesson-heading"><div><div className="punctuation-eyebrow">{selectedLesson.level.toUpperCase()} · {selectedLesson.category.toUpperCase()}</div><h3>{selectedLesson.title}</h3></div><span className="punctuation-large-mark">{selectedLesson.mark}</span></div><div className="punctuation-definition"><strong>What it is</strong><p>{selectedLesson.definition}</p></div><p className="punctuation-explanation">{selectedLesson.explanation}</p><div className="punctuation-example-grid"><div className="punctuation-example correct"><small>✓ CORRECT EXAMPLE</small><p>{selectedLesson.correct}</p></div><div className="punctuation-example incorrect"><small>× WATCH OUT</small><p>{selectedLesson.incorrect}</p></div></div><div className="punctuation-lesson-practice"><div><div className="punctuation-eyebrow">YOUR TURN</div><strong>{selectedLesson.practice.prompt}</strong></div><div><label className="visually-hidden" htmlFor="lesson-practice-answer">Your corrected sentence</label><input id="lesson-practice-answer" value={lessonAnswer} maxLength={240} onChange={(event) => { setLessonAnswer(event.target.value.slice(0,240)); if (lessonFeedback?.kind === "empty") setLessonFeedback(null); }} placeholder="Type the corrected sentence" disabled={Boolean(lessonFeedback && lessonFeedback.kind !== "empty")}/><button type="button" onClick={submitLessonPractice} disabled={Boolean(lessonFeedback && lessonFeedback.kind !== "empty")}>{lessonFeedback && lessonFeedback.kind !== "empty" ? "Answered ✓" : "Check practice"}</button></div>{lessonFeedback && <div className={`punctuation-feedback ${lessonFeedback.kind}`} role="status">{lessonFeedback.message}{lessonFeedback.explanation && <span>{lessonFeedback.explanation}</span>}</div>}</div></article>
      </section>
      <section className="punctuation-practice" id="punctuation-practice"><div className="punctuation-section-heading"><div><div className="punctuation-eyebrow">PRACTICE MAKES IT STICK</div><h2>Choose your <em>challenge.</em></h2><p>Each correct answer earns 10 points. Feedback explains the punctuation choice.</p></div><div className="punctuation-score"><span>★</span><div><small>YOUR SCORE</small><strong>{score} <i>pts</i></strong></div></div></div><div className="punctuation-activity-grid">{punctuationActivities.map((item) => <button type="button" key={item.id} className={`punctuation-activity-card ${activityId === item.id ? "active" : ""}`} onClick={() => resetRound(difficulty,item.id)} aria-pressed={activityId === item.id}><span>{item.icon}</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div><div className="punctuation-board"><div className="punctuation-board-top"><div><span className="punctuation-board-icon">{activity.icon}</span><div><small>YOUR ACTIVITY</small><strong>{activity.title}</strong></div></div><div className="punctuation-board-stats"><span>{difficulty}</span><span>{complete ? `${questions.length} of ${questions.length}` : `${questionIndex + (answered ? 1 : 0)} of ${questions.length}`}</span></div></div><div className="punctuation-progress"><span style={{width:`${progress}%`}}/></div>{!complete ? <div className="punctuation-question"><div className="punctuation-eyebrow">QUESTION {questionIndex + 1}</div><h3>{question.prompt}</h3>{showOptions ? <PunctuationOptions options={question.options} selected={selectedOption} answer={question.answer} checked={answered} onSelect={(option) => { setSelectedOption(option); if (feedback?.kind === "empty") setFeedback(null); }}/> : <><label className="visually-hidden" htmlFor="punctuation-answer">Your corrected sentence</label><textarea id="punctuation-answer" rows="2" maxLength={240} value={answer} onChange={(event) => { setAnswer(event.target.value.slice(0,240)); if (feedback?.kind === "empty") setFeedback(null); }} placeholder="Type your answer here…" disabled={answered}/><small className="punctuation-character-count">{answer.length}/240</small></>}{feedback && <div className={`punctuation-feedback ${feedback.kind}`} role="status">{feedback.message}{feedback.explanation && <span>{feedback.explanation}</span>}</div>}<div className="punctuation-question-actions">{answered ? <button type="button" className="punctuation-action-button" onClick={nextQuestion}>{questionIndex === questions.length - 1 ? "See your results" : "Next question"} <span>→</span></button> : <button type="button" className="punctuation-action-button" onClick={submitAnswer}>Check answer <span>→</span></button>}</div></div> : <div className="punctuation-results" role="status"><span>✦</span><div className="punctuation-eyebrow">CHALLENGE COMPLETE</div><h3>Clear writing, well done!</h3><p>You completed the {difficulty.toLowerCase()} {activity.title.toLowerCase()}.</p><div className="punctuation-result-stats"><div><strong>{roundCorrect}<small>/{questions.length}</small></strong><span>correct</span></div><div><strong>{roundCorrect * 10}<small> pts</small></strong><span>this round</span></div><div><strong>{incorrectCount}</strong><span>to practice</span></div></div><button type="button" className="punctuation-action-button" onClick={() => resetRound()}>Play again <span>↻</span></button></div>}</div><div className="punctuation-practice-footer"><span>{topicCount} lessons at {difficulty.toLowerCase()} level</span><button type="button" onClick={restartSession}>Restart all progress ↻</button></div></section>
      <section className="punctuation-encouragement"><span>✦</span><p>The right punctuation helps every reader follow along.<br/><strong>Keep practicing, one clear sentence at a time.</strong></p><Link href="/spelling">Visit Spelling Academy ↗</Link></section>
    </div>
    <footer className="site-footer punctuation-footer"><div className="footer-inner"><Link href="/" className="brand brand-light"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/spelling">Spelling</Link> · <Link href="/grammar">Grammar</Link> · <Link href="/vocabulary">Vocabulary</Link></div></div></footer>
  </main>;
}
