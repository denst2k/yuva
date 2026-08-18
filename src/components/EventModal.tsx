'use client';

import { useActionState, useEffect, useState } from 'react';
import { useAdmin } from './AdminContext';
import { ConfirmDialog } from './Dialog';
import { deleteEventAction, saveEventAction, type ActionState } from '@/app/actions';
import type { EventRow, EventType } from '@/lib/types';

type Props = {
  /** 編集なら既存データ、新規なら null */
  event: EventRow | null;
  /** 新規のときカレンダーから渡ってくる日付 */
  defaultDate?: string;
  onClose: () => void;
  onSaved: () => void;
};

export default function EventModal({ event, defaultDate, onClose, onSaved }: Props) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveEventAction, {});
  const [type, setType] = useState<EventType>(event?.type ?? 'live');
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);
  const { toast } = useAdmin();
  const isLive = type === 'live';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !pending && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, pending]);

  useEffect(() => {
    if (!state.ok) return;
    toast('保存しました');
    onSaved();
  }, [state.ok, toast, onSaved]);

  const remove = async () => {
    if (!event) return;
    setDeleting(true);
    const res = await deleteEventAction(event.id);
    setDeleting(false);
    setConfirmOpen(false);
    if (res.error) {
      setDelError(res.error);
      return;
    }
    toast('削除しました');
    onSaved();
  };

  const busy = pending || deleting;

  return (
    <div className="modal on" onClick={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="mbox wide" role="dialog" aria-modal="true">
        <span className="tape tl" />
        <button className="mboxClose" onClick={onClose} disabled={busy} aria-label="閉じる">×</button>

        <h4>{event ? 'EDIT' : 'ADD EVENT'}</h4>
        <p className="mboxSub">
          {isLive ? 'LIVE を選ぶとライブ情報ページに載ります' : 'カレンダーにだけ載ります'}
        </p>

        {state.error && <div className="errBox">{state.error}</div>}
        {delError && <div className="errBox">{delError}</div>}

        <form action={formAction}>
          {event && <input type="hidden" name="id" value={event.id} />}

          <div className="fgrid">
            <div className="fsec">基本</div>

            <div className="fl2">
              <label htmlFor="event_date">日付 *</label>
              <input
                id="event_date"
                name="event_date"
                type="date"
                required
                defaultValue={event?.event_date ?? defaultDate ?? ''}
              />
            </div>

            <div className="fl2">
              <label htmlFor="type">種別 *</label>
              <select
                id="type"
                name="type"
                value={type}
                onChange={(e) => setType(e.target.value as EventType)}
              >
                <option value="live">LIVE</option>
                <option value="release">RELEASE</option>
                <option value="other">OTHER</option>
              </select>
            </div>

            <div className="fl2 full">
              <label htmlFor="title">タイトル *</label>
              <input
                id="title"
                name="title"
                type="text"
                required
                defaultValue={event?.title ?? ''}
                placeholder={isLive ? 'Yuva pre.「○○○」' : '2nd EP 配信リリース'}
              />
            </div>

            {isLive && (
              <>
                <div className="fsec">会場</div>

                <div className="fl2">
                  <label htmlFor="venue">ライブ会場</label>
                  <input id="venue" name="venue" type="text" defaultValue={event?.venue ?? ''} placeholder="下北沢SHELTER" />
                </div>

                <div className="fl2">
                  <label htmlFor="venue_url">会場のURL</label>
                  <input id="venue_url" name="venue_url" type="url" defaultValue={event?.venue_url ?? ''} />
                </div>

                <div className="fl2 full">
                  <label htmlFor="address">住所</label>
                  <input id="address" name="address" type="text" defaultValue={event?.address ?? ''} placeholder="東京都世田谷区北沢2-6-10" />
                </div>

                <div className="fsec">時間・チケット</div>

                <div className="fl2">
                  <label htmlFor="open_time">OPEN</label>
                  <input id="open_time" name="open_time" type="text" defaultValue={event?.open_time ?? ''} placeholder="18:00" />
                </div>

                <div className="fl2">
                  <label htmlFor="start_time">START</label>
                  <input id="start_time" name="start_time" type="text" defaultValue={event?.start_time ?? ''} placeholder="18:30" />
                </div>

                <div className="fl2">
                  <label htmlFor="ticket_price">料金</label>
                  <input id="ticket_price" name="ticket_price" type="text" defaultValue={event?.ticket_price ?? ''} placeholder="ADV ¥2,500 / DOOR ¥3,000" />
                </div>

                <div className="fl2">
                  <label htmlFor="ticket_url">チケットURL</label>
                  <input id="ticket_url" name="ticket_url" type="url" defaultValue={event?.ticket_url ?? ''} />
                </div>

                <div className="fl2 full">
                  <label htmlFor="ticket_note">チケット備考</label>
                  <input id="ticket_note" name="ticket_note" type="text" defaultValue={event?.ticket_note ?? ''} />
                </div>

                <div className="fsec">ライブ情報ページの中身</div>

                <div className="fl2 full">
                  <label htmlFor="lineup">出演 / 共演</label>
                  <textarea id="lineup" name="lineup" defaultValue={event?.lineup ?? ''} placeholder={'Yuva\n○○○○'} style={{ minHeight: 80 }} />
                  <div className="hint">改行で1組ずつ</div>
                </div>

                <div className="fl2 full">
                  <label htmlFor="description">詳細・告知文</label>
                  <textarea id="description" name="description" defaultValue={event?.description ?? ''} />
                </div>

                <div className="fl2 full">
                  <label htmlFor="flyer_url">フライヤー画像URL</label>
                  <input id="flyer_url" name="flyer_url" type="url" defaultValue={event?.flyer_url ?? ''} />
                  <div className="hint">Supabase の Storage &gt; flyers に上げた公開URL</div>
                </div>
              </>
            )}

            {!isLive && (
              <>
                <div className="fsec">詳細</div>
                <div className="fl2 full">
                  <label htmlFor="description">メモ・告知文</label>
                  <textarea id="description" name="description" defaultValue={event?.description ?? ''} />
                </div>
                <div className="fl2 full">
                  <label htmlFor="ticket_url">関連URL</label>
                  <input id="ticket_url" name="ticket_url" type="url" defaultValue={event?.ticket_url ?? ''} />
                </div>
              </>
            )}

            <div className="fl2 full checkRow">
              <input
                id="published"
                name="published"
                type="checkbox"
                defaultChecked={event?.published ?? true}
              />
              <label htmlFor="published">サイトに公開する（外すと下書き）</label>
            </div>
          </div>

          <div className="mact">
            {event && (
              <button
                type="button"
                className="pbtn gh delBtn"
                onClick={() => setConfirmOpen(true)}
                disabled={busy}
              >
                削除
              </button>
            )}
            <button type="button" className="pbtn gh" onClick={onClose} disabled={busy} style={{ color: '#555', borderColor: '#555' }}>
              CANCEL
            </button>
            <button className="pbtn red" type="submit" disabled={busy}>
              {pending ? 'SAVING...' : '保存する'}
            </button>
          </div>
        </form>
      </div>

      {confirmOpen && event && (
        <ConfirmDialog
          stacked
          title="予定を削除"
          message={`「${event.title}」を削除します。元に戻せません。`}
          confirmLabel="削除する"
          danger
          onConfirm={remove}
          onClose={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}
