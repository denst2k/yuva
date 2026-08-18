'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useRef } from 'react';
import { useAdmin } from './AdminContext';
import { loginAction, type ActionState } from '@/app/actions';

export default function LoginModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(loginAction, {});
  const { refresh, toast } = useAdmin();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!state.ok) return;
    void (async () => {
      await refresh();
      router.refresh();
      toast('ADMIN MODE ON');
      onClose();
    })();
  }, [state.ok, refresh, router, toast, onClose]);

  return (
    <div className="modal on" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mbox" role="dialog" aria-modal="true" aria-label="管理者ログイン">
        <span className="tape tl" />
        <button className="mboxClose" onClick={onClose} aria-label="閉じる">×</button>

        <h4>LOGIN</h4>
        <p className="mboxSub">管理者用。パスワードのみ</p>

        {state.error && <div className="errBox">{state.error}</div>}

        <form action={formAction}>
          <div className="fl2">
            <label htmlFor="pw">PASSWORD</label>
            <input
              ref={inputRef}
              id="pw"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <div className="mact">
            <button type="button" className="pbtn gh" onClick={onClose} style={{ color: '#555', borderColor: '#555' }}>
              CANCEL
            </button>
            <button className="pbtn red" type="submit" disabled={pending}>
              {pending ? '...' : 'LOGIN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
