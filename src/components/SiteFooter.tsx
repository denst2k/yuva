import { LOGO, SITE } from '@/config/site';

export default function SiteFooter() {
  return (
    <footer className="site">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="fl" src={LOGO.teal} alt="Yuva" />
      <div className="fm">
        © {new Date().getFullYear()} {SITE.name}
        <br />
        BOOKING / CONTACT : <a href={`mailto:${SITE.contact}`}>{SITE.contact}</a>
      </div>
    </footer>
  );
}
