-- Online Flashcards Academy, personal decks, review history and offline sync.
-- Run after database-integration.sql and offline-learning.sql.

create table if not exists public.flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 100),
  category text not null check (category in ('vocabulary','spelling','grammar','punctuation','pronunciation','reading','mistakes','everyday')),
  difficulty text not null default 'Beginner' check (difficulty in ('Beginner','Intermediate','Advanced')),
  is_official boolean not null default true,
  owner_id uuid references auth.users(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_official and owner_id is null) or (not is_official and owner_id is not null))
);

create unique index if not exists flashcard_decks_official_category_idx
  on public.flashcard_decks(category) where is_official;
create index if not exists flashcard_decks_owner_idx on public.flashcard_decks(owner_id, category);

create table if not exists public.flashcard_cards (
  id uuid primary key default gen_random_uuid(),
  card_key text not null unique default gen_random_uuid()::text check (char_length(card_key) between 1 and 120),
  deck_id uuid not null references public.flashcard_decks(id) on delete cascade,
  front text not null check (char_length(front) between 1 and 500),
  back text not null check (char_length(back) between 1 and 1000),
  explanation text not null default '' check (char_length(explanation) <= 2000),
  difficulty text not null default 'Beginner' check (difficulty in ('Beginner','Intermediate','Advanced')),
  position integer not null default 0,
  card_metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists flashcard_cards_deck_position_idx on public.flashcard_cards(deck_id, position, id) where is_active;

insert into public.flashcard_decks(slug,title,category,difficulty,is_official) values
  ('flashcards-vocabulary','Vocabulary essentials','vocabulary','Beginner',true),
  ('flashcards-spelling','Spelling patterns','spelling','Beginner',true),
  ('flashcards-grammar','Grammar foundations','grammar','Beginner',true),
  ('flashcards-punctuation','Punctuation marks','punctuation','Beginner',true),
  ('flashcards-pronunciation','Pronunciation practice','pronunciation','Beginner',true),
  ('flashcards-reading','Reading comprehension','reading','Beginner',true),
  ('flashcards-mistakes','Common English mistakes','mistakes','Beginner',true),
  ('flashcards-everyday','Everyday English','everyday','Beginner',true)
on conflict(slug) do nothing;

insert into public.flashcard_cards(card_key,deck_id,front,back,explanation,difficulty,position)
select seed.card_key,deck.id,seed.front,seed.back,seed.explanation,seed.difficulty,seed.position
from (values
  ('vocabulary:cheerful','flashcards-vocabulary','What does “cheerful” mean?','Feeling or showing happiness.','Adjective · Her cheerful smile made everyone feel welcome.','Beginner',1),
  ('vocabulary:tiny','flashcards-vocabulary','What does “tiny” mean?','Very small in size.','Adjective · A tiny ladybug rested on the leaf.','Beginner',2),
  ('spelling:beginner-beautiful','flashcards-spelling','Which word is spelled correctly? beutiful · beautiful · beautifull · butiful','beautiful','Beautiful is b-e-a-u-t-i-f-u-l, with one l at the end.','Beginner',1),
  ('spelling:beginner-tomorrow','flashcards-spelling','Which word is spelled correctly? tomorow · tommorow · tomorrow · tomorro','tomorrow','Tomorrow has one m and two r’s.','Beginner',2),
  ('grammar:nouns','flashcards-grammar','Which word is the noun in ‘the mountain’?','mountain','Definition: A noun names a person, place, thing, or idea. Mountain names a landform. Example: The artist painted a picture.','Beginner',1),
  ('grammar:prepositions','flashcards-grammar','Which word is the preposition? ‘We met after lunch.’','after','Definition: A preposition shows a relationship, often in place or time. After relates the meeting to a time. Example: The keys are under the cushion.','Intermediate',2),
  ('punctuation:question','flashcards-punctuation','When do we use question marks (?)?','A question mark ends a direct question.','Use a question mark when a sentence directly asks something. Example: Where did you put the map?','Beginner',1),
  ('punctuation:comma','flashcards-punctuation','What does a comma do?','A comma separates parts of a sentence to make their meaning easier to follow.','Use commas between list items and after many introductory phrases.','Beginner',2),
  ('pronunciation:cheerful','flashcards-pronunciation','How is “cheerful” pronounced?','CHEER-ful','Adjective · Feeling or showing happiness.','Beginner',1),
  ('pronunciation:brave','flashcards-pronunciation','How is “brave” pronounced?','BRAYV','Adjective · Ready to face danger or difficulty; showing courage.','Beginner',2),
  ('reading:lantern-on-the-path-1','flashcards-reading','The Lantern on the Path: Where did Nia find the lantern?','Beside the garden gate','The first sentence says Nia noticed it beside the garden gate.','Beginner',1),
  ('reading:lantern-on-the-path-2','flashcards-reading','The Lantern on the Path: Mr. Lee used the path after sunset.','True','Nia remembered that Mr. Lee used the path after sunset.','Beginner',2),
  ('mistakes:your-youre','flashcards-mistakes','Choose the correct word: “___ welcome to join us.”','You’re','“You’re” means “you are.” “Your” shows possession.','Beginner',1),
  ('mistakes:its-its','flashcards-mistakes','Choose the correct word: “The dog wagged ___ tail.”','its','“Its” shows possession. “It’s” means “it is.”','Beginner',2),
  ('everyday:greeting','flashcards-everyday','What is a polite greeting when you meet someone in the morning?','Good morning.','A warm greeting can be followed by “How are you?”','Beginner',1),
  ('everyday:request','flashcards-everyday','Make this request polite: “Give me a pencil.”','Could I please borrow a pencil?','“Could I please…” makes a request sound courteous.','Beginner',2)
) as seed(card_key,deck_slug,front,back,explanation,difficulty,position)
join public.flashcard_decks deck on deck.slug=seed.deck_slug
on conflict(card_key) do nothing;

create table if not exists public.flashcard_review_events (
  event_id uuid primary key,
  student_id uuid not null references auth.users(id) on delete cascade,
  card_key text not null check (char_length(card_key) between 1 and 120),
  category text not null check (category in ('vocabulary','spelling','grammar','punctuation','pronunciation','reading','mistakes','everyday')),
  response text not null check (response in ('know','practice')),
  session_id uuid not null,
  challenge_date date,
  reviewed_at timestamptz not null,
  synced_at timestamptz not null default now()
);
create index if not exists flashcard_review_events_student_date_idx
  on public.flashcard_review_events(student_id, reviewed_at desc);
create index if not exists flashcard_review_events_student_session_idx
  on public.flashcard_review_events(student_id, session_id);
create index if not exists flashcard_review_events_challenge_idx
  on public.flashcard_review_events(student_id, challenge_date) where challenge_date is not null;

create table if not exists public.flashcard_progress (
  student_id uuid not null references auth.users(id) on delete cascade,
  card_key text not null check (char_length(card_key) between 1 and 120),
  category text not null check (category in ('vocabulary','spelling','grammar','punctuation','pronunciation','reading','mistakes','everyday')),
  studied_count integer not null default 0 check (studied_count >= 0),
  mastered_count integer not null default 0 check (mastered_count >= 0),
  revision_count integer not null default 0 check (revision_count >= 0),
  last_response text not null check (last_response in ('know','practice')),
  last_reviewed_at timestamptz not null,
  primary key(student_id, card_key)
);
create index if not exists flashcard_progress_student_category_idx on public.flashcard_progress(student_id, category);

alter table public.flashcard_decks enable row level security;
alter table public.flashcard_cards enable row level security;
alter table public.flashcard_review_events enable row level security;
alter table public.flashcard_progress enable row level security;

drop policy if exists "flashcard decks are readable by their students" on public.flashcard_decks;
create policy "flashcard decks are readable by their students" on public.flashcard_decks
  for select to authenticated using (is_official or owner_id = (select auth.uid()));
drop policy if exists "teachers manage official flashcard decks" on public.flashcard_decks;
create policy "teachers manage official flashcard decks" on public.flashcard_decks
  for all to authenticated
  using (is_official and (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher'))
  with check (is_official and (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher'));
drop policy if exists "students manage their personal flashcard decks" on public.flashcard_decks;
create policy "students manage their personal flashcard decks" on public.flashcard_decks
  for all to authenticated using (not is_official and owner_id = (select auth.uid()))
  with check (not is_official and owner_id = (select auth.uid()));

drop policy if exists "flashcard cards follow deck access" on public.flashcard_cards;
create policy "flashcard cards follow deck access" on public.flashcard_cards
  for select to authenticated using (exists(
    select 1 from public.flashcard_decks d where d.id = deck_id and (d.is_official or d.owner_id = (select auth.uid()))
  ));
drop policy if exists "teachers manage official flashcard cards" on public.flashcard_cards;
create policy "teachers manage official flashcard cards" on public.flashcard_cards
  for all to authenticated using (
    (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher') and exists(select 1 from public.flashcard_decks d where d.id=deck_id and d.is_official)
  ) with check (
    (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher') and exists(select 1 from public.flashcard_decks d where d.id=deck_id and d.is_official)
  );
drop policy if exists "students manage cards in personal decks" on public.flashcard_cards;
create policy "students manage cards in personal decks" on public.flashcard_cards
  for all to authenticated using (exists(select 1 from public.flashcard_decks d where d.id=deck_id and not d.is_official and d.owner_id=(select auth.uid())))
  with check (exists(select 1 from public.flashcard_decks d where d.id=deck_id and not d.is_official and d.owner_id=(select auth.uid())));

drop policy if exists "students read own flashcard reviews" on public.flashcard_review_events;
create policy "students read own flashcard reviews" on public.flashcard_review_events
  for select to authenticated using (student_id = (select auth.uid()));
drop policy if exists "students read own flashcard progress" on public.flashcard_progress;
create policy "students read own flashcard progress" on public.flashcard_progress
  for select to authenticated using (student_id = (select auth.uid()));

revoke all on public.flashcard_review_events, public.flashcard_progress from anon, authenticated;
grant select on public.flashcard_review_events, public.flashcard_progress to authenticated;
grant select on public.flashcard_decks, public.flashcard_cards to authenticated;
grant insert, update, delete on public.flashcard_decks, public.flashcard_cards to authenticated;
grant all on public.flashcard_decks, public.flashcard_cards, public.flashcard_review_events, public.flashcard_progress to service_role;

create or replace function public.record_flashcard_review(
  p_student_id uuid,
  p_event_id uuid,
  p_card_key text,
  p_category text,
  p_response text,
  p_session_id uuid,
  p_challenge_date date,
  p_reviewed_at timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
begin
  if coalesce(auth.role(),'') <> 'service_role' and auth.uid() is distinct from p_student_id then raise exception 'forbidden'; end if;
  if p_event_id is null or p_student_id is null or p_session_id is null then raise exception 'missing identity'; end if;
  if p_card_key is null or char_length(p_card_key) not between 1 and 120 then raise exception 'invalid card'; end if;
  if p_category not in ('vocabulary','spelling','grammar','punctuation','pronunciation','reading','mistakes','everyday') then raise exception 'invalid category'; end if;
  if p_response not in ('know','practice') then raise exception 'invalid response'; end if;
  if p_reviewed_at is null or p_reviewed_at > now() + interval '1 day' then raise exception 'invalid review time'; end if;
  if p_challenge_date is not null and p_challenge_date > (now() at time zone 'UTC')::date + 1 then raise exception 'invalid challenge date'; end if;

  insert into public.flashcard_review_events(event_id,student_id,card_key,category,response,session_id,challenge_date,reviewed_at)
  values(p_event_id,p_student_id,p_card_key,p_category,p_response,p_session_id,p_challenge_date,p_reviewed_at)
  on conflict(event_id) do nothing;
  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then return false; end if;

  insert into public.flashcard_progress(student_id,card_key,category,studied_count,mastered_count,revision_count,last_response,last_reviewed_at)
  values(p_student_id,p_card_key,p_category,1,(p_response='know')::integer,(p_response='practice')::integer,p_response,p_reviewed_at)
  on conflict(student_id,card_key) do update set
    category = excluded.category,
    studied_count = public.flashcard_progress.studied_count + 1,
    mastered_count = public.flashcard_progress.mastered_count + excluded.mastered_count,
    revision_count = public.flashcard_progress.revision_count + excluded.revision_count,
    last_response = case when excluded.last_reviewed_at >= public.flashcard_progress.last_reviewed_at then excluded.last_response else public.flashcard_progress.last_response end,
    last_reviewed_at = greatest(public.flashcard_progress.last_reviewed_at, excluded.last_reviewed_at);
  return true;
end;
$$;

revoke all on function public.record_flashcard_review(uuid,uuid,text,text,text,uuid,date,timestamptz) from public, anon;
grant execute on function public.record_flashcard_review(uuid,uuid,text,text,text,uuid,date,timestamptz) to authenticated, service_role;
