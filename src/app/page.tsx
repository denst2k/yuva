import Link from 'next/link';
import Calendar from '@/components/Calendar';
import Cassette from '@/components/Cassette';
import Flyer from '@/components/Flyer';
import Hero from '@/components/Hero';
import Reveal from '@/components/Reveal';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import PhotoWall from '@/components/PhotoWall';
import Ticker from '@/components/Ticker';
import { IMG, LINKS, MEMBERS, SITE, TICKER_A, TICKER_B } from '@/config/site';
import { fetchEvents, splitByDate } from '@/lib/events';
import { fetchPhotos } from '@/lib/photos';
import { fetchTracks } from '@/lib/tracks';

export const revalidate = 60;

export default async function HomePage() {
  const [events, photos, tracks] = await Promise.all([
    fetchEvents(),
    fetchPhotos(),
    fetchTracks(),
  ]);
  const { upcoming } = splitByDate(events);

  return (
    <>
      <SiteHeader />
      <Hero />
      <Ticker items={TICKER_A} />

      {/* ===== PHOTO WALL（旧 PHOTO ＋ THE WALL を統合） ===== */}
      <section id="wall">
        <div id="wallBg" style={{ backgroundImage: `url("${IMG.green}")` }} />
        <div className="wallInner">
          <Reveal className="head">
            <h2>PHOTO</h2>
          </Reveal>
          <Reveal>
            <PhotoWall photos={photos} />
          </Reveal>
        </div>
      </section>

      <Ticker items={TICKER_B} variant="b" />

      {/* ===== MEMBER ===== */}
      <section id="members">
        <Reveal className="head">
          <h2>MEMBER</h2>
        </Reveal>
        <Reveal className="cards">
          {MEMBERS.map((m, i) => (
            <div className="card" key={m.name}>
              <span className="stampNo">NO.0{i + 1}</span>
              <div className="photo">
                <div style={{ backgroundImage: `url('${m.img}')`, backgroundPosition: m.pos }} />
              </div>
              <div className="nm">{m.name}</div>
              <div className="pt">{m.part}</div>
              <div className="bio">{m.bio}</div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ===== MUSIC ===== */}
      <section id="music" style={{ background: 'var(--bg2)' }}>
        <Reveal className="head">
          <h2>MUSIC</h2>
        </Reveal>
        <Reveal>
          <Cassette tracks={tracks} />
        </Reveal>
      </section>

      {/* ===== SCHEDULE ===== */}
      <section id="schedule">
        <Reveal className="head">
          <h2>SCHEDULE</h2>
        </Reveal>

        <Reveal>
          <Calendar events={events} />
        </Reveal>

        <div className="flyers">
          {upcoming.length === 0 ? (
            <div className="noneMsg">NO UPCOMING SHOWS</div>
          ) : (
            upcoming
              .slice(0, 6)
              .map((e, i) => <Flyer key={e.id} event={e} badge={i === 0 ? 'NEXT' : undefined} />)
          )}
        </div>

        <div style={{ marginTop: 34 }}>
          <Link className="pbtn yel" href="/live">
            ライブ情報をすべて見る →
          </Link>
        </div>
      </section>

      {/* ===== STORE ===== */}
      <section id="store">
        <div id="storeBg" style={{ backgroundImage: `url("${IMG.crowd}")` }} />
        <div className="in">
          <Link className="shopTag" href={SITE.storeUrl}>
            <span className="stamp">
              COMING
              <br />
              SOON
            </span>
            <div className="t">STORE</div>
            <div className="s">T-SHIRT / STICKER / TOWEL / CD</div>
          </Link>
        </div>
      </section>

      {/* ===== LINKS ===== */}
      <section id="links">
        <Reveal className="head">
          <h2>LINKS</h2>
        </Reveal>
        <Reveal className="linkGrid">
          {LINKS.map((l) =>
            l.url ? (
              <a
                key={l.name}
                className={`lk ${l.kind}`}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="n">{l.name}</div>
                <div className="c">{l.cat} ↗</div>
              </a>
            ) : (
              <div key={l.name} className={`lk ${l.kind}`} style={{ opacity: 0.45 }}>
                <div className="n">{l.name}</div>
                <div className="c">準備中</div>
              </div>
            ),
          )}
        </Reveal>
      </section>

      <SiteFooter />
    </>
  );
}
