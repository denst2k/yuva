import type { Metadata } from 'next';
import Link from 'next/link';
import Flyer from '@/components/Flyer';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { fetchLives, splitByDate } from '@/lib/events';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'LIVE',
  description: 'Yuva のライブ情報一覧。',
};

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function LiveIndexPage({ searchParams }: Props) {
  const { tab } = await searchParams;
  const showPast = tab === 'past';

  const lives = await fetchLives();
  const { upcoming, past } = splitByDate(lives);
  const list = showPast ? past : upcoming;

  return (
    <>
      <SiteHeader />
      <main className="page">
        <section>
          <div className="crumb">
            <Link href="/">HOME</Link> / LIVE
          </div>
          <div className="head">
            <h1>LIVE</h1>
          </div>

          <div className="liveTabs">
            <Link className={`pbtn${showPast ? ' gh' : ' red'}`} href="/live">
              UPCOMING ({upcoming.length})
            </Link>
            <Link className={`pbtn${showPast ? ' red' : ' gh'}`} href="/live?tab=past">
              PAST ({past.length})
            </Link>
          </div>

          <div className="flyers" style={{ marginTop: 0 }}>
            {list.length === 0 ? (
              <div className="noneMsg">
                {showPast ? 'NO PAST SHOWS' : 'NO UPCOMING SHOWS'}
              </div>
            ) : (
              list.map((e, i) => (
                <Flyer
                  key={e.id}
                  event={e}
                  past={showPast}
                  badge={!showPast && i === 0 ? 'NEXT' : undefined}
                />
              ))
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
