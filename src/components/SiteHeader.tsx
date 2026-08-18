'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAdmin } from './AdminContext';
import LoginModal from './LoginModal';
import { logoutInPlaceAction } from '@/app/actions';
import { LOGO, NAV } from '@/config/site';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const { isAdmin, loading, refresh, toast } = useAdmin();
  const router = useRouter();

  const logout = async () => {
    await logoutInPlaceAction();
    await refresh();
    router.refresh();
    toast('LOGGED OUT');
  };

  return (
    <>
      <header className="site">
        {/* --- 左 : ロゴ ＋ ナビ --- */}
        <div className="hLeft">
          <Link href="/" className="brand" aria-label="Yuva ホーム">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO.black} alt="Yuva" />
          </Link>

          <nav className={`site${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* --- 右 : ログイン系 --- */}
        {/*
          判定中は「未ログイン」の見た目のままにしています。
          ほとんどの訪問者は未ログインなので、これだとボタンがチラつきません。
        */}
        <div className="hRight">
          {isAdmin && !loading ? (
            <>
              <span className="adminBadge">ADMIN</span>
              <button className="authBtn ghost" onClick={logout}>
                LOGOUT
              </button>
            </>
          ) : (
            <>
              <button className="authBtn" onClick={() => setLoginOpen(true)}>
                LOGIN
              </button>
              <button className="authBtn ghost" onClick={() => toast('サインアップは準備中です')}>
                SIGNUP
              </button>
            </>
          )}

          <button
            className="menuBtn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
          >
            {menuOpen ? 'CLOSE' : 'MENU'}
          </button>
        </div>
      </header>

      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </>
  );
}
