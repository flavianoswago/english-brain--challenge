"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { calculateGrade, defaultGradingScale } from "../lib/grading";
import { quizCategories, quizDifficulties, getQuizQuestions } from "./quiz-bank";

export async function submitGradedQuiz({ categoryId, difficulty, answers, startedAt }) {
  if (!quizCategories.some((item) => item.id === categoryId) || !quizDifficulties.includes(difficulty)) return { error: "This quiz could not be verified." };

  const questions = getQuizQuestions(categoryId, difficulty);
  if (!questions.length || !answers || typeof answers !== "object" || Array.isArray(answers)) return { error: "This quiz submission is invalid." };
  for (const [index, selected] of Object.entries(answers)) {
    if (!/^\d+$/.test(index) || Number(index) >= questions.length || typeof selected !== "string" || !questions[Number(index)].options.includes(selected)) {
      return { error: "An answer could not be verified. Please restart the quiz." };
    }
  }

  let user = null;
  let supabase = null;
  if (isSupabaseConfigured()) {
    try {
      supabase = await createClient();
      const { data, error } = await supabase.auth.getUser();
      if (!error) user = data.user;
    } catch { /* The verified client-side result can still be shown if DB access is unavailable. */ }
  }
  let scale = defaultGradingScale;
  if (supabase) {
    const { data: scaleRows } = await supabase.from("grading_scale").select("minimum_percentage,grade,remarks").order("minimum_percentage", { ascending: false });
    if (scaleRows?.length === 5) scale = scaleRows.map((item) => ({ min: item.minimum_percentage, grade: item.grade, remarks: item.remarks }));
  }
  const result = calculateGrade(questions, answers, scale);
  if (!isSupabaseConfigured()) return { result, error: "Results need a configured Supabase database to be saved." };
  if (!user) return { result, error: "Please log in to save your verified result." };
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { result, error: "Secure result storage is not configured. Please contact your administrator." };
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL, serviceKey, { auth:{ autoRefreshToken:false, persistSession:false } });
  const { data, error } = await admin.rpc("save_graded_quiz_attempt", {
    p_student_id: user.id,
    p_student_name: user.user_metadata?.full_name || user.email || "Student",
    p_subject: categoryId,
    p_difficulty: difficulty,
    p_started_at:startedAt || null,
    p_payload: result,
  });
  if (error) return { result, error: "Your result could not be saved. Please run the database setup script and try again." };
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  return { id: data.result_id, result };
}

export async function updateGradingScale(rows) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "admin") return { error: "Administrator access is required." };
  if (!Array.isArray(rows) || rows.length !== 5 || rows.some((item) => !Number.isInteger(item.min) || item.min < 0 || item.min > 100 || typeof item.grade !== "string" || typeof item.remarks !== "string" || !item.remarks.trim())) return { error: "Enter five valid grade boundaries and remarks." };
  if (new Set(rows.map((item) => item.min)).size !== 5 || !rows.some((item) => item.min === 0) || [...rows].sort((a,b)=>a.min-b.min).some((item,index,array)=>index > 0 && item.min - array[index-1].min < 1)) return { error: "Grade boundaries must be unique and include 0%." };
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { error: "Secure database access is not configured." };
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL, serviceKey, { auth:{ autoRefreshToken:false, persistSession:false } });
  const { error } = await admin.from("grading_scale").upsert(rows.map((item) => ({ minimum_percentage:item.min, grade:item.grade.trim().slice(0,8), remarks:item.remarks.trim().slice(0,100) })), { onConflict:"minimum_percentage" });
  if (error) return { error: "The grading scale could not be saved." };
  revalidatePath("/admin");
  return { success: "Grading scale saved." };
}
