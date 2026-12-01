import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../lib/supabase/server";
import { isSupabaseConfigured } from "../../lib/supabase/config";
import { getExaminationPassMark } from "../../exams/actions";
import AdminExamResults from "./results-client";

export const metadata = { title: "Examination Performance | English Brain Challenge" };

export default function AdminExamsPage() {
  return <Suspense fallback={<div className="auth-loading">Loading examination results…</div>}><AdminExamsContent /></Suspense>;
}

async function AdminExamsContent() {
  await connection();
  if (!isSupabaseConfigured()) redirect("/login?setup=missing");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fexams");
  if (!["admin", "teacher"].includes(user.app_metadata?.role)) redirect("/dashboard");
  const [{ data: attempts }, { data: students }, passSettings] = await Promise.all([
    supabase.from("examination_attempts").select("id,student_id,student_name,paper_number,paper_title,mode,status,score,percentage,grade,remarks,correct_count,wrong_count,unanswered_count,pending_marks,topic_results,submitted_at").neq("status", "in_progress").order("submitted_at", { ascending: false }).limit(2000),
    supabase.from("students").select("student_id,full_name"),
    getExaminationPassMark(),
  ]);
  const names = new Map((students || []).map(item => [item.student_id, item.full_name]));
  return <main className="student-dashboard admin-dashboard"><div className="dashboard-shell"><header className="admin-top"><Link href="/admin">← Quiz results</Link><span>EXAM PERFORMANCE</span><Link href="/exams/review">Review written answers</Link><Link href="/downloads">Downloads</Link></header><AdminExamResults results={(attempts || []).map(item => ({ ...item, student_name: names.get(item.student_id) || item.student_name || item.student_id }))} initialPassMark={passSettings.passMark} /></div></main>;
}
