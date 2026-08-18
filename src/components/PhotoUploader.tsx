'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminContext';
import { uploadPhotoAction } from '@/app/actions';

const MAX_EDGE = 1600; // これより大きい画像は縮小してから上げます

/** スマホで撮った巨大な写真をそのまま上げると重いので、ブラウザ側で縮小します */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale >= 1 && file.size < 1_500_000) return file;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((res) =>
    canvas.toBlob(res, 'image/jpeg', 0.85),
  );
  if (!blob) return file;

  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], name, { type: 'image/jpeg' });
}

export default function PhotoUploader({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useAdmin();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const submit = async () => {
    if (!file) return setError('画像を選んでください');
    setBusy(true);
    setError(null);
    try {
      const small = await shrink(file);
      const fd = new FormData();
      fd.set('file', small);
      fd.set('caption', caption);
      const res = await uploadPhotoAction({}, fd);
      if (res.error) {
        setError(res.error);
        return;
      }
      toast('写真を貼りました');
      router.refresh();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'アップロードに失敗しました');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal on" onClick={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="mbox" role="dialog" aria-modal="true" aria-label="写真を追加">
        <span className="tape tl" />
        <button className="mboxClose" onClick={onClose} disabled={busy} aria-label="閉じる">×</button>

        <h4>ADD PHOTO</h4>
        <p className="mboxSub">壁に貼る写真</p>

        {error && <div className="errBox">{error}</div>}

        <div
          className={`dropZone${preview ? ' has' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) setFile(f);
          }}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="プレビュー" />
          ) : (
            <span>クリックして選択、またはここにドラッグ</span>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />

        <div className="fl2" style={{ marginTop: 16 }}>
          <label htmlFor="cap">キャプション（任意）</label>
          <input
            id="cap"
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="空のままなら写真の下に何も出ません"
          />
        </div>

        <div className="mact">
          <button
            type="button"
            className="pbtn gh"
            onClick={onClose}
            disabled={busy}
            style={{ color: '#555', borderColor: '#555' }}
          >
            CANCEL
          </button>
          <button className="pbtn red" onClick={submit} disabled={busy || !file}>
            {busy ? 'UPLOADING...' : '貼る'}
          </button>
        </div>
      </div>
    </div>
  );
}
