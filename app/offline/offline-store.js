const DATABASE = "english-brain-challenge-offline-v1";
const DATABASE_VERSION = 1;
const UPDATED_EVENT = "ebc-offline-library-updated";

function openDatabase() {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("Offline storage is not available in this browser."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("content")) db.createObjectStore("content", { keyPath: "id" });
      if (!db.objectStoreNames.contains("queue")) db.createObjectStore("queue", { keyPath: "eventId" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open offline storage."));
  });
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Offline storage request failed."));
  });
}

async function withStore(storeName, mode, callback) {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const transactionResult = new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Offline storage transaction failed."));
      transaction.onabort = () => reject(transaction.error || new Error("Offline storage transaction was cancelled."));
    });
    const result = await callback(store);
    await transactionResult;
    return result;
  } finally { db.close(); }
}

export function announceOfflineUpdate() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(UPDATED_EVENT));
}

export const offlineUpdateEvent = UPDATED_EVENT;

export async function listOfflineContent() {
  return withStore("content", "readonly", (store) => requestResult(store.getAll()));
}

export async function saveOfflineContent(item) {
  if (!item?.id || !item?.content || !["lesson", "reading", "flashcard", "practice"].includes(item.type)) {
    throw new Error("This item is not approved for offline use.");
  }
  const record = { ...item, contentVersion: 1, savedAt: new Date().toISOString() };
  await withStore("content", "readwrite", (store) => requestResult(store.put(record)));
  announceOfflineUpdate();
  return record;
}

export async function removeOfflineContent(id) {
  await withStore("content", "readwrite", (store) => requestResult(store.delete(id)));
  announceOfflineUpdate();
}

export async function enqueueOfflineActivity({ subject, kind, title, contentId, quizSummary = null }) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
  const eventId = `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
  let ownerId = null;
  try {
    const owner = await withStore("meta", "readonly", (store) => requestResult(store.get("owner")));
    ownerId = owner?.value || null;
  } catch { /* Offline practice remains local if the account hint cannot be read. */ }
  const entry = {
    eventId,
    ownerId,
    subject,
    kind: String(kind || "practice").slice(0, 24),
    title: String(title || "Offline practice").slice(0, 120),
    contentId: String(contentId || "").slice(0, 100),
    quizSummary: quizSummary && Number.isInteger(quizSummary.total) && Number.isInteger(quizSummary.correct) && Number.isInteger(quizSummary.answered)
      ? { total:quizSummary.total, correct:quizSummary.correct, answered:quizSummary.answered }
      : null,
    completedAt: new Date().toISOString(),
  };
  await withStore("queue", "readwrite", (store) => requestResult(store.add(entry)));
  announceOfflineUpdate();
  return entry;
}

export function listQueuedActivities() {
  return withStore("queue", "readonly", (store) => requestResult(store.getAll()));
}

export async function readFlashcardProgress() {
  const entry = await withStore("meta", "readonly", (store) => requestResult(store.get("flashcard-progress-v1")));
  return entry?.value || {};
}

export async function writeFlashcardProgress(value) {
  await withStore("meta", "readwrite", (store) => requestResult(store.put({ key:"flashcard-progress-v1", value })));
  announceOfflineUpdate();
}

export async function readFlashcardSessions() {
  const entry = await withStore("meta", "readonly", (store) => requestResult(store.get("flashcard-sessions-v1")));
  return entry?.value || {};
}

function createEventId() {
  if (typeof crypto?.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

export async function enqueueFlashcardReview({ cardId, category, response, sessionId, challengeDate = null, title = "Flashcard review", accountId = null }) {
  if (!cardId || !category || !["know","practice"].includes(response)) throw new Error("This flashcard review is incomplete.");
  let ownerId = null;
  try {
    const owner = await withStore("meta", "readonly", (store) => requestResult(store.get("owner")));
    ownerId = accountId || owner?.value || null;
  } catch { /* A review can remain local if the account hint is unavailable. */ }
  const entry = { eventId:createEventId(), ownerId, kind:"flashcard_review", cardId:String(cardId).slice(0,120), subject:"vocabulary", category:String(category).slice(0,32), response, sessionId:sessionId || createEventId(), challengeDate, title:String(title).slice(0,120), contentId:String(cardId).slice(0,120), completedAt:new Date().toISOString() };
  await withStore("queue", "readwrite", (store) => requestResult(store.add(entry)));
  const current = await readFlashcardProgress();
  const previous = current[entry.cardId] || { studied:0, mastered:0, revision:0 };
  const next = { ...previous, studied:previous.studied+1, mastered:previous.mastered+(response==="know"?1:0), revision:previous.revision+(response==="practice"?1:0), lastResponse:response, lastReviewedAt:entry.completedAt, category:entry.category, ...(challengeDate?{lastChallengeDate:challengeDate}:{}) };
  await writeFlashcardProgress({ ...current, [entry.cardId]:next });
  const sessions=await readFlashcardSessions();
  await withStore("meta","readwrite",(store)=>requestResult(store.put({key:"flashcard-sessions-v1",value:{...sessions,[entry.sessionId]:entry.completedAt}})));
  announceOfflineUpdate();
  return entry;
}

export async function removeQueuedActivity(eventId) {
  await withStore("queue", "readwrite", (store) => requestResult(store.delete(eventId)));
  announceOfflineUpdate();
}

export function rememberOfflineOwner(ownerId) {
  if (!ownerId) return Promise.resolve();
  return withStore("meta", "readwrite", (store) => requestResult(store.put({ key: "owner", value: ownerId })));
}

export function forgetOfflineOwner() {
  return withStore("meta", "readwrite", (store) => requestResult(store.delete("owner")));
}
