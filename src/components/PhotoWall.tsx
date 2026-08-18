'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { useAdmin } from './AdminContext';
import { ConfirmDialog, PromptDialog } from './Dialog';
import PhotoUploader from './PhotoUploader';
import {
  deletePhotoAction,
  movePhotoAction,
  updatePhotoCaptionAction,
} from '@/app/actions';
import type { WallPhoto } from '@/lib/photos';

/**
 * 写真をコラージュ状に貼る壁。
 *
 * ドラッグは誰でもできます（遊べる方が楽しいので）。
 * ただし位置が保存されるのは管理者がログインしているときだけで、
 * 訪問者が動かしたぶんはリロードすると元に戻ります。
 * スマホ幅では自由配置をやめて普通に並べます。
 */
export default function PhotoWall({ photos }: { photos: WallPhoto[] }) {
  const seedOnly = photos.length > 0 && photos.every((p) => p.seed);
  const { isAdmin, toast } = useAdmin();
  const router = useRouter();
  const wallRef = useRef<HTMLDivElement>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [captionTarget, setCaptionTarget] = useState<WallPhoto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WallPhoto | null>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  const [dragId, setDragId] = useState<string | null>(null);

  const startDrag = useCallback(
    (e: React.PointerEvent, photo: WallPhoto) => {
      // 誰でも動かせる。保存されるかどうかは離したときに判定します
      const wall = wallRef.current;
      if (!wall) return;
      // スマホ幅のときは並びが固定なのでドラッグしない
      if (window.matchMedia('(max-width: 780px)').matches) return;

      e.preventDefault();
      const el = e.currentTarget as HTMLElement;
      el.setPointerCapture(e.pointerId);
      setDragId(photo.id);

      const rect = wall.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const baseX = pos[photo.id]?.x ?? photo.x;
      const baseY = pos[photo.id]?.y ?? photo.y;
      let next = { x: baseX, y: baseY };

      const onMove = (ev: PointerEvent) => {
        const dx = ((ev.clientX - startX) / rect.width) * 100;
        const dy = ((ev.clientY - startY) / rect.height) * 100;
        next = {
          x: Math.max(0, Math.min(92, baseX + dx)),
          y: Math.max(0, Math.min(92, baseY + dy)),
        };
        setPos((p) => ({ ...p, [photo.id]: next }));
      };

      const onUp = async () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        setDragId(null);
        if (next.x === baseX && next.y === baseY) return;
        // 保存するのは管理者のときだけ（seed写真はDBに無いので保存しない）
        if (!isAdmin || photo.seed) return;
        const res = await movePhotoAction(photo.id, next.x, next.y);
        if (!res.ok) toast(res.error ?? '位置の保存に失敗しました');
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [isAdmin, pos, toast],
  );

  const saveCaption = async (value: string) => {
    if (!captionTarget) return;
    const res = await updatePhotoCaptionAction(captionTarget.id, value);
    setCaptionTarget(null);
    if (res.ok) {
      toast('保存しました');
      router.refresh();
    } else {
      toast(res.error ?? '保存に失敗しました');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deletePhotoAction(deleteTarget.id);
    setDeleteTarget(null);
    if (res.ok) {
      toast('削除しました');
      router.refresh();
    } else {
      toast(res.error ?? '削除に失敗しました');
    }
  };

  return (
    <>
      {isAdmin && seedOnly && (
        <div className="warnBox">
          ⚠ photos テーブルがまだありません。いま出ている写真は仮表示で、移動も削除もできません。
          <br />
          Supabase の SQL Editor で <b>supabase/002_photos.sql</b> を実行すると、
          この7枚がそのまま編集できるようになります。
        </div>
      )}

      {isAdmin && !seedOnly && (
        <div className="wallTools">
          <button className="pbtn red" onClick={() => setUploadOpen(true)}>
            ＋ 写真を追加
          </button>
          <span className="wallHint">
            ドラッグした位置はそのまま保存されます ／ 写真の上のボタンで文字編集・削除
          </span>
        </div>
      )}

      <div ref={wallRef} className={`photoWall${isAdmin && !seedOnly ? ' editable' : ''}`}>
        {photos.length === 0 && (
          <div className="noneMsg wallEmpty">
            {isAdmin ? '「＋ 写真を追加」から貼ってください' : 'NO PHOTOS YET'}
          </div>
        )}

        {photos.map((p) => {
          const cur = pos[p.id] ?? { x: p.x, y: p.y };
          return (
            <figure
              key={p.id}
              className={`pola${dragId === p.id ? ' dragging' : ''}`}
              style={{
                left: `${cur.x}%`,
                top: `${cur.y}%`,
                ['--rot' as string]: `${p.rot}deg`,
              }}
              onPointerDown={(e) => startDrag(e, p)}
            >
              <span className="tape tl" />
              <span className="tape br" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url} alt={p.caption ?? ''} loading="lazy" draggable={false} />
              {p.caption && <figcaption className="cap">{p.caption}</figcaption>}

              {isAdmin && !p.seed && (
                <div className="polaActs">
                  <button onClick={() => setCaptionTarget(p)} title="文字を編集">✎</button>
                  <button onClick={() => setDeleteTarget(p)} title="削除">×</button>
                </div>
              )}
            </figure>
          );
        })}
      </div>

      <div className="wallFoot">↑ 写真はドラッグして動かせます</div>

      {uploadOpen && <PhotoUploader onClose={() => setUploadOpen(false)} />}

      {captionTarget && (
        <PromptDialog
          title="キャプション"
          message="空にすると写真の下に何も表示しません"
          label="TEXT"
          defaultValue={captionTarget.caption ?? ''}
          placeholder="例：新宿LOFT / 2026.05"
          onSubmit={saveCaption}
          onClose={() => setCaptionTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="写真を削除"
          message="この写真を削除します。元に戻せません。"
          confirmLabel="削除する"
          danger
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
