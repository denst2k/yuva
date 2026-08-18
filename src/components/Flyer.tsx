import Link from 'next/link';
import { dateParts, timeLine } from '@/lib/format';
import type { EventRow } from '@/lib/types';

type Props = {
  event: EventRow;
  badge?: string;
  past?: boolean;
};

export default function Flyer({ event, badge, past = false }: Props) {
  const d = dateParts(event.event_date);
  const time = timeLine(event.open_time, event.start_time);
  const isLive = event.type === 'live';

  return (
    <article className={`flyer${past ? ' past' : ''}`}>
      <span className="tape tl" />
      {badge && <span className="badge">{badge}</span>}
      <div className="big">{d.md}</div>
      <div className="dowJ">{d.dow} / {d.year}</div>
      <div className="tt">{event.title}</div>
      <div className="vv">
        {event.venue && <>📍 {event.venue}<br /></>}
        {time && <>🕘 {time}<br /></>}
        {event.ticket_price && <>🎟 {event.ticket_price}</>}
      </div>
      <div className="actions">
        {isLive && (
          <Link className="go ghost" href={`/live/${event.id}`}>
            DETAIL →
          </Link>
        )}
        {event.ticket_url ? (
          <a className="go" href={event.ticket_url} target="_blank" rel="noopener noreferrer">
            TICKET ↗
          </a>
        ) : (
          isLive && <span className="go">TICKET T.B.A.</span>
        )}
      </div>
    </article>
  );
}
