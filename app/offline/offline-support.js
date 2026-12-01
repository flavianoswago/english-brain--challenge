"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import { forgetOfflineOwner, listQueuedActivities, offlineUpdateEvent, rememberOfflineOwner, removeQueuedActivity } from "./offline-store";
import { syncOfflineActivityAction } from "./actions";
import { recordFlashcardReviewAction } from "../flashcards/actions";
import { useNetworkStatus } from "./use-network-status";
const installRequestEvent = "ebc-request-pwa-install";
const updateRequestEvent = "ebc-request-pwa-update";
const pwaStateEvent = "ebc-pwa-state";

function isStandalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export default function OfflineSupport() {
  return <Suspense fallback={null}><OfflineSupportContent /></Suspense>;
}

function OfflineSupportContent() {
  const pathname = usePathname();
  const online = useNetworkStatus();
  const [pending, setPending] = useState(0);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [updateRegistration, setUpdateRegistration] = useState(null);
  const [updateReady, setUpdateReady] = useState(false);
  const [message, setMessage] = useState("");
  const syncing = useRef(false);
  const activateRequested = useRef(false);
  const installPromptRef = useRef(null);
  const updateAppRef = useRef(null);

  useEffect(() => {
    let alive = true;
    const supabase = createClient();
    const refreshQueue = async () => {
      try { const queue = await listQueuedActivities(); if (alive) setPending(queue.length); }
      catch { /* IndexedDB may be blocked in a private browsing mode. */ }
    };

    async function syncPending() {
      if (!navigator.onLine || syncing.current) return;
      syncing.current = true;
      try {
        let userId = null;
        if (supabase) { const { data, error } = await supabase.auth.getUser(); if (!error) userId = data?.user?.id || null; }
        if (userId) await rememberOfflineOwner(userId); else await forgetOfflineOwner();
        const queue = await listQueuedActivities();
        if (userId) {
          let syncedCount = 0;
          for (const event of queue) {
            if (event.ownerId !== userId) continue;
            try {
              const result = event.kind === "flashcard_review" ? await recordFlashcardReviewAction(event) : await syncOfflineActivityAction(event);
              if (result?.synced) { await removeQueuedActivity(event.eventId); syncedCount++; }
            } catch { /* Keep the queue and try again when a connection is available. */ }
          }
          if (alive && syncedCount) setMessage(`${syncedCount} offline learning activit${syncedCount === 1 ? "y was" : "ies were"} synced to your account.`);
          if (alive && queue.some(event => event.ownerId && event.ownerId !== userId)) setMessage("Some offline activity belongs to another account and was not assigned to this one.");
        }
        const remaining = await listQueuedActivities();
        if (alive) {
          setPending(remaining.length);
          if (remaining.length && !userId && remaining.some(event => event.ownerId)) setMessage("Sign in to the same student account used for offline practice to sync its activity.");
          else if (remaining.length && !userId) setMessage("Activity created while signed out stays on this device and will not be assigned to an account.");
        }
      } catch { if (alive) setMessage("Offline activity is still saved on this device and will retry later."); }
      finally { syncing.current = false; }
    }

    const updateNetwork = () => { if (navigator.onLine) void syncPending(); };
    const onInstall = (event) => { event.preventDefault(); installPromptRef.current = event; setInstallPrompt(event); };
    const onInstalled = () => { installPromptRef.current = null; setInstallPrompt(null); setInstalled(true); setMessage("English Brain Challenge was added to your device."); };
    const onInstallRequest = async () => {
      const prompt = installPromptRef.current;
      if (!prompt) { setMessage("Use your browser’s Share or menu option to choose Add to Home Screen. See the steps in the Offline Library."); return; }
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice?.outcome === "accepted") setMessage("The app is being installed.");
      installPromptRef.current = null;
      setInstallPrompt(null);
    };
    const onUpdateRequest = () => updateAppRef.current?.();
    const onWorkerMessage = (event) => {
      if (event.data?.type === "APP_UPDATE_DEFERRED") {
        activateRequested.current = false;
        setMessage("Finish the timed examination in every open tab before applying this update.");
      }
    };
    const onControllerChange = () => {
      if (activateRequested.current) window.location.reload();
    };

    const installTimer = window.setTimeout(() => setInstalled(isStandalone()), 0);
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    window.addEventListener("beforeinstallprompt", onInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener(installRequestEvent, onInstallRequest);
    window.addEventListener(updateRequestEvent, onUpdateRequest);
    window.addEventListener(offlineUpdateEvent, refreshQueue);
    navigator.serviceWorker?.addEventListener("message", onWorkerMessage);
    navigator.serviceWorker?.addEventListener("controllerchange", onControllerChange);

    let authSubscription;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user?.id) void rememberOfflineOwner(session.user.id).catch(() => {});
        else if (event === "SIGNED_OUT") void forgetOfflineOwner().catch(() => {});
        if (navigator.onLine) void syncPending();
      });
      authSubscription = data.subscription;
    }
    void refreshQueue();
    if (navigator.onLine) void syncPending();

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((registration) => {
        if (!alive) return;
        setUpdateRegistration(registration);
        const checkWaiting = () => setUpdateReady(Boolean(registration.waiting));
        checkWaiting();
        if (registration.waiting) window.dispatchEvent(new Event(pwaStateEvent));
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) { setUpdateReady(true); window.dispatchEvent(new Event(pwaStateEvent)); }
          });
        });
        void registration.update().catch(() => {});
        if (registration.waiting) setMessage("A new app version is ready when you are.");
      }).catch(() => { if (alive) setMessage("Offline install support could not start in this browser."); });
    }

    return () => {
      alive = false;
      window.clearTimeout(installTimer);
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
      window.removeEventListener("beforeinstallprompt", onInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener(installRequestEvent, onInstallRequest);
      window.removeEventListener(updateRequestEvent, onUpdateRequest);
      window.removeEventListener(offlineUpdateEvent, refreshQueue);
      navigator.serviceWorker?.removeEventListener("message", onWorkerMessage);
      navigator.serviceWorker?.removeEventListener("controllerchange", onControllerChange);
      authSubscription?.unsubscribe();
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === "accepted") setMessage("The app is being installed.");
    setInstallPrompt(null);
  }

  function updateApp() {
    if (!updateRegistration?.waiting || !updateReady) return;
    if (/^\/exams\/\d+\/?$/.test(window.location.pathname)) {
      setMessage("Finish your timed examination before updating the app.");
      return;
    }
    if (!window.confirm("Update English Brain Challenge now? The page will reload. Finish or save your current activity first.")) return;
    activateRequested.current = true;
    updateRegistration.waiting.postMessage({ type: "ACTIVATE_APP_UPDATE" });
  }

  useEffect(() => { updateAppRef.current = updateApp; });

  const inExam = /^\/exams\/\d+\/?$/.test(pathname || "");

  return <aside className="offline-support" aria-label="Offline learning and installation">
    <div className="offline-support-status"><span className={`offline-status-dot ${online === false ? "is-offline" : "is-online"}`} aria-hidden="true"/><span>{online === false ? "You’re offline" : online === true ? "You’re online" : "Checking connection"}</span>{pending > 0 && <b>{pending} waiting to sync</b>}</div>
    {online === false && <span className="offline-support-message" role="status">Login, account sync, timed examinations, and other online account actions need an internet connection.</span>}
    <div className="offline-support-actions"><Link href="/offline">Offline library</Link>{!installed && (installPrompt ? <button type="button" onClick={installApp}>Install app</button> : <Link href="/offline#app-installation">Install app</Link>)}{updateReady && <button type="button" onClick={updateApp} disabled={inExam}>Update now</button>}</div>
    {updateReady && inExam && <span className="offline-support-message" role="status">Update available. Finish this timed examination before updating.</span>}
    {message && <span className="offline-support-message" role="status" aria-live="polite">{message}</span>}
  </aside>;
}
