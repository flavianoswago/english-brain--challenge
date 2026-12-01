import { saveLearningActivity } from "./progress-actions";

const STORAGE_KEY = "english-brain-challenge-progress-v1";
const CHANGE_EVENT = "english-brain-challenge-progress-change";

export const emptyProgress = {version:1,quizAttempts:[],activities:[]};

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}

export function readProgress(storage) {
  const target = resolveStorage(storage);
  if (!target) return {...emptyProgress,quizAttempts:[],activities:[]};
  try {
    const value = JSON.parse(target.getItem(STORAGE_KEY) || "null");
    if (!value || value.version !== 1) return {...emptyProgress,quizAttempts:[],activities:[]};
    return {
      version:1,
      quizAttempts:Array.isArray(value.quizAttempts) ? value.quizAttempts : [],
      activities:Array.isArray(value.activities) ? value.activities : [],
    };
  } catch {
    return {...emptyProgress,quizAttempts:[],activities:[]};
  }
}

function writeProgress(progress, storage) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.setItem(STORAGE_KEY,JSON.stringify(progress));
    if (!storage && typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
}

function safeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
}

export function recordQuizAttempt(details, storage) {
  const current = readProgress(storage);
  const total = safeNumber(details.total);
  const correct = Math.min(safeNumber(details.correct),total);
  const attempt = {
    id:makeId(),
    categoryId:String(details.categoryId || "mixed"),
    title:String(details.title || "English quiz"),
    difficulty:String(details.difficulty || "Beginner"),
    total,
    correct,
    incorrect:Math.max(total-correct,safeNumber(details.incorrect)),
    answered:Math.min(safeNumber(details.answered ?? total),total),
    points:correct*10,
    percentage:total ? Math.round(correct/total*100) : 0,
    completedAt:new Date().toISOString(),
  };
  writeProgress({...current,quizAttempts:[...current.quizAttempts,attempt]},storage);
  return attempt;
}

export function recordActivityCompletion(details, storage) {
  const current = readProgress(storage);
  const total = safeNumber(details.total);
  const correct = Math.min(safeNumber(details.correct),total);
  const activity = {
    id:makeId(),
    moduleId:String(details.moduleId || "learning"),
    kind:String(details.kind || "practice"),
    title:String(details.title || "Practice activity"),
    difficulty:String(details.difficulty || "Beginner"),
    total,
    correct,
    incorrect:Math.max(total-correct,safeNumber(details.incorrect)),
    points:safeNumber(details.points ?? correct*10),
    percentage:total ? Math.round(correct/total*100) : 0,
    passageId:details.passageId ? String(details.passageId) : null,
    completedAt:new Date().toISOString(),
  };
  if (activity.passageId) {
    const existing = current.activities.find((item) => item.passageId === activity.passageId);
    if (existing) return existing;
  }
  writeProgress({...current,activities:[...current.activities,activity]},storage);
  if (!storage) saveLearningActivity(activity).catch(() => {});
  return activity;
}

export function deriveAchievements(quizAttempts, activities = []) {
  const attempts = Array.isArray(quizAttempts) ? quizAttempts : [];
  const quizActivities = Array.isArray(activities) ? activities.filter((item) => item.kind === "quiz") : [];
  const allAttempts = [...attempts,...quizActivities.map((item) => ({categoryId:item.moduleId,percentage:item.percentage}))];
  const earned = [];
  if (allAttempts.length) earned.push("first");
  if (allAttempts.some((attempt) => attempt.percentage === 100)) earned.push("perfect");
  for (const categoryId of ["spelling","grammar","vocabulary","reading"]) {
    if (allAttempts.some((attempt) => attempt.categoryId === categoryId && attempt.percentage >= 80)) earned.push(categoryId);
  }
  return earned;
}

export function summarizeProgress(progress) {
  const quizzes = Array.isArray(progress?.quizAttempts) ? progress.quizAttempts : [];
  const activities = Array.isArray(progress?.activities) ? progress.activities : [];
  const quizActivities = activities.filter((item) => item.kind === "quiz");
  const allQuizzes = [...quizzes,...quizActivities];
  const quizQuestions = allQuizzes.reduce((total,item) => total + safeNumber(item.total),0);
  const quizCorrect = allQuizzes.reduce((total,item) => total + safeNumber(item.correct),0);
  const points = [...quizzes,...activities].reduce((total,item) => total + safeNumber(item.points),0);
  return {
    points,
    quizzesCompleted:allQuizzes.length,
    quizAccuracy:quizQuestions ? Math.round(quizCorrect/quizQuestions*100) : null,
    activitiesCompleted:activities.length,
    quizCorrect,
    quizIncorrect:Math.max(0,quizQuestions-quizCorrect),
  };
}

export const progressStorageKey = STORAGE_KEY;
export const progressChangeEvent = CHANGE_EVENT;
