"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";
import { forgetOfflineOwner, listQueuedActivities, offlineUpdateEvent, rememberOfflineOwner, removeQueuedActivity } from "./offline-store";
import { syncOfflineActivityAction } from "./actions";
import { recordFlashcardReviewAction } from "../flashcards/actions";
import { useNetworkStatus } from "./use-network-status";

export default function OfflineSupport() {
  const online=useNetworkStatus();
  const [pending,setPending]=useState(0);
  const [installPrompt,setInstallPrompt]=useState(null);
  const [message,setMessage]=useState("");
  const syncing=useRef(false);

  useEffect(()=>{
    let alive=true;
    const supabase=createClient();
    const refreshQueue=async()=>{
      try{const queue=await listQueuedActivities();if(alive)setPending(queue.length);}catch{/* IndexedDB may be blocked in a private browsing mode. */}
    };
    const updateNetwork=()=>{if(navigator.onLine)void syncPending();};
    async function syncPending(){
      if(!navigator.onLine||syncing.current)return;
      syncing.current=true;
      try{
        let userId=null;
        if(supabase){const {data,error}=await supabase.auth.getUser();if(!error)userId=data?.user?.id||null;}
        if(userId)await rememberOfflineOwner(userId);else await forgetOfflineOwner();
        const queue=await listQueuedActivities();
        if(userId){
          let syncedCount=0;
          for(const event of queue){
            if(event.ownerId!==userId)continue;
            try{const result=event.kind==="flashcard_review"?await recordFlashcardReviewAction(event):await syncOfflineActivityAction(event);if(result?.synced){await removeQueuedActivity(event.eventId);syncedCount++;}}
            catch{/* Keep the queue and try again when a connection is available. */}
          }
          if(alive&&syncedCount)setMessage(`${syncedCount} offline learning activit${syncedCount===1?"y was":"ies were"} synced to your account.`);
          if(alive&&queue.some((event)=>event.ownerId&&event.ownerId!==userId))setMessage("Some offline activity belongs to another account and was not assigned to this one.");
        }
        const remaining=await listQueuedActivities();
        if(alive){
          setPending(remaining.length);
          if(remaining.length&&!userId&&remaining.some((event)=>event.ownerId))setMessage("Sign in to the same student account used for offline practice to sync its activity.");
          else if(remaining.length&&!userId)setMessage("Activity created while signed out stays on this device and will not be assigned to an account.");
        }
      }catch{if(alive)setMessage("Offline activity is still saved on this device and will retry later.");}
      finally{syncing.current=false;}
    }
    const onInstall=(event)=>{event.preventDefault();setInstallPrompt(event);};
    const onInstalled=()=>{setInstallPrompt(null);setMessage("English Brain Challenge was added to your device.");};
    window.addEventListener("online",updateNetwork);
    window.addEventListener("offline",updateNetwork);
    window.addEventListener("beforeinstallprompt",onInstall);
    window.addEventListener("appinstalled",onInstalled);
    window.addEventListener(offlineUpdateEvent,refreshQueue);
    let authSubscription;
    if(supabase){
      const {data}=supabase.auth.onAuthStateChange((event,session)=>{
        if(session?.user?.id)void rememberOfflineOwner(session.user.id).catch(()=>{});
        else if(event==="SIGNED_OUT")void forgetOfflineOwner().catch(()=>{});
        if(navigator.onLine)void syncPending();
      });
      authSubscription=data.subscription;
    }
    void refreshQueue();
    if(navigator.onLine)void syncPending();
    if(process.env.NODE_ENV==="production"&&"serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
      navigator.serviceWorker.register("/sw.js",{scope:"/"}).then(()=>{if(alive)setMessage("Offline support is available. Save content from the Offline Library while connected.");}).catch(()=>{if(alive)setMessage("Offline install support could not start in this browser.");});
    }
    return()=>{
      alive=false;
      window.removeEventListener("online",updateNetwork);
      window.removeEventListener("offline",updateNetwork);
      window.removeEventListener("beforeinstallprompt",onInstall);
      window.removeEventListener("appinstalled",onInstalled);
      window.removeEventListener(offlineUpdateEvent,refreshQueue);
      authSubscription?.unsubscribe();
    };
  },[]);

  async function installApp(){
    if(!installPrompt)return;
    await installPrompt.prompt();
    const choice=await installPrompt.userChoice;
    if(choice?.outcome==="accepted")setMessage("The app is being installed.");
    setInstallPrompt(null);
  }

  return <aside className="offline-support" aria-label="Offline learning and installation">
    <div className="offline-support-status"><span className={`offline-status-dot ${online===false?"is-offline":"is-online"}`} aria-hidden="true"/><span>{online===false?"You’re offline":online===true?"You’re online":"Checking connection"}</span>{pending>0&&<b>{pending} waiting to sync</b>}</div>
    <div className="offline-support-actions"><Link href="/offline">Offline library</Link>{installPrompt&&<button type="button" onClick={installApp}>Install app</button>}</div>
    {message&&<span className="offline-support-message" role="status" aria-live="polite">{message}</span>}
  </aside>;
}
