import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <section style={{ textAlign: 'center' }}>
          <div className="head">
            <h1>404</h1>
          </div>
          <p style={{ color: 'var(--dim)', marginBottom: 30 }}>
            ページが見つかりませんでした。
          </p>
          <Link className="pbtn red" href="/">
            ← HOME
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
