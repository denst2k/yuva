import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/** ヘッダーが「いまログインしているか」を知るためだけのエンドポイント */
export async function GET() {
  return NextResponse.json(
    { admin: await isAdmin() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
