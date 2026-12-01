import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../lib/supabase/server";
import { isSupabaseConfigured } from "../lib/supabase/config";
import AdminResults from "./results-client";

export const metadata = { title:"Administrator Results | English Brain Challenge" };

export default function AdminPage(){return <Suspense fallback={<div className="auth-loading">Loading administrator results…</div>}><AdminPageContent/></Suspense>}

async function AdminPageContent() {
  await connection();
  if (!isSupabaseConfigured()) redirect("/login?setup=missing");
  const supabase = await createClient();
  const { data:{ user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (user.app_metadata?.role !== "admin") redirect("/dashboard");
  const [{ data:results }, { data:scale }] = await Promise.all([
    supabase.from("quiz_results").select("id,student_id,student_name,quiz_title,subject,difficulty,total_questions,correct_answers,wrong_answers,total_marks,marks_awarded,percentage,grade,remarks,completed_at").order("completed_at", { ascending:false }).limit(2000),
    supabase.from("grading_scale").select("minimum_percentage,grade,remarks").order("minimum_percentage", { ascending:false }),
  ]);
  return <><div className="dashboard-shell admin-exam-link"><Link href="/admin/exams">View examination performance and export reports →</Link><Link href="/exams/review">Review written responses →</Link></div><AdminResults results={results || []} initialScale={scale?.length ? scale.map((row)=>({min:row.minimum_percentage,grade:row.grade,remarks:row.remarks})) : undefined} /></>;
}
