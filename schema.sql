-- =============================================
-- NIHONGO NỘI BỘ — Database Schema
-- Chạy file này trong Supabase SQL Editor
-- =============================================

-- 1. PROFILES (thông tin người dùng)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  language text default 'vi' check (language in ('vi','ja','my','ne')),
  role text default 'learner' check (role in ('learner','admin')),
  avatar_url text,
  xp integer default 0,
  streak integer default 0,
  last_study_date date,
  created_at timestamptz default now()
);

-- 2. LESSONS (bài học)
create table if not exists lessons (
  id uuid default gen_random_uuid() primary key,
  title_vi text not null unique,
  title_ja text,
  title_my text,
  title_ne text,
  description_vi text,
  description_ja text,
  thumbnail_url text,
  video_url text,
  audio_url text,
  order_index integer default 0,
  is_published boolean default false,
  created_at timestamptz default now()
);

-- 3. VOCABULARY (từ vựng)
create table if not exists vocabulary (
  id uuid default gen_random_uuid() primary key,
  lesson_id uuid references lessons on delete cascade,
  japanese text not null,
  romaji text,
  meaning_vi text,
  meaning_my text,
  meaning_ne text,
  audio_url text,
  example_sentence text,
  created_at timestamptz default now()
);

-- 4. DIALOGUES (hội thoại mẫu)
create table if not exists dialogues (
  id uuid default gen_random_uuid() primary key,
  lesson_id uuid references lessons on delete cascade,
  speaker text,
  line_ja text not null,
  line_vi text,
  line_my text,
  line_ne text,
  order_index integer default 0
);

-- 5. QUIZZES (câu hỏi trắc nghiệm)
create table if not exists quizzes (
  id uuid default gen_random_uuid() primary key,
  lesson_id uuid references lessons on delete cascade,
  question_type text check (question_type in ('multiple_choice','fill_blank')),
  question_ja text not null,
  question_vi text,
  correct_answer text not null,
  options jsonb,
  created_at timestamptz default now()
);

-- 6. USER PROGRESS (tiến độ học)
create table if not exists user_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles on delete cascade,
  lesson_id uuid references lessons on delete cascade,
  completed boolean default false,
  score integer default 0,
  flashcard_done integer default 0,
  quiz_done integer default 0,
  updated_at timestamptz default now(),
  unique(user_id, lesson_id)
);

-- 7. VOCAB RESULTS (kết quả flashcard từng từ)
create table if not exists vocab_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles on delete cascade,
  vocab_id uuid references vocabulary on delete cascade,
  remembered boolean default false,
  reviewed_at timestamptz default now(),
  unique(user_id, vocab_id)
);

-- =============================================
-- ROW LEVEL SECURITY (bảo mật từng dòng)
-- =============================================
alter table profiles enable row level security;
alter table lessons enable row level security;
alter table vocabulary enable row level security;
alter table dialogues enable row level security;
alter table quizzes enable row level security;
alter table user_progress enable row level security;
alter table vocab_results enable row level security;

-- Xóa policies cũ nếu có (tránh lỗi khi chạy lại)
drop policy if exists "profiles_self" on profiles;
drop policy if exists "lessons_read" on lessons;
drop policy if exists "lessons_admin" on lessons;
drop policy if exists "vocab_read" on vocabulary;
drop policy if exists "vocab_admin" on vocabulary;
drop policy if exists "dialogue_read" on dialogues;
drop policy if exists "quiz_read" on quizzes;
drop policy if exists "quiz_admin" on quizzes;
drop policy if exists "progress_self" on user_progress;
drop policy if exists "vocab_result_self" on vocab_results;

-- Profiles: tự xem/sửa profile mình
create policy "profiles_self" on profiles for all using (auth.uid() = id);

-- Lessons: mọi người xem, admin sửa
create policy "lessons_read" on lessons for select using (is_published = true or exists (
  select 1 from profiles where id = auth.uid() and role = 'admin'
));
create policy "lessons_admin" on lessons for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Vocab, dialogue, quiz: mọi người xem
create policy "vocab_read" on vocabulary for select using (true);
create policy "vocab_admin" on vocabulary for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "dialogue_read" on dialogues for select using (true);
create policy "quiz_read" on quizzes for select using (true);
create policy "quiz_admin" on quizzes for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Progress: tự xem/sửa của mình, admin xem tất
create policy "progress_self" on user_progress for all using (
  auth.uid() = user_id or
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "vocab_result_self" on vocab_results for all using (auth.uid() = user_id);

-- =============================================
-- TỰ ĐỘNG TẠO PROFILE KHI ĐĂNG KÝ
-- =============================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name, language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Người dùng'),
    coalesce(new.raw_user_meta_data->>'language', 'vi')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- =============================================
-- DỮ LIỆU MẪU
-- =============================================
insert into lessons (title_vi, title_ja, description_vi, order_index, is_published) values
('Chào hỏi cơ bản', '基本的な挨拶', 'Học các câu chào hỏi thông dụng hàng ngày', 1, true),
('Số đếm 1–20', '数字1〜20', 'Học đếm số bằng tiếng Nhật', 2, true),
('Từ vựng văn phòng', 'オフィス用語', 'Các từ dùng trong môi trường công ty', 3, true)
on conflict (title_vi) do nothing;
