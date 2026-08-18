import { getSupabase } from './supabase';
import type { EventRow } from './types';

export function todayISO(): string {
  // 日本時間基準で「今日」を出す
  const now = new Date();
  const jst = new Date(now.getTime() + (now.getTimezoneOffset() + 540) * 60 * 1000);
  return `${jst.getFullYear()}-${String(jst.getMonth() + 1).padStart(2, '0')}-${String(jst.getDate()).padStart(2, '0')}`;
}

/** 全予定（カレンダー用） */
export async function fetchEvents(): Promise<EventRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });
  if (error) {
    console.error('[events] fetch failed:', error.message);
    return [];
  }
  return (data ?? []) as EventRow[];
}

/** ライブ情報ページ用。type = 'live' のみ */
export async function fetchLives(): Promise<EventRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('events')
    .select('*')
    .eq('type', 'live')
    .order('event_date', { ascending: true });
  if (error) {
    console.error('[lives] fetch failed:', error.message);
    return [];
  }
  return (data ?? []) as EventRow[];
}

export async function fetchEvent(id: string): Promise<EventRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('events').select('*').eq('id', id).maybeSingle();
  if (error) {
    console.error('[event] fetch failed:', error.message);
    return null;
  }
  return (data as EventRow) ?? null;
}

export function splitByDate(events: EventRow[], today = todayISO()) {
  const upcoming = events.filter((e) => e.event_date >= today);
  const past = events.filter((e) => e.event_date < today).reverse();
  return { upcoming, past };
}
