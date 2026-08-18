'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAdmin } from './AdminContext';
import EventModal from './EventModal';
import { DOW, MON, pad } from '@/lib/format';
import type { EventRow } from '@/lib/types';

type Props = {
  events: EventRow[];
  /** 初期表示月 (YYYY-MM-DD)。省略時は今月 */
  initialDate?: string;
};

type Editing =
  | { mode: 'new'; date: string }
  | { mode: 'edit'; event: EventRow }
  | null;

export default function Calendar({ events, initialDate }: Props) {
  const { isAdmin, toast } = useAdmin();
  const router = useRouter();

  const base = initialDate ? new Date(`${initialDate}T00:00:00`) : new Date();
  const [year, setYear] = useState(base.getFullYear());
  const [month, setMonth] = useState(base.getMonth()); // 0-11
  const [editing, setEditing] = useState<Editing>(null);

  /** ログイン中は非公開の予定も混ぜて表示します */
  const [adminEvents, setAdminEvents] = useState<EventRow[] | null>(null);

  const loadAdminEvents = useCallback(async () => {
    if (!isAdmin) return setAdminEvents(null);
    try {
      const res = await fetch('/api/admin/events', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as { events: EventRow[] };
      setAdminEvents(json.events);
    } catch {
      /* 取れなければ公開ぶんだけ出す */
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminEvents();
  }, [loadAdminEvents]);

  const list = adminEvents ?? events;

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }, []);

  const byDate = useMemo(() => {
    const m = new Map<string, EventRow[]>();
    list.forEach((e) => {
      const arr = m.get(e.event_date) ?? [];
      arr.push(e);
      m.set(e.event_date, arr);
    });
    return m;
  }, [list]);

  const shift = (d: number) => {
    const nd = new Date(year, month + d, 1);
    setYear(nd.getFullYear());
    setMonth(nd.getMonth());
  };
  const goToday = () => {
    const d = new Date();
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const trailing = (7 - ((firstDow + daysInMonth) % 7)) % 7;

  const afterSave = () => {
    setEditing(null);
    void loadAdminEvents();
    router.refresh();
  };

  const clickEvent = (ev: EventRow) => {
    if (isAdmin) setEditing({ mode: 'edit', event: ev });
    else if (ev.type === 'live') router.push(`/live/${ev.id}`);
    else toast(`${ev.title}${ev.venue ? ` @ ${ev.venue}` : ''}`);
  };

  const clickDate = (dateStr: string) => {
    if (isAdmin) setEditing({ mode: 'new', date: dateStr });
  };

  return (
    <div className={isAdmin ? 'calAdmin' : undefined}>
      <div className="calBar">
        <div className="calNavG">
          <button className="mBtn" onClick={() => shift(-1)} aria-label="前の月">&lt;</button>
          <div className="mLabel">{MON[month]} {year}</div>
          <button className="mBtn" onClick={() => shift(1)} aria-label="次の月">&gt;</button>
          <button className="mBtn wide" onClick={goToday}>TODAY</button>
        </div>

        {isAdmin && (
          <div className="admBar">
            <button
              className="pbtn red"
              onClick={() => setEditing({ mode: 'new', date: `${year}-${pad(month + 1)}-01` })}
            >
              ＋ 予定を追加
            </button>
            <span className="wallHint">日付をクリックでもその日で追加できます</span>
          </div>
        )}
      </div>

      <div className="grid7">
        {DOW.map((d, i) => (
          <div key={d} className={`dw s${i}`}>{d}</div>
        ))}
      </div>

      <div className="grid7" style={{ marginTop: 3 }}>
        {Array.from({ length: firstDow }, (_, i) => (
          <div key={`p${i}`} className="cel pad">
            <span className="n">{prevMonthDays - firstDow + 1 + i}</span>
          </div>
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const ds = `${year}-${pad(month + 1)}-${pad(day)}`;
          const dayEvents = byDate.get(ds) ?? [];
          return (
            <div
              key={ds}
              className={`cel${ds === todayStr ? ' tdy' : ''}`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('.chip')) return;
                clickDate(ds);
              }}
            >
              <span className="n">{day}</span>
              {dayEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className={`chip ${ev.type}${ev.published ? '' : ' draft'}`}
                  title={`${ev.title}${ev.venue ? ` @ ${ev.venue}` : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    clickEvent(ev);
                  }}
                >
                  {ev.published ? '' : '□ '}
                  {ev.title}
                </button>
              ))}
            </div>
          );
        })}

        {Array.from({ length: trailing }, (_, i) => (
          <div key={`n${i}`} className="cel pad">
            <span className="n">{i + 1}</span>
          </div>
        ))}
      </div>

      {editing && (
        <EventModal
          event={editing.mode === 'edit' ? editing.event : null}
          defaultDate={editing.mode === 'new' ? editing.date : undefined}
          onClose={() => setEditing(null)}
          onSaved={afterSave}
        />
      )}
    </div>
  );
}
