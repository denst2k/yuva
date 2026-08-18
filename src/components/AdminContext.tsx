'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

type Ctx = {
  /** 管理者としてログインしているか */
  isAdmin: boolean;
  /** 判定が終わるまで true（ボタンのちらつき防止） */
  loading: boolean;
  /** ログイン/ログアウト後に呼ぶと状態を取り直します */
  refresh: () => Promise<void>;
  toast: (message: string) => void;
};

const AdminCtx = createContext<Ctx>({
  isAdmin: false,
  loading: true,
  refresh: async () => {},
  toast: () => {},
});

export const useAdmin = () => useContext(AdminCtx);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/session', { cache: 'no-store' });
      const json = (await res.json()) as { admin: boolean };
      setIsAdmin(Boolean(json.admin));
    } catch {
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toast = useCallback((message: string) => {
    setMsg(message);
    window.setTimeout(() => setMsg(null), 2400);
  }, []);

  return (
    <AdminCtx.Provider value={{ isAdmin, loading, refresh, toast }}>
      {children}
      <div className={`toast${msg ? ' on' : ''}`}>{msg}</div>
    </AdminCtx.Provider>
  );
}
