import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { downloadCategories, starterMaterials } from "./materials";
import { getDownloadManagerAccess, getDownloadMaterials } from "./actions";
import DownloadCentre from "./download-centre";

export const metadata={title:"Downloads Centre | English Brain Challenge",description:"Download printable English learning notes, worksheets and revision materials."};

export default function DownloadsPage(){return <Suspense fallback={<main className="downloads-shell">Loading learning materials…</main>}><DownloadsContent/></Suspense>}
async function DownloadsContent(){
  await connection();
  const [{materials,configured},manager]=await Promise.all([getDownloadMaterials(),getDownloadManagerAccess()]);
  return <main className="downloads-page"><header className="downloads-header"><Link href="/" className="downloads-brand">English Brain Challenge</Link><nav aria-label="Downloads navigation"><Link href="/dashboard">Student dashboard</Link><Link href="/lessons">Lessons</Link><Link href="/">Home</Link></nav></header><div className="downloads-shell"><section className="downloads-hero"><span>LEARN, SAVE, REVISIT</span><h1>Downloads Centre</h1><p>Keep useful English notes and practice materials close at hand. Choose a resource to save it to your device.</p><div>PDF, DOCX, PPTX and XLSX resources from authorized teachers appear here when published.</div></section><DownloadCentre categories={downloadCategories} starters={starterMaterials} uploaded={materials} canManage={manager.allowed} managerUserId={manager.userId} managerRole={manager.role} managerMessage={manager.message} databaseReady={configured}/></div></main>;
}
