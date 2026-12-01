"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { calculateQuizResults, demoLeaderboard, getEarnedAchievementIds, getQuizQuestions, quizCategories, quizDifficulties, timerModes } from "./quiz-data";
import { deriveAchievements, progressChangeEvent, readProgress, recordQuizAttempt } from "../lib/progress-store";
import { submitGradedQuiz } from "./actions";
import { gradePercentage } from "../lib/grading";

const achievementCatalog = [
  {id:"first",title:"First Quiz Completed",icon:"✦",description:"Finish your first quiz."},
  {id:"perfect",title:"Perfect Score",icon:"★",description:"Answer every question correctly."},
  {id:"spelling",title:"Spelling Champion",icon:"✎",description:"Score 80% or higher in Spelling."},
  {id:"grammar",title:"Grammar Expert",icon:"Aa",description:"Score 80% or higher in Grammar."},
  {id:"vocabulary",title:"Vocabulary Master",icon:"✳",description:"Score 80% or higher in Vocabulary."},
  {id:"reading",title:"Reading Star",icon:"▤",description:"Score 80% or higher in Reading."},
];

function Brand() {
  return <Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link>;
}

export default function QuizArena() {
  const [difficulty, setDifficulty] = useState("Beginner");
  const [timerMode, setTimerMode] = useState("untimed");
  const [challengeId, setChallengeId] = useState("spelling");
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState({});
  const [warning, setWarning] = useState("");
  const [achievements, setAchievements] = useState([]);
  const [latestAchievements, setLatestAchievements] = useState([]);
  const [savedResult, setSavedResult] = useState(null);
  const [verifiedResult, setVerifiedResult] = useState(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const submissionSaved = useRef(false);
  const quizStartedAt = useRef(null);

  const challenge = quizCategories.find((item) => item.id === challengeId) || quizCategories[0];
  const publicQuestions = getQuizQuestions(challengeId, difficulty);
  const questions = verifiedResult
    ? publicQuestions.map((item,index) => ({...item, answer:verifiedResult.answers[index]?.correctAnswer, explanation:verifiedResult.answers[index]?.explanation}))
    : publicQuestions;
  const question = questions[questionIndex];
  const calculation = calculateQuizResults(questions, answers);
  const results = verifiedResult ? {
    correct:verifiedResult.correctAnswers, incorrect:verifiedResult.wrongAnswers,
    total:verifiedResult.totalQuestions, score:verifiedResult.marksAwarded*10,
    percentage:verifiedResult.percentage, answered:calculation.answered,
  } : calculation;
  const unanswered = questions.length - results.answered;
  const grade = gradePercentage(results.percentage);
  const timerExpired = timerMode !== "untimed" && timeLeft[questionIndex] === 0;
  const shownTime = timerMode === "untimed" ? null : timeLeft[questionIndex] ?? Number(timerMode);
  const progress = questions.length ? Math.round((results.answered / questions.length) * 100) : 0;

  useEffect(() => {
    function syncAchievements() {
      const progress = readProgress();
      setAchievements(deriveAchievements(progress.quizAttempts,progress.activities));
    }
    syncAchievements();
    window.addEventListener("storage",syncAchievements);
    window.addEventListener(progressChangeEvent,syncAchievements);
    return () => {
      window.removeEventListener("storage",syncAchievements);
      window.removeEventListener(progressChangeEvent,syncAchievements);
    };
  },[]);

  useEffect(() => {
    if (!started || submitted || timerMode === "untimed") return undefined;
    const questionTime = timeLeft[questionIndex];
    if (questionTime === undefined || questionTime <= 0) return undefined;
    const interval = setTimeout(() => {
      setTimeLeft((current) => ({...current,[questionIndex]:Math.max(0,(current[questionIndex] ?? Number(timerMode))-1)}));
    },1000);
    return () => clearTimeout(interval);
  },[started,submitted,timerMode,questionIndex,timeLeft]);

  function startQuiz(id) {
    setChallengeId(id);
    setStarted(true);
    setSubmitted(false);
    setQuestionIndex(0);
    setAnswers({});
    quizStartedAt.current = new Date().toISOString();
    const count = getQuizQuestions(id,difficulty).length;
    setTimeLeft(timerMode === "untimed" ? {} : Object.fromEntries(Array.from({length:count},(_,index)=>[index,Number(timerMode)])));
    setWarning("");
    setLatestAchievements([]);
    setVerifiedResult(null);
    setSavedResult(null);
    setSaveError("");
    submissionSaved.current = false;
  }

  function chooseAnswer(value) {
    if (timerExpired || submitted) return;
    setAnswers((current) => ({...current,[questionIndex]:value}));
    setWarning("");
  }

  function moveQuestion(index) {
    setQuestionIndex(Math.min(Math.max(index,0),questions.length-1));
    setWarning("");
  }

  async function submitQuiz(allowUnanswered = false) {
    if (submitted || submissionSaved.current) return;
    if (unanswered && !allowUnanswered) {
      setWarning(`${unanswered} question${unanswered===1?" is":"s are"} unanswered. Answer ${unanswered===1?"it":"them"}, or choose “Submit with unanswered” to finish. Unanswered questions count as incorrect.`);
      return;
    }
    setSubmitted(true);
    setSaving(true);
    setWarning("");
    submissionSaved.current = true;
    const beforeAttempt = readProgress();
    const hadPreviousQuizzes = beforeAttempt.quizAttempts.length + beforeAttempt.activities.filter((item) => item.kind === "quiz").length > 0;
    const previouslyEarned = deriveAchievements(beforeAttempt.quizAttempts,beforeAttempt.activities);
    let saved;
    try { saved = await submitGradedQuiz({categoryId:challengeId,difficulty,answers,startedAt:quizStartedAt.current}); }
    catch { saved = {error:"The result service could not be reached."}; }
    if (saved.result) setVerifiedResult(saved.result);
    if (saved.error) setSaveError(saved.error);
    else setSavedResult(saved);
    setSaving(false);
    const finalResult = saved.result || {totalQuestions:questions.length,correctAnswers:0,wrongAnswers:questions.length,marksAwarded:0,percentage:0};
    recordQuizAttempt({categoryId:challengeId,title:challenge.title,difficulty,total:finalResult.totalQuestions,correct:finalResult.correctAnswers,incorrect:finalResult.wrongAnswers,answered:results.answered});
    const completedProgress = readProgress();
    const savedAchievements = deriveAchievements(completedProgress.quizAttempts,completedProgress.activities);
    const newlyEarned = getEarnedAchievementIds(challengeId,finalResult.percentage,!hadPreviousQuizzes).filter((id) => !previouslyEarned.includes(id));
    setAchievements(savedAchievements);
    setLatestAchievements(newlyEarned);
  }

  function retryQuiz() {
    startQuiz(challengeId);
  }

  function returnToArena() {
    setStarted(false);
    setSubmitted(false);
    setAnswers({});
    setTimeLeft({});
    setWarning("");
  }

  return <main className="quiz-arena-page">
    <header className="site-header arena-header"><div className="nav-wrap"><Brand/><nav className="arena-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/spelling">Spelling</Link><Link href="/grammar">Grammar</Link><Link href="/vocabulary">Vocabulary</Link><Link href="/punctuation">Punctuation</Link><Link href="/reading">Reading</Link><AuthNav/></nav><Link className="arena-home-link" href="/">Home <span>↗</span></Link></div></header>
    <div className="arena-shell">
      {!started ? <>
        <section className="arena-welcome"><div><div className="arena-eyebrow"><span/> THINK FAST, LEARN LOTS</div><h1>Welcome to <em>Quiz Arena</em></h1><p>Ready for a friendly challenge? Test your spelling, grammar, vocabulary, punctuation, and reading skills. Every answer is a chance to learn something new.</p><a href="#arena-challenges" className="arena-primary-link">Choose a challenge <span>↓</span></a></div><div className="arena-hero-art" aria-hidden="true"><span className="arena-art-spark">✦</span><div className="arena-score-card"><small>YOUR NEXT</small><strong>aha!<br/><i>moment.</i></strong><span>+10 points</span></div><span className="arena-art-bubble">?</span><span className="arena-art-note">play · learn · repeat</span></div></section>
        <section className="arena-setup" aria-label="Quiz settings"><div className="arena-setup-group"><span>CHOOSE YOUR LEVEL</span><div className="arena-pills" role="group" aria-label="Quiz difficulty">{quizDifficulties.map((item) => <button key={item} className={difficulty===item?"active":""} type="button" aria-pressed={difficulty===item} onClick={() => setDifficulty(item)}>{item}</button>)}</div></div><div className="arena-setup-group"><span>SET YOUR TIMER</span><div className="arena-timer-options" role="group" aria-label="Choose timer mode">{timerModes.map((item) => <button key={item.id} className={timerMode===item.id?"active":""} type="button" aria-pressed={timerMode===item.id} onClick={() => setTimerMode(item.id)}><strong>{item.label}</strong><small>{item.detail}</small></button>)}</div></div></section>
        <section className="arena-instructions"><span>✦</span><div><strong>How to play</strong><p>Pick a challenge and answer every question. Use Previous and Next to review your choices. Your score is calculated when you submit. Correct answers earn 10 points, and each result includes an explanation.</p></div></section>
        <section className="arena-challenges" id="arena-challenges"><div className="arena-section-heading"><div><div className="arena-eyebrow">PICK YOUR PLAYING FIELD</div><h2>Available <em>challenges.</em></h2><p>Choose a topic to start your {difficulty.toLowerCase()} round.</p></div><span>{quizCategories.length} CHALLENGES</span></div><div className="arena-challenge-grid">{quizCategories.map((item) => {const count=getQuizQuestions(item.id,difficulty).length;return <article className="arena-challenge-card" key={item.id}><div className={`arena-challenge-icon ${item.tone}`}>{item.icon}</div><span className="arena-card-num">{String(quizCategories.indexOf(item)+1).padStart(2,"0")}</span><h3>{item.title}</h3><p>{item.description}</p><div className="arena-card-stats"><span>☷ {count} questions</span><span>◷ {item.minutes} min</span></div><div className="arena-card-level"><span>{difficulty}</span><small>{timerMode==="untimed"?"No timer":`${timerMode}s per question`}</small></div><button type="button" onClick={() => startQuiz(item.id)}>Start quiz <span>→</span></button></article>;})}</div></section>
        <section className="arena-bottom-grid"><article className="arena-achievements"><div className="arena-panel-heading"><div><div className="arena-eyebrow">EARNED THROUGH PLAY</div><h2>Your achievements</h2></div><span>{achievements.length}/{achievementCatalog.length}</span></div><div className="arena-badge-grid">{achievementCatalog.map((item) => {const earned=achievements.includes(item.id);return <div key={item.id} className={`arena-badge ${earned?"earned":"locked"}`}><span>{item.icon}</span><div><strong>{item.title}</strong><small>{earned?"Achievement earned":item.description}</small></div>{earned&&<b>✓</b>}</div>;})}</div></article><aside className="arena-leaderboard"><div className="arena-panel-heading"><div><div className="arena-eyebrow">FRIENDLY INSPIRATION</div><h2>Leaderboard</h2></div><span>DEMO</span></div><p className="arena-demo-notice">Sample leaderboard · demonstration data only. These are not real students.</p><ol>{demoLeaderboard.map((item) => <li key={item.rank}><span className="arena-rank">{String(item.rank).padStart(2,"0")}</span><strong>{item.name}</strong><small>{item.tag}</small><b>{item.points} pts</b></li>)}</ol><small className="arena-leaderboard-foot">Future versions can connect verified scores to a database.</small></aside></section>
      </> : <section className="arena-live" id="active-quiz" aria-live="polite">
        <div className="arena-live-top"><button type="button" onClick={returnToArena}>← Quiz Arena</button><div className="arena-live-title"><span className={`arena-challenge-icon ${challenge.tone}`}>{challenge.icon}</span><div><small>{difficulty.toUpperCase()} CHALLENGE</small><h1>{challenge.title}</h1></div></div><div className={`arena-clock ${timerExpired?"expired":""}`} aria-label={timerMode==="untimed"?"Untimed practice":`${shownTime} seconds remaining`}>{timerMode==="untimed"?<><span>∞</span><small>UNTIMED</small></>:<><span>{shownTime}</span><small>SECONDS</small></>}</div></div>
        {!submitted ? <><div className="arena-live-progress"><div><span>QUESTION {questionIndex+1} OF {questions.length}</span><strong>{results.answered} answered</strong></div><div className="arena-progress-track"><span style={{width:`${Math.round(((questionIndex+1)/questions.length)*100)}%`}}/></div></div><div className="arena-question-card"><div className="arena-question-kicker">{question.area.toUpperCase()} · QUESTION {questionIndex+1}</div><h2>{question.prompt}</h2><div className="arena-answer-grid">{question.options.map((option,index) => <button type="button" key={`${questionIndex}-${option}`} onClick={() => chooseAnswer(option)} className={answers[questionIndex]===option?"selected":""} disabled={timerExpired}><span>{String.fromCharCode(65+index)}</span>{option}</button>)}</div>{timerExpired&&<div className="arena-timer-message" role="status">Time is up for this question. It will count as unanswered.</div>}<div className="arena-question-footer"><span>{answers[questionIndex]?"Answer selected":"Choose one answer"}</span><div><button type="button" onClick={() => moveQuestion(questionIndex-1)} disabled={questionIndex===0}>← Previous</button><button type="button" onClick={() => moveQuestion(questionIndex+1)} disabled={questionIndex===questions.length-1}>Next →</button></div></div></div>{warning&&<div className="arena-submit-warning" role="alert">{warning}</div>}<div className="arena-submit-row"><div className="arena-question-dots" aria-label="Question navigation">{questions.map((_,index)=><button key={index} type="button" className={`${index===questionIndex?"current":""} ${answers[index]?"answered":""}`} aria-label={`Go to question ${index+1}${answers[index]?", answered":""}`} aria-current={index===questionIndex?"step":undefined} onClick={() => moveQuestion(index)}>{index+1}</button>)}</div><button type="button" className="arena-submit-button" onClick={() => submitQuiz(Boolean(warning&&unanswered))}>{warning&&unanswered?"Submit with unanswered":"Submit quiz"}<span>→</span></button></div></> : <div className="arena-results"><span className="arena-result-star">✦</span><div className="arena-eyebrow">ROUND COMPLETE</div><h2>{results.percentage===100?"A perfect round!":"Challenge complete!"}</h2><p className="arena-performance">{results.percentage>=80?"Excellent work. You showed strong skills in this area.":results.percentage>=50?"Good progress. Review the explanations and keep practicing.":"Every round is a chance to learn. Review the explanations and try again."}</p><div className="arena-result-score"><strong>{results.score}</strong><span>POINTS</span><div className="arena-result-ring">{results.percentage}<small>%</small></div></div><div className="arena-result-summary"><span><b>{results.correct}</b> correct</span><span><b>{results.incorrect}</b> incorrect</span><span><b>{results.answered}</b> answered</span><span><b>{unanswered}</b> unanswered</span></div>{latestAchievements.length>0&&<div className="arena-earned-notice">✦ Achievement{latestAchievements.length>1?"s":""} earned: {achievementCatalog.filter((item)=>latestAchievements.includes(item.id)).map((item)=>item.title).join(", ")}</div>}<div className="arena-answer-review"><h3>Answer review</h3>{questions.map((item,index)=>{const selected=answers[index];const correct=selected===item.answer;return <article key={`${index}-${item.prompt}`} className={`arena-review-item ${!selected?"skipped":correct?"right":"wrong"}`}><div><span>QUESTION {index+1} · {item.area}</span><strong>{item.prompt}</strong></div><small>{selected?`Your answer: ${selected}`:"Not answered"} · Correct answer: {item.answer}</small><p>{item.explanation}</p></article>;})}</div><div className="arena-result-actions"><button type="button" className="arena-submit-button" onClick={retryQuiz}>Retry quiz <span>↻</span></button><button type="button" className="arena-secondary-button" onClick={returnToArena}>Back to Quiz Arena</button></div></div>}
      </section>}
      {submitted && <div className="arena-results"><div className="arena-result-summary"><span>Grade <b>{grade.grade}</b></span><span>{grade.remarks}</span><span>{results.correct}/{results.total} correct</span><span>{results.incorrect} incorrect</span></div>{saving && <p className="arena-earned-notice">Saving your verified result…</p>}{saveError && <p className="arena-submit-warning" role="alert">{saveError} This result is not stored in your account history.</p>}{savedResult && <p className="arena-earned-notice"><Link href={`/results/${savedResult.id}`}>Open your saved result →</Link></p>}</div>}
    </div>
    <footer className="site-footer arena-footer"><div className="footer-inner"><Brand/><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/spelling">Spelling</Link> · <Link href="/grammar">Grammar</Link> · <Link href="/vocabulary">Vocabulary</Link> · <Link href="/punctuation">Punctuation</Link> · <Link href="/reading">Reading</Link></div></div></footer>
  </main>;
}
