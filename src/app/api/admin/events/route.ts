import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/**
 * ログイン中だけ使うエンドポイント。
 * 「サイトに公開する」を外した非公開の予定も含めて全部返します。
 * （トップページ自体は静的配信のままにしておきたいので、こちらで取り直します）
 */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ events: [] });

  const { data, error } = await sb
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    { events: data ?? [] },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
