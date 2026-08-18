import { IMG, LOGO, SITE, STICKERS } from '@/config/site';

/** ステッカーは飾りです（ドラッグはPHOTO WALL側に持たせています） */
export default function Hero() {
  return (
    <div id="hero">
      <div id="heroBg" style={{ backgroundImage: `url("${IMG.greenV}")` }} />
      <div className="heroCenter">
        <div className="logoCard">
          <span className="tape tl" />
          <span className="tape br" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO.teal} alt="Yuva" />
        </div>
        <div className="heroTag">{SITE.tagline}</div>
        <div className="heroNote">{SITE.note}</div>
      </div>

      {STICKERS.map((s) => (
        <div key={s.text} className={`sticker ${s.cls}`} style={s.style}>
          {s.text}
        </div>
      ))}
    </div>
  );
}
