import DashboardClient from "./dashboard-client";
import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { Suspense } from "react";

export const metadata = {
  title: "Student Dashboard | English Brain Challenge",
  description: "Review your English learning progress saved on this device.",
};

export default function DashboardPage() {
  return <Suspense fallback={<div className="auth-loading" role="status">Checking your student session…</div>}><ProtectedDashboard /></Suspense>;
}

async function ProtectedDashboard() {
  if (!isSupabaseConfigured()) redirect("/login?setup=missing");
  const supabase = await createClient();
  const { data:claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) redirect("/login?next=%2Fdashboard");

  const { data:userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) redirect("/login?next=%2Fdashboard");
  const { data: profile } = await supabase.from("students").select("full_name,email,profile_information").eq("student_id",userData.user.id).maybeSingle();
  const studentName = profile?.full_name || userData.user.user_metadata?.full_name || userData.user.email || "Student";
  const { data: results } = await supabase.from("quiz_results").select("id,quiz_title,subject,difficulty,total_questions,correct_answers,wrong_answers,total_marks,marks_awarded,percentage,grade,remarks,completed_at,answers").eq("student_id", userData.user.id).order("completed_at", { ascending:false }).limit(100);
  return <DashboardClient studentName={studentName} studentEmail={profile?.email || userData.user.email || ""} studentProfile={profile?.profile_information || {}} gradedResults={results || []} />;
}
