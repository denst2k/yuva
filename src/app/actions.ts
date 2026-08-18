'use server';

import { revalidatePath } from 'next/cache';
import { checkPassword, createSession, destroySession, isAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import type { EventType } from '@/lib/types';

export type ActionState = { error?: string; ok?: boolean };

/* ---------------------------------------------------------------
   ログイン / ログアウト
--------------------------------------------------------------- */
/**
 * リダイレクトはしません。呼び出した側（モーダル / ログインページ）が
 * ok を見て、その場で閉じるか /admin に飛ぶかを決めます。
 */
export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const pw = String(formData.get('password') ?? '');
  if (!process.env.ADMIN_PASSWORD) {
    return { error: 'ADMIN_PASSWORD が未設定です。環境変数を設定してください。' };
  }
  if (!checkPassword(pw)) {
    return { error: 'パスワードが違います' };
  }
  await createSession();
  return { ok: true };
}

/** モーダルからのログアウト。リダイレクトなし */
export async function logoutInPlaceAction(): Promise<void> {
  await destroySession();
}

/* ---------------------------------------------------------------
   予定の保存 / 削除
--------------------------------------------------------------- */
const nn = (v: FormDataEntryValue | null): string | null => {
  const s = String(v ?? '').trim();
  return s === '' ? null : s;
};

function readEventForm(formData: FormData) {
  const type = String(formData.get('type') ?? 'live') as EventType;
  return {
    event_date: String(formData.get('event_date') ?? '').trim(),
    type: (['live', 'release', 'other'] as const).includes(type) ? type : 'live',
    title: String(formData.get('title') ?? '').trim(),
    venue: nn(formData.get('venue')),
    venue_url: nn(formData.get('venue_url')),
    address: nn(formData.get('address')),
    open_time: nn(formData.get('open_time')),
    start_time: nn(formData.get('start_time')),
    ticket_url: nn(formData.get('ticket_url')),
    ticket_price: nn(formData.get('ticket_price')),
    ticket_note: nn(formData.get('ticket_note')),
    lineup: nn(formData.get('lineup')),
    description: nn(formData.get('description')),
    flyer_url: nn(formData.get('flyer_url')),
    published: formData.get('published') === 'on',
  };
}

function revalidateAll(id?: string) {
  revalidatePath('/');
  revalidatePath('/live');
  if (id) revalidatePath(`/live/${id}`);
}

export async function saveEventAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };

  const sb = getSupabaseAdmin();
  if (!sb) {
    return { error: 'Supabase が未設定です。環境変数を確認してください。' };
  }

  const id = nn(formData.get('id'));
  const values = readEventForm(formData);

  if (!values.event_date) return { error: '日付は必須です' };
  if (!values.title) return { error: 'タイトルは必須です' };

  if (id) {
    const { error } = await sb.from('events').update(values).eq('id', id);
    if (error) return { error: `保存に失敗しました: ${error.message}` };
    revalidateAll(id);
  } else {
    const { error } = await sb.from('events').insert(values);
    if (error) return { error: `保存に失敗しました: ${error.message}` };
    revalidateAll();
  }

  return { ok: true };
}

export async function deleteEventAction(id: string): Promise<ActionState> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };
  const sb = getSupabaseAdmin();
  if (!sb) return { error: 'Supabase が未設定です' };

  const { error } = await sb.from('events').delete().eq('id', id);
  if (error) return { error: `削除に失敗しました: ${error.message}` };
  revalidateAll(id);
  return { ok: true };
}

/* ---------------------------------------------------------------
   PHOTO WALL
--------------------------------------------------------------- */
function revalidatePhotos() {
  revalidatePath('/');
}

/** 画像をアップロードして壁に貼る */
export async function uploadPhotoAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };

  const sb = getSupabaseAdmin();
  if (!sb) return { error: 'Supabase が未設定です' };

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { error: '画像を選んでください' };
  }
  if (!file.type.startsWith('image/')) {
    return { error: '画像ファイルを選んでください' };
  }
  if (file.size > 8 * 1024 * 1024) {
    return { error: '画像が大きすぎます（8MBまで）' };
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const key = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: upErr } = await sb.storage
    .from('photos')
    .upload(key, file, { contentType: file.type, upsert: false });
  if (upErr) return { error: `アップロードに失敗しました: ${upErr.message}` };

  const { data: pub } = sb.storage.from('photos').getPublicUrl(key);

  // 既存の枚数を見て、重ならない位置に置く
  const { count } = await sb.from('photos').select('id', { count: 'exact', head: true });
  const n = count ?? 0;
  const col = n % 4;
  const row = Math.floor(n / 4) % 3;

  const { error } = await sb.from('photos').insert({
    image_url: pub.publicUrl,
    caption: String(formData.get('caption') ?? '').trim() || null,
    x: 4 + col * 23 + (Math.random() * 6 - 3),
    y: 5 + row * 30 + (Math.random() * 6 - 3),
    rot: Math.random() * 8 - 4,
    published: true,
  });
  if (error) return { error: `保存に失敗しました: ${error.message}` };

  revalidatePhotos();
  return { ok: true };
}

/** ドラッグで動かした位置を保存 */
export async function movePhotoAction(
  id: string,
  x: number,
  y: number,
): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: 'ログインしていません' };
  const sb = getSupabaseAdmin();
  if (!sb) return { ok: false, error: 'Supabase が未設定です' };

  const clamp = (v: number) => Math.max(0, Math.min(92, Number.isFinite(v) ? v : 0));
  const { error } = await sb.from('photos').update({ x: clamp(x), y: clamp(y) }).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePhotos();
  return { ok: true };
}

/** キャプションの変更（空にすれば非表示） */
export async function updatePhotoCaptionAction(
  id: string,
  caption: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: 'ログインしていません' };
  const sb = getSupabaseAdmin();
  if (!sb) return { ok: false, error: 'Supabase が未設定です' };

  const { error } = await sb
    .from('photos')
    .update({ caption: caption.trim() || null })
    .eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePhotos();
  return { ok: true };
}

export async function deletePhotoAction(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: 'ログインしていません' };
  const sb = getSupabaseAdmin();
  if (!sb) return { ok: false, error: 'Supabase が未設定です' };

  // Storage に上げた画像なら実体も消す
  const { data: row } = await sb.from('photos').select('image_url').eq('id', id).maybeSingle();
  const url: string | undefined = row?.image_url;
  if (url?.includes('/storage/v1/object/public/photos/')) {
    const key = url.split('/storage/v1/object/public/photos/')[1];
    if (key) await sb.storage.from('photos').remove([decodeURIComponent(key)]);
  }

  const { error } = await sb.from('photos').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePhotos();
  return { ok: true };
}

/* ---------------------------------------------------------------
   楽曲（音源は自前ホスト）
--------------------------------------------------------------- */

/**
 * 音源はブラウザから Supabase へ直接アップロードします。
 * サーバー経由にすると Vercel のリクエスト上限(4.5MB)に引っかかるため、
 * ここでは「アップロード先の署名付きURL」だけを発行します。
 */
export async function createAudioUploadUrlAction(
  filename: string,
): Promise<{ path?: string; token?: string; error?: string }> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };

  const sb = getSupabaseAdmin();
  if (!sb) return { error: 'Supabase が未設定です' };

  const ext = (filename.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!['mp3', 'm4a', 'aac', 'wav', 'ogg', 'flac'].includes(ext)) {
    return { error: '対応していない形式です（mp3 / m4a / wav / ogg など）' };
  }

  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { data, error } = await sb.storage.from('audio').createSignedUploadUrl(path);
  if (error) return { error: `アップロードURLの発行に失敗しました: ${error.message}` };

  return { path: data.path, token: data.token };
}

/** アップロード済みの音源をもとに楽曲を登録 */
export async function saveTrackAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };

  const sb = getSupabaseAdmin();
  if (!sb) return { error: 'Supabase が未設定です' };

  const id = nn(formData.get('id'));
  const storagePath = nn(formData.get('storage_path'));

  let audioUrl = nn(formData.get('audio_url'));
  if (storagePath) {
    const { data } = sb.storage.from('audio').getPublicUrl(storagePath);
    audioUrl = data.publicUrl;
  }

  const values: Record<string, unknown> = {
    track_no: Number(formData.get('track_no') ?? 1) || 1,
    title: String(formData.get('title') ?? '').trim(),
    duration: nn(formData.get('duration')),
    release_name: nn(formData.get('release_name')),
    release_date: nn(formData.get('release_date')),
    streaming_url: nn(formData.get('streaming_url')),
    published: true,
  };
  if (audioUrl) values.audio_url = audioUrl;

  if (!values.title) return { error: '曲名は必須です' };
  if (!id && !audioUrl) return { error: '音源ファイルを選んでください' };

  const { error } = id
    ? await sb.from('tracks').update(values).eq('id', id)
    : await sb.from('tracks').insert(values);
  if (error) return { error: `保存に失敗しました: ${error.message}` };

  revalidatePath('/');
  return { ok: true };
}

export async function deleteTrackAction(id: string): Promise<ActionState> {
  if (!(await isAdmin())) return { error: 'ログインしていません' };
  const sb = getSupabaseAdmin();
  if (!sb) return { error: 'Supabase が未設定です' };

  // Storage の音源も一緒に消す
  const { data: row } = await sb.from('tracks').select('audio_url').eq('id', id).maybeSingle();
  const url: string | undefined = row?.audio_url;
  if (url?.includes('/storage/v1/object/public/audio/')) {
    const key = url.split('/storage/v1/object/public/audio/')[1];
    if (key) await sb.storage.from('audio').remove([decodeURIComponent(key)]);
  }

  const { error } = await sb.from('tracks').delete().eq('id', id);
  if (error) return { error: `削除に失敗しました: ${error.message}` };

  revalidatePath('/');
  return { ok: true };
}
