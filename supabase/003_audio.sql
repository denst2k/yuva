-- =============================================================
-- Yuva — 追加マイグレーション : 音源の自前ホスト
--
-- ★ このファイルだけを SQL Editor に貼って Run してください。
--    既存のデータは消えません。
-- =============================================================

-- 音源ファイル置き場
insert into storage.buckets (id, name, public)
values ('audio', 'audio', true)
on conflict (id) do nothing;

drop policy if exists "audio bucket is publicly readable" on storage.objects;
create policy "audio bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'audio');

-- ブラウザから直接アップロードするための署名付きURLを使うので、
-- 認証済みユーザーではなくサーバー側(secret key)が発行します。
-- そのため insert ポリシーは不要です。

-- tracks テーブルは schema.sql で作成済みです。
-- 念のため、無ければ作ります。
create table if not exists public.tracks (
  id           uuid primary key default gen_random_uuid(),
  track_no     integer     not null default 1,
  title        text        not null,
  duration     text,
  release_name text,
  release_date date,
  audio_url    text,
  streaming_url text,
  published    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.tracks enable row level security;

drop policy if exists "tracks are viewable by everyone" on public.tracks;
create policy "tracks are viewable by everyone"
  on public.tracks for select
  using (published = true);
