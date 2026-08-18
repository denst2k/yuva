'use client';

import { createClient } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminContext';
import { createAudioUploadUrlAction, saveTrackAction } from '@/app/actions';

type Props = { nextNo: number; onClose: () => void; onSaved: () => void };

/** 音源の長さをブラウザ側で読み取って mm:ss にする */
function readDuration(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (v: string | null) => {
      URL.revokeObjectURL(url);
      resolve(v);
    };
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const s = Math.round(audio.duration);
      done(Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : null);
    };
    audio.onerror = () => done(null);
    audio.src = url;
  });
}

export default function TrackModal({ nextNo, onClose, onSaved }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useAdmin();
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  const pick = async (f: File | null) => {
    setFile(f);
    setDuration(null);
    if (!f) return;
    // ファイル名から曲名を推測（拡張子とトラック番号を落とす）
    if (!title) {
      setTitle(f.name.replace(/\.[^.]+$/, '').replace(/^\d+[\s._-]+/, ''));
    }
    setDuration(await readDuration(f));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return setError('音源ファイルを選んでください');
    if (!title.trim()) return setError('曲名を入れてください');

    setBusy(true);
    setError(null);
    try {
      /* 1. アップロード先のURLをサーバーに発行してもらう */
      setProgress('準備中...');
      const signed = await createAudioUploadUrlAction(file.name);
      if (signed.error || !signed.path || !signed.token) {
        setError(signed.error ?? 'アップロードURLを取得できませんでした');
        return;
      }

      /* 2. ブラウザから Supabase へ直接アップロード */
      setProgress('アップロード中...');
      const sb = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
      );
      const { error: upErr } = await sb.storage
        .from('audio')
        .uploadToSignedUrl(signed.path, signed.token, file);
      if (upErr) {
        setError(`アップロードに失敗しました: ${upErr.message}`);
        return;
      }

      /* 3. 曲の情報を保存 */
      setProgress('保存中...');
      const fd = new FormData(formRef.current!);
      fd.set('storage_path', signed.path);
      if (duration) fd.set('duration', duration);
      const res = await saveTrackAction({}, fd);
      if (res.error) {
        setError(res.error);
        return;
      }

      toast('楽曲を追加しました');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : '追加に失敗しました');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const sizeMB = file ? (file.size / 1024 / 1024).toFixed(1) : null;

  return (
    <div className="modal on" onClick={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="mbox wide" role="dialog" aria-modal="true">
        <span className="tape tl" />
        <button className="mboxClose" onClick={onClose} disabled={busy} aria-label="閉じる">×</button>

        <h4>ADD TRACK</h4>
        <p className="mboxSub">アップロードした音源はサイト上でフル尺で流れます</p>

        {error && <div className="errBox">{error}</div>}

        <form ref={formRef} onSubmit={submit}>
          <div
            className={`dropZone${file ? ' has' : ''}`}
            onClick={() => !busy && inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (busy) return;
              const f = e.dataTransfer.files?.[0];
              if (f) void pick(f);
            }}
          >
            {file ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--f-imp)', fontSize: 14 }}>{file.name}</div>
                <div style={{ marginTop: 6, fontSize: 10 }}>
                  {sizeMB} MB {duration && `/ ${duration}`}
                </div>
              </div>
            ) : (
              <span>音源をクリックして選択、またはここにドラッグ<br />mp3 / m4a / wav</span>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
            hidden
            onChange={(e) => void pick(e.target.files?.[0] ?? null)}
          />

          <div className="fgrid" style={{ marginTop: 18 }}>
            <div className="fl2 full">
              <label htmlFor="t_title">曲名 *</label>
              <input
                id="t_title"
                name="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="fl2">
              <label htmlFor="track_no">トラック番号</label>
              <input id="track_no" name="track_no" type="number" min={1} defaultValue={nextNo} />
            </div>
            <div className="fl2">
              <label htmlFor="duration">長さ</label>
              <input
                id="duration"
                name="duration"
                type="text"
                value={duration ?? ''}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="自動で入ります"
              />
            </div>
            <div className="fl2">
              <label htmlFor="release_name">収録作品</label>
              <input id="release_name" name="release_name" type="text" placeholder="1st EP「...」" />
            </div>
            <div className="fl2">
              <label htmlFor="release_date">リリース日</label>
              <input id="release_date" name="release_date" type="date" />
            </div>
          </div>

          <div className="mact">
            {progress && <span className="left uploadNote">{progress}</span>}
            <button type="button" className="pbtn gh" onClick={onClose} disabled={busy} style={{ color: '#555', borderColor: '#555' }}>
              CANCEL
            </button>
            <button className="pbtn red" type="submit" disabled={busy || !file}>
              {busy ? 'UPLOADING...' : '追加する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
