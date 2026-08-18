import type { Metadata } from 'next';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { IMG } from '@/config/site';

export const metadata: Metadata = {
  title: 'STORE',
  description: 'Yuva のグッズストア。準備中です。',
};

const GOODS = [
  { ic: '👕', nm: 'T-SHIRT', pr: 'T.B.A.' },
  { ic: '🩹', nm: 'STICKER', pr: 'T.B.A.' },
  { ic: '🧣', nm: 'TOWEL', pr: 'T.B.A.' },
  { ic: '💿', nm: 'CD / EP', pr: 'T.B.A.' },
];

export default function StorePage() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <section id="store" style={{ overflow: 'hidden' }}>
          <div id="storeBg" style={{ backgroundImage: `url("${IMG.crowd}")` }} />
          <div className="in">
            <div className="crumb" style={{ textAlign: 'left' }}>
              <Link href="/">HOME</Link> / STORE
            </div>

            <div className="shopTag" style={{ cursor: 'default' }}>
              <span className="stamp">
                COMING
                <br />
                SOON
              </span>
              <div className="t">STORE</div>
              <div className="s">T-SHIRT / STICKER / TOWEL / CD</div>
            </div>

            <p style={{ marginTop: 40, color: 'var(--dim)', lineHeight: 2.1, fontSize: 14 }}>
              オンラインストアは現在準備中です。
              <br />
              グッズはライブ会場の物販でお求めいただけます。
            </p>

            <div className="linkGrid" style={{ marginTop: 46, textAlign: 'center' }}>
              {GOODS.map((g) => (
                <div className="lk" key={g.nm} style={{ opacity: 0.55, cursor: 'default' }}>
                  <div style={{ fontSize: 30, marginBottom: 6 }}>{g.ic}</div>
                  <div className="n">{g.nm}</div>
                  <div className="c">{g.pr}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 46 }}>
              <Link className="pbtn gh" href="/">
                ← HOME
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
