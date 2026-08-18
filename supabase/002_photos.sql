-- =============================================================
-- Yuva — 追加マイグレーション : PHOTO WALL
--
-- ★ すでに schema.sql を実行済みの人は「このファイルだけ」を
--    SQL Editor に貼って Run してください。既存のデータは消えません。
-- =============================================================

create extension if not exists "pgcrypto";

-- -------------------------------------------------------------
-- photos : PHOTO WALL に貼る写真
--   x, y   … 壁の中の位置（％）。管理者がドラッグすると更新されます
--   rot    … 傾き（度）
--   caption… 写真の下に出る文字。空でOK（空なら何も表示しません）
-- -------------------------------------------------------------
create table if not exists public.photos (
  id         uuid primary key default gen_random_uuid(),
  image_url  text        not null,
  caption    text,
  x          real        not null default 10,
  y          real        not null default 10,
  rot        real        not null default 0,
  published  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists photos_created_idx on public.photos (created_at desc);

drop trigger if exists photos_touch on public.photos;
create trigger photos_touch before update on public.photos
  for each row execute function public.touch_updated_at();

-- RLS : 閲覧は誰でも / 書き込みはサーバー側（secret key）だけ
alter table public.photos enable row level security;

drop policy if exists "photos are viewable by everyone" on public.photos;
create policy "photos are viewable by everyone"
  on public.photos for select
  using (published = true);

-- -------------------------------------------------------------
-- 写真アップロード用のストレージ
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "photos bucket is publicly readable" on storage.objects;
create policy "photos bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'photos');

-- -------------------------------------------------------------
-- いま public/assets/img にある写真を初期表示として登録します
-- （不要なら管理画面から1枚ずつ削除できます）
-- キャプションは空にしてあります
-- -------------------------------------------------------------
insert into public.photos (image_url, caption, x, y, rot)
select * from (values
  ('/assets/img/stage.jpg',       null::text,  4.0::real,  6.0::real, -3.5::real),
  ('/assets/img/crowd.jpg',       null::text, 27.0::real, 14.0::real,  2.5::real),
  ('/assets/img/greenroom.jpg',   null::text, 51.0::real,  4.0::real, -2.0::real),
  ('/assets/img/group-wall.jpg',  null::text, 72.0::real, 16.0::real,  3.0::real),
  ('/assets/img/group-close.jpg', null::text, 12.0::real, 48.0::real,  2.0::real),
  ('/assets/img/hands.jpg',       null::text, 38.0::real, 52.0::real, -4.0::real),
  ('/assets/img/greenroom-v.jpg', null::text, 63.0::real, 56.0::real,  1.5::real)
) as seed(image_url, caption, x, y, rot)
where not exists (select 1 from public.photos);
