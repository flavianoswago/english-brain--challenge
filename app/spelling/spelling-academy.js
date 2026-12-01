"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { activities, difficulties, evaluateSpellingAnswer, normalizeSpellingAnswer, spellingQuestions, wordOfDay } from "./spelling-data";
import { recordActivityCompletion } from "../lib/progress-store";

export default function SpellingAcademy() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [activityId, setActivityId] = useState("spell");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);

  const questions = spellingQuestions[difficulty][activityId];
  const question = questions[questionIndex];
  const activity = activities.find((item) => item.id === activityId);
  const complete = questionIndex >= questions.length;
  const answered = feedback && feedback.kind !== "empty";
  const progress = complete ? 100 : ((questionIndex + (answered ? 1 : 0)) / questions.length) * 100;

  const roundLabel = useMemo(() => `${Math.min(questionIndex + (answered ? 1 : 0), questions.length)} of ${questions.length}`, [answered, questionIndex, questions.length]);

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
    if (feedback || !question) return;
    const chosen = activityId === "choice" ? selectedOption : answer;
    const result = evaluateSpellingAnswer(chosen, question.answer);
    if (result.kind === "empty") {
      setFeedback({ kind: "empty", message: activityId === "choice" ? "Choose an answer first." : "Type your answer first." });
      return;
    }
    const isCorrect = result.kind === "correct";
    setFeedback({ kind: isCorrect ? "correct" : "incorrect", message: isCorrect ? "That's right! Great spelling." : `Good try! The correct spelling is “${question.answer}”.` });
    if (isCorrect) {
      setScore((current) => current + 10);
      setCorrectCount((current) => current + 1);
      setRoundCorrect((current) => current + 1);
    } else {
      setIncorrectCount((current) => current + 1);
    }
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      recordActivityCompletion({moduleId:"spelling",title:`${activity.title} · ${difficulty}`,difficulty,correct:roundCorrect,total:questions.length,points:roundCorrect*10});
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
  }

  function changeActivity(id) {
    resetRound(difficulty, id);
    document.getElementById("practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="spelling-page">
      <header className="site-header spelling-header">
        <div className="nav-wrap">
          <Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br />challenge</span></Link>
          <nav className="spelling-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/grammar">Grammar</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/quizzes">Quizzes</Link><AuthNav/></nav>
          <Link href="/" className="spelling-home-link">← <span>Back home</span></Link>
        </div>
      </header>

      <div className="spelling-shell">
        <section className="spelling-welcome">
          <div className="spelling-welcome-copy"><div className="spelling-eyebrow"><span /> YOUR WORDS, YOUR SUPERPOWER</div><h1>Welcome to <em>Spelling Academy</em></h1><p>Every word you learn helps you share your ideas with confidence. Explore spelling patterns, practice at your own pace, and celebrate each little win along the way.</p><a className="spelling-primary-link" href="#practice">Let’s practice <span>↓</span></a></div>
          <div className="spelling-welcome-art" aria-hidden="true"><span className="spelling-art-spark spark-a">✦</span><div className="spelling-art-circle"><div className="spelling-art-note"><small>WORDS OPEN</small><strong>new<br />worlds.</strong><i>✎</i></div></div><span className="spelling-art-spark spark-b">✳</span><div className="spelling-art-caption">a little practice goes a long way</div></div>
        </section>

        <section className="word-day" aria-labelledby="word-day-title"><div className="word-day-label"><span className="word-day-icon">✦</span><div><div className="spelling-eyebrow">TODAY’S WORD</div><h2 id="word-day-title">Word of the Day</h2></div></div><div className="word-day-content"><div className="word-day-word">{wordOfDay.word}<span>{wordOfDay.pronunciation}</span></div><div className="word-day-definition"><p>{wordOfDay.definition}</p><i>“{wordOfDay.example}”</i></div></div><div className="word-day-decoration" aria-hidden="true">Aa</div></section>

        <section className="activities-section" aria-labelledby="activities-title"><div className="spelling-section-heading"><div><div className="spelling-eyebrow">PICK YOUR PRACTICE</div><h2 id="activities-title">Four ways to get word-smart</h2></div><p>Choose an activity to begin.<br />You can switch whenever you like.</p></div><div className="spelling-activity-grid">{activities.map((item, index) => <button type="button" className={`spelling-activity-card ${activityId === item.id ? "is-selected" : ""}`} key={item.id} onClick={() => changeActivity(item.id)} aria-pressed={activityId === item.id}><span className={`activity-icon activity-icon-${index}`}>{item.icon}</span><span className="activity-card-number">0{index + 1}</span><strong>{item.title}</strong><small>{item.description}</small><span className="activity-card-arrow">↗</span></button>)}</div></section>

        <section className="practice-section" id="practice" aria-labelledby="practice-title"><div className="practice-heading"><div><div className="spelling-eyebrow">YOUR PRACTICE SPACE</div><h2 id="practice-title">Ready when you are.</h2><p>Pick a level, take your time, and give each word your best try.</p></div><div className="score-panel"><span className="score-star">★</span><div><small>YOUR SCORE</small><strong>{score} <i>pts</i></strong></div></div></div>
          <div className="difficulty-row"><span>Choose your level</span><div className="difficulty-options" role="group" aria-label="Choose difficulty">{difficulties.map((level) => <button type="button" key={level} className={difficulty === level ? "active" : ""} onClick={() => resetRound(level)} aria-pressed={difficulty === level}>{level}</button>)}</div></div>
          <div className="practice-board">
            <div className="practice-board-top"><div className="practice-name"><span>{activity.icon}</span><div><small>ACTIVITY</small><strong>{activity.title}</strong></div></div><div className="practice-status"><span>{difficulty}</span><span>Question {roundLabel}</span></div></div>
            <div className="progress-track" aria-label={`Progress: ${roundLabel}`}><span style={{ width: `${progress}%` }} /></div>
            {!complete ? <div className="question-content" key={`${difficulty}-${activityId}-${questionIndex}`}>
              {activityId === "spell" && <><div className="question-prompt"><small>WORD CLUE</small><h3>{question.definition}</h3><p>“{question.example}”</p></div><label className="answer-label" htmlFor="spelling-answer">Type the missing word</label><input id="spelling-answer" className="spelling-answer-input" value={answer} onChange={(event) => { setAnswer(event.target.value); if (feedback?.kind === "empty") setFeedback(null); }} onKeyDown={(event) => { if (event.key === "Enter" && !feedback) submitAnswer(); }} placeholder="Your answer..." autoComplete="off" disabled={Boolean(feedback && feedback.kind !== "empty")} />{feedback?.kind !== "empty" && feedback && <div className={`answer-feedback ${feedback.kind}`} role="status">{feedback.message}</div>}</>}
              {activityId === "correct" && <><div className="question-prompt"><small>SPOT THE SPELLING MISTAKE</small><h3 className="mistake-sentence">“{question.sentence}”</h3><p>Which word is misspelled? Type the correct spelling.</p></div><label className="answer-label" htmlFor="spelling-answer">Correct the word</label><input id="spelling-answer" className="spelling-answer-input" value={answer} onChange={(event) => { setAnswer(event.target.value); if (feedback?.kind === "empty") setFeedback(null); }} onKeyDown={(event) => { if (event.key === "Enter" && !feedback) submitAnswer(); }} placeholder="Type the corrected word..." autoComplete="off" disabled={Boolean(feedback && feedback.kind !== "empty")} />{feedback?.kind !== "empty" && feedback && <div className={`answer-feedback ${feedback.kind}`} role="status">{feedback.message} <span>{question.explanation}</span></div>}</>}
              {activityId === "arrange" && <><div className="question-prompt"><small>UNMIX THE LETTERS</small><h3>Can you unscramble this word?</h3><p className="scrambled-letters" aria-label={`Scrambled letters: ${question.scrambled.split("").join(" ")}`}>{question.scrambled.split("").map((letter, index) => <span key={`${letter}-${index}`}>{letter}</span>)}</p></div><label className="answer-label" htmlFor="spelling-answer">Arrange the letters</label><input id="spelling-answer" className="spelling-answer-input" value={answer} onChange={(event) => { setAnswer(event.target.value); if (feedback?.kind === "empty") setFeedback(null); }} onKeyDown={(event) => { if (event.key === "Enter" && !feedback) submitAnswer(); }} placeholder="Write the word..." autoComplete="off" disabled={Boolean(feedback && feedback.kind !== "empty")} />{feedback?.kind !== "empty" && feedback && <div className={`answer-feedback ${feedback.kind}`} role="status">{feedback.message}</div>}</>}
              {activityId === "choice" && <><div className="question-prompt"><small>CHOOSE THE CORRECT SPELLING</small><h3>Which word is spelled correctly?</h3></div><div className="choice-options">{question.options.map((option, index) => { const highlighted = feedback?.kind !== "empty" && feedback ? normalizeSpellingAnswer(option) === normalizeSpellingAnswer(question.answer) ? "option-correct" : selectedOption === option ? "option-incorrect" : "" : selectedOption === option ? "option-selected" : ""; return <button type="button" key={option} className={`choice-option ${highlighted}`} onClick={() => { if (!feedback || feedback.kind === "empty") { setSelectedOption(option); if (feedback?.kind === "empty") setFeedback(null); } }} disabled={Boolean(feedback && feedback.kind !== "empty")}><span>{String.fromCharCode(65 + index)}</span>{option}</button>; })}</div>{feedback?.kind !== "empty" && feedback && <div className={`answer-feedback ${feedback.kind}`} role="status">{feedback.message} <span>{question.explanation}</span></div>}</>}
              {feedback?.kind === "empty" && <div className="answer-feedback empty" role="status">{feedback.message}</div>}
              <div className="question-actions">{!feedback || feedback.kind === "empty" ? <button type="button" className="check-answer-button" onClick={submitAnswer}>Check answer <span>→</span></button> : <button type="button" className="check-answer-button" onClick={nextQuestion}>{questionIndex === questions.length - 1 ? "See my results" : "Next word"} <span>→</span></button>}<span className="gentle-reminder">No rush. Learning takes practice.</span></div>
            </div> : <div className="results-summary" role="status"><span className="results-confetti">✦</span><div className="spelling-eyebrow">ROUND COMPLETE</div><h3>Look at you go!</h3><p>You finished {activity.title.toLowerCase()} at the {difficulty.toLowerCase()} level.</p><div className="results-stats"><div><strong>{roundCorrect}<small>/{questions.length}</small></strong><span>correct this round</span></div><div><strong>{score}<small> pts</small></strong><span>total points</span></div><div><strong>{correctCount + incorrectCount}</strong><span>words practiced</span></div></div><div className="results-actions"><button type="button" className="check-answer-button" onClick={() => resetRound()}>Play this round again <span>↻</span></button><button type="button" className="results-secondary" onClick={restartSession}>Restart my progress</button></div></div>}
          </div>
          <div className="session-progress"><div><span className="progress-dot correct-dot" /> Correct <strong>{correctCount}</strong></div><div><span className="progress-dot incorrect-dot" /> Still learning <strong>{incorrectCount}</strong></div><button type="button" onClick={restartSession}>↻ Restart progress</button></div>
        </section>

        <section className="spelling-encouragement"><span>✦</span><p>Every word you practice is a step forward.<br /><strong>Keep going—you’re doing great!</strong></p><Link href="/lessons">Explore all lessons ↗</Link></section>
      </div>
      <footer className="site-footer spelling-footer"><div className="footer-inner"><Link href="/" className="brand brand-light"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br />challenge</span></Link><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/grammar">Grammar</Link> · <Link href="/vocabulary">Vocabulary</Link> · <Link href="/quizzes">Quizzes</Link></div></div></footer>
    </main>
  );
}
