import { getSupabase } from './supabase';
import type { TrackRow } from './types';

/** MUSIC セクションの楽曲。トラック番号順 */
export async function fetchTracks(): Promise<TrackRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('tracks')
    .select('*')
    .order('track_no', { ascending: true });
  if (error) {
    if (error.code === 'PGRST205') {
      console.warn('[tracks] tracks テーブルがまだありません。supabase/003_audio.sql を実行してください。');
    } else {
      console.error('[tracks] fetch failed:', error.message);
    }
    return [];
  }
  return (data ?? []) as TrackRow[];
}
