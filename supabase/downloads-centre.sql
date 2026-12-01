-- Private learning-material library. Run once in the Supabase SQL editor.
create table if not exists public.learning_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 300),
  category text not null check (category in ('Grammar Notes','Vocabulary Notes','Spelling Materials','Punctuation Notes','Reading Comprehension','Pronunciation Materials','English Worksheets','Revision Materials','Examination Papers','Answer Sheets')),
  file_name text not null,
  file_type text not null check (file_type in ('PDF','DOCX','PPTX','XLSX')),
  file_size bigint not null check (file_size between 1 and 10485760),
  object_path text not null unique,
  owner_id uuid not null references auth.users(id) on delete restrict,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists learning_materials_published_category_idx on public.learning_materials(category,created_at desc) where is_published;
alter table public.learning_materials enable row level security;
drop policy if exists "Students read published learning materials" on public.learning_materials;
create policy "Students read published learning materials" on public.learning_materials for select to authenticated using (is_published or owner_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher'));
drop policy if exists "Teachers add learning materials" on public.learning_materials;
create policy "Teachers add learning materials" on public.learning_materials for insert to authenticated with check ((select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher') and owner_id=(select auth.uid()));
drop policy if exists "Teachers update learning materials" on public.learning_materials;
create policy "Teachers update learning materials" on public.learning_materials for update to authenticated using ((select auth.jwt()->'app_metadata'->>'role')='admin' or ((select auth.jwt()->'app_metadata'->>'role')='teacher' and owner_id=(select auth.uid()))) with check ((select auth.jwt()->'app_metadata'->>'role')='admin' or ((select auth.jwt()->'app_metadata'->>'role')='teacher' and owner_id=(select auth.uid())));
drop policy if exists "Teachers remove learning materials" on public.learning_materials;
create policy "Teachers remove learning materials" on public.learning_materials for delete to authenticated using ((select auth.jwt()->'app_metadata'->>'role')='admin' or ((select auth.jwt()->'app_metadata'->>'role')='teacher' and owner_id=(select auth.uid())));
grant select,insert,update,delete on public.learning_materials to authenticated;
revoke all on public.learning_materials from anon;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('learning-materials','learning-materials',false,10485760,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Teachers upload learning materials" on storage.objects;
create policy "Teachers upload learning materials" on storage.objects for insert to authenticated with check (bucket_id='learning-materials' and (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher') and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Authorized users download learning materials" on storage.objects;
create policy "Authorized users download learning materials" on storage.objects for select to authenticated using (bucket_id='learning-materials' and exists(select 1 from public.learning_materials m where m.object_path=name and (m.is_published or m.owner_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher'))));
drop policy if exists "Teachers remove learning material objects" on storage.objects;
create policy "Teachers remove learning material objects" on storage.objects for delete to authenticated using (bucket_id='learning-materials' and ((select auth.jwt()->'app_metadata'->>'role')='admin' or ((select auth.jwt()->'app_metadata'->>'role')='teacher' and (storage.foldername(name))[1]=(select auth.uid())::text)));
