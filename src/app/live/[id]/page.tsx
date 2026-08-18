import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { fetchEvent, todayISO } from '@/lib/events';
import { dateParts } from '@/lib/format';

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const ev = await fetchEvent(id);
  if (!ev) return { title: 'NOT FOUND' };
  return {
    title: ev.title,
    description: [ev.event_date, ev.venue, ev.title].filter(Boolean).join(' / '),
  };
}

export default async function LiveDetailPage({ params }: Props) {
  const { id } = await params;
  const ev = await fetchEvent(id);
  if (!ev || !ev.published) notFound();

  const d = dateParts(ev.event_date);
  const isPast = ev.event_date < todayISO();

  const rows: Array<[string, React.ReactNode]> = [];
  rows.push(['DATE', `${ev.event_date.replaceAll('-', '.')} (${d.dowJa})`]);
  if (ev.venue) {
    rows.push([
      'VENUE',
      ev.venue_url ? (
        <a href={ev.venue_url} target="_blank" rel="noopener noreferrer">
          {ev.venue} ↗
        </a>
      ) : (
        ev.venue
      ),
    ]);
  }
  if (ev.address) rows.push(['ADDRESS', ev.address]);
  if (ev.open_time || ev.start_time) {
    rows.push([
      'TIME',
      [ev.open_time && `OPEN ${ev.open_time}`, ev.start_time && `START ${ev.start_time}`]
        .filter(Boolean)
        .join(' / '),
    ]);
  }
  if (ev.lineup) rows.push(['ACT', ev.lineup]);
  if (ev.ticket_price) rows.push(['TICKET', ev.ticket_price]);
  if (ev.ticket_note) rows.push(['NOTE', ev.ticket_note]);

  return (
    <>
      <SiteHeader />
      <main className="page">
        <section>
          <div className="crumb">
            <Link href="/">HOME</Link> / <Link href="/live">LIVE</Link> / {ev.event_date}
          </div>

          <div className="liveDetail">
            <aside className="detailFlyer">
              <span className="tape tl" />
              <div className="big">{d.md}</div>
              <div className="dowJ">
                {d.dow} / {d.year}
              </div>
              {ev.flyer_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ev.flyer_url} alt={`${ev.title} フライヤー`} />
              )}
            </aside>

            <div className="detailBody">
              {isPast && (
                <div className="crumb" style={{ color: 'var(--red)' }}>
                  ※ 終了したライブです
                </div>
              )}
              <h1>{ev.title}</h1>

              <ul className="spec">
                {rows.map(([k, v]) => (
                  <li key={k}>
                    <span className="k">{k}</span>
                    <span className="v">{v}</span>
                  </li>
                ))}
              </ul>

              {ev.description && <div className="detailText">{ev.description}</div>}

              <div style={{ display: 'flex', gap: 10, marginTop: 30, flexWrap: 'wrap' }}>
                {ev.ticket_url && !isPast && (
                  <a className="pbtn red" href={ev.ticket_url} target="_blank" rel="noopener noreferrer">
                    チケットを買う ↗
                  </a>
                )}
                <Link className="pbtn gh" href="/live">
                  ← ライブ情報一覧
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
