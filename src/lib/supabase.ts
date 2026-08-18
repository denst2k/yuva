import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase のキーは2種類の書き方があります（どちらでも動きます）。
 *
 *   新（推奨） : sb_publishable_xxx / sb_secret_xxx
 *   旧（〜2026年末で廃止予定） : anon key / service_role key
 *
 * 新しい名前を優先し、なければ旧名を見にいきます。
 */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

const PUBLIC_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Supabase が未設定でもサイトが落ちないようにしています。
 * 環境変数を入れるまでは「予定なし / 楽曲なし」の表示になります。
 */
export const supabaseConfigured = Boolean(URL && PUBLIC_KEY);
export const supabaseAdminConfigured = Boolean(URL && SECRET_KEY);

/** 閲覧用（publishable / anon キー）。RLS により published = true の行だけ見えます */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  return createClient(URL!, PUBLIC_KEY!, { auth: { persistSession: false } });
}

/** 書き込み用（secret / service_role キー）。サーバー側でのみ呼ぶこと */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseAdminConfigured) return null;
  return createClient(URL!, SECRET_KEY!, { auth: { persistSession: false } });
}
