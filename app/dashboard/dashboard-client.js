"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { logoutStudent } from "../auth/actions";
import ProfileForm from "./profile-form";
import RevisionSummary from "./revision-summary";
import { deriveAchievements, progressChangeEvent, readProgress, summarizeProgress } from "../lib/progress-store";
import FlashcardDashboardSummary from "../flashcards/dashboard-summary";
import ExamPerformanceSummary from "./exam-performance-summary";

const modules = [
  {id:"spelling",name:"Spelling Academy",href:"/spelling",icon:"✎",tone:"mint",description:"Practice spelling patterns and tricky words."},
  {id:"grammar",name:"Grammar Academy",href:"/grammar",icon:"Aa",tone:"lilac",description:"Build clear sentences with grammar lessons."},
  {id:"vocabulary",name:"Vocabulary Builder",href:"/vocabulary",icon:"✳",tone:"peach",description:"Grow your word collection and use it in context."},
  {id:"punctuation",name:"Punctuation Academy",href:"/punctuation",icon:"?!",tone:"blue",description:"Make meaning clear with punctuation practice."},
  {id:"reading",name:"Reading & Comprehension",href:"/reading",icon:"▤",tone:"sky",description:"Explore passages and check your understanding."},
  {id:"flashcards",name:"Flashcards Academy",href:"/flashcards",icon:"▤",tone:"mint",description:"Review your cards, track what you know, and revisit tricky concepts."},
  {id:"downloads",name:"Downloads Centre",href:"/downloads",icon:"⇩",tone:"blue",description:"Save printable English notes, worksheets, and revision resources."},
  {id:"exams",name:"Exam Papers & Past Papers Revision",href:"/exams",icon:"▤",tone:"lilac",description:"Prepare with five original mixed-skills practice examination papers."},
  {id:"exam-answers",name:"Exam Answers & Marking Guides",href:"/exam-answers",icon:"✓",tone:"mint",description:"Review answer explanations and writing criteria after your exam."},
];

const achievementList = [
  {id:"first",title:"First Quiz Completed",detail:"Complete a Quiz Arena challenge.",icon:"✦"},
  {id:"perfect",title:"Perfect Score",detail:"Earn 100% on a Quiz Arena challenge.",icon:"★"},
  {id:"spelling",title:"Spelling Champion",detail:"Score at least 80% in a spelling quiz.",icon:"✎"},
  {id:"grammar",title:"Grammar Expert",detail:"Score at least 80% in a grammar quiz.",icon:"Aa"},
  {id:"vocabulary",title:"Vocabulary Master",detail:"Score at least 80% in a vocabulary quiz.",icon:"✳"},
  {id:"reading",title:"Reading Star",detail:"Score at least 80% in a reading quiz.",icon:"▤"},
];

function Brand() {
  return <Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link>;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en", {month:"short",day:"numeric",year:"numeric"}).format(date);
}

function moduleProgress(module, progress) {
  const activities = progress.activities.filter((item) => item.moduleId === module.id);
  const attempts = progress.quizAttempts.filter((item) => item.categoryId === module.id);
  const academyQuizzes = activities.filter((item) => item.kind === "quiz");
  const sessions = [...activities,...attempts];
  const totalQuestions = sessions.reduce((sum,item) => sum + (Number(item.total)||0),0);
  const correct = sessions.reduce((sum,item) => sum + (Number(item.correct)||0),0);
  return {activities:activities.length,practice:activities.filter((item)=>item.kind!=="quiz"&&!item.passageId).length,quizzes:attempts.length+academyQuizzes.length,sessions:sessions.length,accuracy:totalQuestions ? Math.round(correct/totalQuestions*100) : null,passages:activities.filter((item)=>item.passageId).length};
}

export default function DashboardClient({ studentName = "Student", studentEmail = "", studentProfile = {}, gradedResults = [] }) {
  const [progress,setProgress] = useState({version:1,quizAttempts:[],activities:[]});

  useEffect(() => {
    const sync = () => setProgress(readProgress());
    sync();
    window.addEventListener("storage",sync);
    window.addEventListener(progressChangeEvent,sync);
    return () => {window.removeEventListener("storage",sync);window.removeEventListener(progressChangeEvent,sync);};
  },[]);

  const summary = useMemo(() => summarizeProgress(progress),[progress]);
  const earned = useMemo(() => deriveAchievements(progress.quizAttempts,progress.activities),[progress.quizAttempts,progress.activities]);
  const recent = useMemo(() => [
    ...progress.quizAttempts.map((item)=>({...item,kind:"Quiz",label:`${item.correct}/${item.total} correct`,score:`${item.points} pts`})),
    ...progress.activities.map((item)=>({...item,kind:item.passageId?"Reading":item.kind==="quiz"?"Quiz":"Practice",label:item.passageId?"Passage completed":`${item.correct}/${item.total} correct`,score:item.passageId?"Read":`${item.points} pts`})),
  ].sort((a,b)=>new Date(b.completedAt)-new Date(a.completedAt)).slice(0,6),[progress]);

  const isNew = !progress.quizAttempts.length && !progress.activities.length;
  const recommendations = modules.filter((module)=>moduleProgress(module,progress).sessions === 0).slice(0,3);

  return <main className="student-dashboard">
    <header className="site-header dashboard-header"><div className="nav-wrap"><Brand/><nav className="dashboard-nav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/lessons">Lessons</Link><Link href="/quizzes">Quiz Arena</Link><Link href="/flashcards">Flashcards</Link><Link href="/downloads">Downloads</Link><Link href="/exams">Exams</Link><Link href="/spelling">Spelling</Link><Link href="/grammar">Grammar</Link></nav><form action={logoutStudent}><button className="dashboard-logout" type="submit">Log out</button></form></div></header>
    <div className="dashboard-shell">
      <section className="dashboard-welcome"><div className="dashboard-welcome-copy"><div className="dashboard-eyebrow"><span/> YOUR PERSONAL LEARNING SPACE</div><h1>Welcome back, <em>{studentName.split(" ")[0]}.</em></h1><p>Small steps add up. Take a look at what you have practiced and choose what to explore next.</p><div className="dashboard-local-note"><span aria-hidden="true">◉</span> Progress saved on this device</div></div><div className="dashboard-profile"><div className="dashboard-avatar" aria-hidden="true">✦</div><div><small>STUDENT PROFILE</small><strong>{studentName}</strong><span>Signed in</span></div></div></section>

      <ProfileForm fullName={studentName} email={studentEmail} profile={studentProfile} />
      <RevisionSummary />

      <section className="dashboard-stats" aria-label="Learning statistics">
        <article><span className="dashboard-stat-icon">★</span><small>TOTAL POINTS</small><strong>{summary.points}</strong><span>earned from correct answers</span></article>
        <article><span className="dashboard-stat-icon">▣</span><small>QUIZZES COMPLETED</small><strong>{summary.quizzesCompleted}</strong><span>Quiz Arena results saved</span></article>
        <article><span className="dashboard-stat-icon">↗</span><small>QUIZ ACCURACY</small><strong>{summary.quizAccuracy === null ? "—" : `${summary.quizAccuracy}%`}</strong><span>{summary.quizAccuracy === null ? "Complete a quiz to begin" : `${summary.quizCorrect} correct answers`}</span></article>
        <article><span className="dashboard-stat-icon">✓</span><small>ACTIVITIES COMPLETED</small><strong>{summary.activitiesCompleted}</strong><span>lessons, practice rounds, passages</span></article>
      </section>

      <section className="dashboard-panel grading-results" aria-labelledby="graded-results-title"><div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">SERVER GRADED QUIZZES</div><h2 id="graded-results-title">Your results</h2></div><span>{gradedResults.length} saved</span></div>{gradedResults.length ? <><div className="grading-overview"><span>Average score <b>{Math.round(gradedResults.reduce((sum,item)=>sum+item.percentage,0)/gradedResults.length)}%</b></span><span>Highest <b>{Math.max(...gradedResults.map((item)=>item.percentage))}%</b></span><span>Lowest <b>{Math.min(...gradedResults.map((item)=>item.percentage))}%</b></span></div><div className="grading-result-list">{gradedResults.map((item)=><article key={item.id}><div><strong>{item.quiz_title}</strong><small>{item.subject} · {formatDate(item.completed_at)} · {item.correct_answers}/{item.total_questions} correct</small><div className="grading-bar"><span style={{width:`${item.percentage}%`}}/></div></div><b className="grade-chip">{item.grade}<small>{item.percentage}%</small></b></article>)}</div></> : <p className="dashboard-grading-empty">Finish a quiz while signed in to see its secure grade and subject progress here.</p>}</section>

      <FlashcardDashboardSummary />
      <ExamPerformanceSummary />

      {isNew && <section className="dashboard-empty" role="status"><div className="dashboard-empty-icon">✧</div><div><h2>Your learning journey starts here</h2><p>There is no activity saved on this device yet. Complete a quiz or practice activity and your results will appear here.</p></div><Link href="/quizzes">Try your first quiz <span>→</span></Link></section>}

      <section className="dashboard-section" aria-labelledby="dashboard-modules"><div className="dashboard-section-heading"><div><div className="dashboard-eyebrow">YOUR SKILL-BUILDING PATH</div><h2 id="dashboard-modules">Learning progress</h2><p>Choose a module to continue. Your progress reflects activity completed on this device.</p></div><Link href="/lessons">Browse lessons <span>↗</span></Link></div>
        <div className="dashboard-module-grid">{modules.map((module)=>{const stats=moduleProgress(module,progress);return <article className="dashboard-module-card" key={module.id}><div className={`dashboard-module-icon ${module.tone}`}>{module.icon}</div><div className="dashboard-module-top"><span>{module.id === "reading" ? "READING" : module.id.toUpperCase()}</span><strong>{stats.sessions} {stats.sessions===1?"session":"sessions"}</strong></div><h3>{module.name}</h3><p>{module.description}</p><div className="dashboard-module-metrics">{module.id === "reading" ? <span>{stats.passages} passages · {stats.quizzes} quizzes</span> : <span>{stats.practice} practice · {stats.quizzes} quizzes</span>}<span>{stats.accuracy === null ? "Not started" : `${stats.accuracy}% accuracy`}</span></div><div className="dashboard-progress-track" role="progressbar" aria-label={`${module.name} accuracy`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={stats.accuracy ?? 0}><span style={{width:`${stats.accuracy ?? 0}%`}}/></div><Link href={module.href}>Continue learning <span>→</span></Link></article>;})}</div>
      </section>

      <div className="dashboard-lower-grid">
        <section className="dashboard-panel" aria-labelledby="dashboard-recent"><div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">YOUR LATEST STEPS</div><h2 id="dashboard-recent">Recent activity</h2></div><Link href="/quizzes">Quiz Arena ↗</Link></div>{recent.length ? <ol className="dashboard-activity-list">{recent.map((item)=><li key={item.id}><span className="dashboard-activity-mark">{item.kind==="Quiz"?"?":item.passageId?"▤":"✓"}</span><div><strong>{item.title}</strong><small>{item.kind} · {item.difficulty || "Practice"} · {item.label}</small></div><div className="dashboard-activity-result"><b>{item.score}</b><small>{formatDate(item.completedAt)}</small></div></li>)}</ol> : <div className="dashboard-panel-empty"><strong>No recent activities yet</strong><span>Completed lessons and quizzes will appear here.</span></div>}</section>

        <section className="dashboard-panel dashboard-achievements" aria-labelledby="dashboard-achievements"><div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">EARNED THROUGH YOUR RESULTS</div><h2 id="dashboard-achievements">Achievements</h2></div><span>{earned.length}/{achievementList.length}</span></div><div className="dashboard-badge-list">{achievementList.map((item)=>{const unlocked=earned.includes(item.id);return <article className={unlocked?"unlocked":"locked"} key={item.id}><span>{item.icon}</span><div><strong>{item.title}</strong><small>{unlocked?"Earned":""} {item.detail}</small></div>{unlocked&&<b aria-label="Earned">✓</b>}</article>;})}</div></section>
      </div>

      <section className="dashboard-recommendations"><div><div className="dashboard-eyebrow">A GOOD NEXT STEP</div><h2>Continue learning</h2><p>{isNew ? "Pick a place to begin. You can switch modules whenever you like." : "Try something new, or build on a skill you have already practiced."}</p></div><div className="dashboard-recommendation-links">{(recommendations.length ? recommendations : modules.slice(0,3)).map((module)=><Link href={module.href} key={module.id}><span className={`dashboard-module-icon ${module.tone}`}>{module.icon}</span><span><strong>{module.name}</strong><small>{module.description}</small></span><b>→</b></Link>)}</div></section>

      <aside className="dashboard-privacy"><span>ⓘ</span><p><strong>About your progress</strong> Your learning activity is stored in this browser on this device. It is not connected to a student account or synced to a server. Clearing this browser’s site data will remove saved progress.</p></aside>
    </div>
    <footer className="site-footer dashboard-footer"><div className="footer-inner"><Brand/><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/">Home</Link><Link href="/quizzes">Quiz Arena</Link><Link href="/reading">Reading</Link></div></div></footer>
  </main>;
}
