"use server";

import { createClient } from "../lib/supabase/server";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { builtInFlashcards, flashcardCategories } from "./flashcard-data";

const validCategories = new Set(flashcardCategories.map((item)=>item.id));
const validLevels = new Set(["Beginner","Intermediate","Advanced"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getStudent() {
  if (!isSupabaseConfigured()) return { client:null, user:null };
  const client = await createClient();
  if (!client) return { client:null, user:null };
  const { data, error } = await client.auth.getUser();
  return error || !data.user ? { client, user:null } : { client, user:data.user };
}

export async function getFlashcardWorkspaceAction(_challengeDate = "") {
  const { client, user } = await getStudent();
  const role = user?.app_metadata?.role || "student";
  const workspace = { cards:builtInFlashcards, decks:[], progress:[], reviews:[], userId:user?.id || null, role, databaseReady:false, databaseMessage:"" };
  if (!client || !user) return workspace;

  const { data:deckRows, error:deckError } = await client.from("flashcard_decks").select("id,slug,title,category,difficulty,is_official,owner_id").order("title");
  if (deckError) {
    workspace.databaseMessage = "Online card management is unavailable until the flashcard database migration is applied.";
    return workspace;
  }
  const decks = deckRows || [];
  const deckIds = decks.map((deck)=>deck.id);
  let cardRows = [];
  if (deckIds.length) {
    const { data, error } = await client.from("flashcard_cards").select("id,card_key,deck_id,front,back,explanation,difficulty,position,is_active").in("deck_id",deckIds).eq("is_active",true).order("position");
    if (!error) cardRows = data || [];
  }
  const deckById = new Map(decks.map((deck)=>[deck.id,deck]));
  const managed = cardRows.map((item)=>{
    const deck = deckById.get(item.deck_id);
    return { id:item.card_key||item.id, cardKey:item.card_key||item.id, databaseId:item.id, category:deck?.category, deckTitle:deck?.title || "Flashcard deck", front:item.front, back:item.back, explanation:item.explanation, difficulty:item.difficulty, isOfficial:Boolean(deck?.is_official), ownerId:deck?.owner_id || null, deckId:item.deck_id };
  }).filter((item)=>item.category);
  const dedupe = new Set(managed.map((item)=>`${item.category}|${item.front.toLocaleLowerCase()}`));
  workspace.cards = [...managed, ...builtInFlashcards.filter((item)=>!dedupe.has(`${item.category}|${item.front.toLocaleLowerCase()}`))];
  workspace.decks = decks;
  workspace.databaseReady = true;

  const [{ data:progress }, { data:reviews }] = await Promise.all([
    client.from("flashcard_progress").select("card_key,category,studied_count,mastered_count,revision_count,last_response,last_reviewed_at"),
    client.from("flashcard_review_events").select("card_key,category,response,session_id,challenge_date,reviewed_at").order("reviewed_at",{ascending:false}).limit(2000),
  ]);
  workspace.progress = progress || [];
  workspace.reviews = reviews || [];
  return workspace;
}

export async function recordFlashcardReviewAction(event) {
  if (!event || !uuidPattern.test(event.eventId || "") || !uuidPattern.test(event.sessionId || "")) return { ok:false, reason:"invalid_event" };
  if (!validCategories.has(event.category) || !["know","practice"].includes(event.response) || typeof event.cardId !== "string" || event.cardId.length > 120) return { ok:false, reason:"invalid_review" };
  if (event.challengeDate && !/^\d{4}-\d{2}-\d{2}$/.test(event.challengeDate)) return { ok:false, reason:"invalid_challenge_date" };
  const reviewedAt = Date.parse(event.completedAt);
  if (!Number.isFinite(reviewedAt) || reviewedAt > Date.now() + 60_000) return { ok:false, reason:"invalid_review_time" };
  const { client, user } = await getStudent();
  if (!user) return { ok:false, localOnly:true, reason:"sign_in_to_sync" };
  if (event.ownerId && user.id !== event.ownerId) return { ok:false, reason:"same_account_required" };
  const { data, error } = await client.rpc("record_flashcard_review",{
    p_student_id:user.id,
    p_event_id:event.eventId,
    p_card_key:event.cardId,
    p_category:event.category,
    p_response:event.response,
    p_session_id:event.sessionId,
    p_challenge_date:event.challengeDate || null,
    p_reviewed_at:new Date(reviewedAt).toISOString(),
  });
  if (error) return { ok:false, reason:"sync_failed" };
  return { ok:true, synced:true, duplicate:data===false };
}

function cleanText(value, max) { return typeof value === "string" ? value.trim().slice(0,max) : ""; }

export async function createFlashcardDeckAction(input) {
  const title = cleanText(input?.title,100);
  const category = input?.category;
  const difficulty = input?.difficulty;
  if (title.length < 2 || !validCategories.has(category) || !validLevels.has(difficulty)) return { ok:false, message:"Add a title, category, and difficulty." };
  const { client, user } = await getStudent();
  if (!user) return { ok:false, message:"Sign in to create a deck." };
  const role = user.app_metadata?.role;
  const isOfficial = role === "admin" || role === "teacher";
  const slug = isOfficial ? `staff-${crypto.randomUUID()}` : `personal-${crypto.randomUUID()}`;
  const { data, error } = await client.from("flashcard_decks").insert({slug,title,category,difficulty,is_official:isOfficial,owner_id:isOfficial?null:user.id,created_by:user.id}).select("id,slug,title,category,difficulty,is_official,owner_id").single();
  if (error) return { ok:false, message:"The deck could not be created. Check that the flashcard database migration is installed." };
  return { ok:true, deck:data };
}

export async function saveFlashcardAction(input) {
  const front = cleanText(input?.front,500);
  const back = cleanText(input?.back,1000);
  const explanation = cleanText(input?.explanation || "",2000);
  const difficulty = input?.difficulty;
  if (front.length < 2 || back.length < 1 || !validLevels.has(difficulty) || !uuidPattern.test(input?.deckId || "")) return { ok:false, message:"Complete the front, answer, difficulty, and deck." };
  const { client, user } = await getStudent();
  if (!user) return { ok:false, message:"Sign in to save a flashcard." };
  const record = { front, back, explanation, difficulty, updated_at:new Date().toISOString(), ...(input.id && uuidPattern.test(input.id)?{}:{created_by:user.id}) };
  const query = input.id && uuidPattern.test(input.id)
    ? client.from("flashcard_cards").update(record).eq("id",input.id).eq("deck_id",input.deckId).select("id").maybeSingle()
    : client.from("flashcard_cards").insert({...record,deck_id:input.deckId}).select("id").single();
  const { data, error } = await query;
  if (error || !data) return { ok:false, message:"You do not have permission to change this card, or the database migration is missing." };
  return { ok:true, id:data.id };
}

export async function deleteFlashcardAction(id) {
  if (!uuidPattern.test(id || "")) return { ok:false, message:"Invalid flashcard." };
  const { client, user } = await getStudent();
  if (!user) return { ok:false, message:"Sign in to manage flashcards." };
  const { error } = await client.from("flashcard_cards").delete().eq("id",id);
  return error ? { ok:false, message:"The card could not be deleted." } : { ok:true };
}

export async function getFlashcardDashboardSummaryAction() {
  const { client, user } = await getStudent();
  if (!client || !user) return { progress:[],reviews:[] };
  const [{data:progress},{data:reviews}] = await Promise.all([
    client.from("flashcard_progress").select("card_key,last_response,last_reviewed_at"),
    client.from("flashcard_review_events").select("session_id,reviewed_at").order("reviewed_at",{ascending:false}).limit(2000),
  ]);
  return { progress:progress||[],reviews:reviews||[] };
}
