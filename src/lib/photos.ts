import { DEFAULT_PHOTOS } from '@/config/site';
import { getSupabase } from './supabase';
import type { PhotoRow } from './types';

/** seed = DBではなく config の初期表示。編集・削除はできません */
export type WallPhoto = PhotoRow & { seed?: boolean };

function fallbackPhotos(): WallPhoto[] {
  return DEFAULT_PHOTOS.map((p, i) => ({
    id: `seed-${i}`,
    image_url: p.src,
    caption: null,
    x: p.x,
    y: p.y,
    rot: p.rot,
    published: true,
    created_at: '',
    updated_at: '',
    seed: true,
  }));
}

/** photos テーブルがまだ作られていないときに返ってくるエラーか */
function isMissingTable(code?: string, message?: string): boolean {
  return code === 'PGRST205' || /schema cache|does not exist|relation .* does not exist/i.test(message ?? '');
}

/**
 * PHOTO WALL の写真。新しい順。
 *
 * - Supabase 未設定 / photos テーブルがまだ無い → 初期表示の写真を返します
 * - テーブルはあるが0件 → 空で返します（管理者が全部消した状態なので勝手に戻しません）
 */
export async function fetchPhotos(): Promise<WallPhoto[]> {
  const sb = getSupabase();
  if (!sb) return fallbackPhotos();

  const { data, error } = await sb
    .from('photos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingTable(error.code, error.message)) {
      console.warn(
        '[photos] photos テーブルがまだありません。' +
          'Supabase の SQL Editor で supabase/002_photos.sql を実行してください。' +
          '（それまでは初期表示の写真を出しています）',
      );
    } else {
      console.error('[photos] fetch failed:', error.message);
    }
    return fallbackPhotos();
  }

  return (data ?? []) as WallPhoto[];
}
