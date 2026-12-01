import { writeFile } from "node:fs/promises";
import { demoLeaderboard, quizCategories, quizDifficulties, quizQuestionBank, timerModes } from "../app/quizzes/quiz-bank.js";

const publicQuestionBank = Object.fromEntries(
  Object.entries(quizQuestionBank).map(([subject, levels]) => [
    subject,
    Object.fromEntries(Object.entries(levels).map(([level, questions]) => [
      level,
      questions.map(({ prompt, options, area }) => ({ prompt, options, area })),
    ])),
  ]),
);

const content = [
  `export const quizDifficulties = ${JSON.stringify(quizDifficulties)};`,
  `export const timerModes = ${JSON.stringify(timerModes)};`,
  `export const quizCategories = ${JSON.stringify(quizCategories)};`,
  `const publicQuestionBank = ${JSON.stringify(publicQuestionBank)};`,
  `export const demoLeaderboard = ${JSON.stringify(demoLeaderboard)};`,
  `export function getQuizQuestions(categoryId, difficulty) { if (categoryId !== "mixed") return publicQuestionBank[categoryId]?.[difficulty] || []; return ["spelling","grammar","vocabulary","punctuation","reading"].map((id) => publicQuestionBank[id][difficulty][0]); }`,
  `export function calculateQuizResults(questions, answers) { const total = questions.length; const answered = Object.values(answers || {}).filter((value) => value !== undefined && value !== "").length; return { correct:0, incorrect:total, total, score:0, percentage:0, answered }; }`,
  `export function getEarnedAchievementIds(categoryId, percentage, isFirstQuiz) { const earned=[]; if(isFirstQuiz) earned.push("first"); if(percentage===100) earned.push("perfect"); if(percentage>=80 && ["spelling","grammar","vocabulary","reading"].includes(categoryId)) earned.push(categoryId); return earned; }`,
].join("\n") + "\n";

await writeFile(new URL("../app/quizzes/quiz-data.js", import.meta.url), content);

const sqlQuote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const subjects = ["spelling", "grammar", "vocabulary", "punctuation", "reading"];
const seedRows = [];
for (const subject of subjects) {
  for (const difficulty of quizDifficulties) {
    const quizCode = `${subject}_${difficulty}`;
    for (const question of quizQuestionBank[subject][difficulty]) {
      seedRows.push({ quizCode, question });
    }
  }
}
for (const difficulty of quizDifficulties) {
  const quizCode = `mixed_${difficulty}`;
  for (const subject of subjects) seedRows.push({ quizCode, question:quizQuestionBank[subject][difficulty][0] });
}
const seedSql = [
  "-- Generated from the existing, server-side Quiz Arena question bank.",
  "-- Run after database-integration.sql. Correct answers are protected by questions-table RLS.",
  ...seedRows.map(({ quizCode, question }) => `insert into public.questions(quiz_id,question_text,question_type,answer_options,correct_answer,marks,explanation) select quiz_id,${sqlQuote(question.prompt)},'multiple_choice',${sqlQuote(JSON.stringify(question.options))}::jsonb,${sqlQuote(question.answer)},1,${sqlQuote(question.explanation)} from public.quizzes where quiz_code=${sqlQuote(quizCode)} on conflict(quiz_id,question_text) do update set answer_options=excluded.answer_options,correct_answer=excluded.correct_answer,marks=excluded.marks,explanation=excluded.explanation;`),
].join("\n") + "\n";
await writeFile(new URL("../supabase/quiz-content-seed.sql", import.meta.url), seedSql);
