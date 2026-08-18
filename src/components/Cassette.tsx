'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminContext';
import { ConfirmDialog } from './Dialog';
import TrackModal from './TrackModal';
import { deleteTrackAction } from '@/app/actions';
import { LINKS } from '@/config/site';
import type { TrackRow } from '@/lib/types';

const fmt = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '--:--';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * 自前ホストの音源を鳴らすカセットプレイヤー。
 * 曲名・経過時間・リールの回転が、実際の再生状態とそのまま連動します。
 */
export default function Cassette({ tracks }: { tracks: TrackRow[] }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TrackRow | null>(null);
  const { isAdmin, toast } = useAdmin();
  const router = useRouter();

  const playable = tracks.filter((t) => t.audio_url);
  const has = playable.length > 0;
  const current = has ? playable[Math.min(idx, playable.length - 1)] : null;
  const releaseName = tracks.find((t) => t.release_name)?.release_name ?? null;
  const nextNo = tracks.length ? Math.max(...tracks.map((t) => t.track_no)) + 1 : 1;

  /* 曲が変わったら読み込み直す */
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !current) return;
    a.load();
    setTime(0);
    if (playing) void a.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !current) return;
    if (a.paused) {
      void a.play().catch(() => toast('再生できませんでした'));
    } else {
      a.pause();
    }
  };

  const step = (d: number) => {
    if (!has) return;
    setIdx((i) => (i + d + playable.length) % playable.length);
    setPlaying(true);
  };

  const seekTo = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current;
    if (!a || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteTrackAction(deleteTarget.id);
    setDeleteTarget(null);
    if (res.error) return toast(res.error);
    toast('削除しました');
    router.refresh();
  };

  const dsp = LINKS.filter((l) => l.kind === 'mus' && l.url);
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className="cassetteWrap">
      <div className="cassette">
        <div className="lbl">
          <div className="t">{current ? current.title : 'NO TRACKS'}</div>
          <div className="s">
            {releaseName ? `${releaseName} / ` : ''}
            {fmt(time)} / {fmt(duration)}
          </div>
        </div>

        <div className="reels">
          <div className="tapeLine" />
          <div className={`reel${playing ? ' spin' : ''}`} />
          <div className={`reel${playing ? ' spin' : ''}`} />
        </div>

        {/* シークバー */}
        <div className="seekBar" onClick={seekTo} role="slider" aria-label="再生位置" aria-valuenow={Math.round(pct)} tabIndex={0}>
          <div className="seekFill" style={{ width: `${pct}%` }} />
        </div>

        <div className="ctrls">
          <button onClick={() => step(-1)} disabled={!has} aria-label="前の曲">⏮</button>
          <button
            className={playing ? 'on' : ''}
            onClick={toggle}
            disabled={!has}
            aria-label={playing ? '停止' : '再生'}
          >
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => step(1)} disabled={!has} aria-label="次の曲">⏭</button>
        </div>

        <div className="nowPlay">
          {playing && current ? `▶ NOW PLAYING : ${current.title}` : '— STOPPED —'}
        </div>

        <audio
          ref={audioRef}
          src={current?.audio_url ?? undefined}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={() => {
            if (idx < playable.length - 1) step(1);
            else setPlaying(false);
          }}
        />
      </div>

      <div>
        {tracks.length > 0 ? (
          <ul className="setlist">
            {tracks.map((t) => {
              const pi = playable.findIndex((p) => p.id === t.id);
              const isCurrent = current?.id === t.id;
              return (
                <li
                  key={t.id}
                  className={`${isCurrent && playing ? 'on' : ''}${t.audio_url ? '' : ' noAudio'}`}
                  onClick={() => {
                    if (pi < 0) return toast('この曲は音源が未登録です');
                    setIdx(pi);
                    setPlaying(true);
                  }}
                >
                  <span className="n">{String(t.track_no).padStart(2, '0')}</span>
                  <span className="t">{t.title}</span>
                  <span>{t.duration ?? '--:--'}</span>
                  {isAdmin && (
                    <button
                      className="miniBtn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(t);
                      }}
                    >
                      DEL
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="noneMsg" style={{ padding: '30px 0' }}>NO TRACKS YET</div>
        )}

        {dsp.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 22, flexWrap: 'wrap' }}>
            {dsp.map((l) => (
              <a key={l.name} className="pbtn" href={l.url} target="_blank" rel="noopener noreferrer">
                {l.name}
              </a>
            ))}
          </div>
        )}

        {isAdmin && (
          <div style={{ marginTop: 18 }}>
            <button className="pbtn red" onClick={() => setAddOpen(true)}>
              ＋ 楽曲を追加
            </button>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="楽曲を削除"
          message={`「${deleteTarget.title}」と、アップロードした音源を削除します。`}
          confirmLabel="削除する"
          danger
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {addOpen && (
        <TrackModal
          nextNo={nextNo}
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setAddOpen(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
