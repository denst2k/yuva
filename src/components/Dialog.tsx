'use client';

import { useEffect, useRef, useState } from 'react';

type Base = {
  title: string;
  /** 説明文。省略可 */
  message?: string;
  onClose: () => void;
  /** 他のモーダルの上に重ねるとき */
  stacked?: boolean;
};

/* ------------------------------------------------------------------
   確認ダイアログ（削除確認など）
------------------------------------------------------------------ */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'OK',
  danger = false,
  onConfirm,
  onClose,
  stacked = false,
}: Base & { confirmLabel?: string; danger?: boolean; onConfirm: () => void | Promise<void> }) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`modal on${stacked ? ' stacked' : ''}`}
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div className="mbox narrow" role="dialog" aria-modal="true">
        <span className="tape tl" />
        <h4>{title}</h4>
        {message && <p className="dialogText">{message}</p>}
        <div className="mact">
          <button
            type="button"
            className="pbtn gh"
            onClick={onClose}
            disabled={busy}
            style={{ color: '#555', borderColor: '#555' }}
          >
            キャンセル
          </button>
          <button className={`pbtn ${danger ? 'red' : 'yel'}`} onClick={run} disabled={busy}>
            {busy ? '...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   1行入力ダイアログ（キャプション編集など）
------------------------------------------------------------------ */
export function PromptDialog({
  title,
  message,
  label,
  defaultValue = '',
  placeholder,
  onSubmit,
  onClose,
  stacked = false,
}: Base & {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  onSubmit: (value: string) => void | Promise<void>;
}) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit(value);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`modal on${stacked ? ' stacked' : ''}`}
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div className="mbox narrow" role="dialog" aria-modal="true">
        <span className="tape tl" />
        <button className="mboxClose" onClick={onClose} disabled={busy} aria-label="閉じる">×</button>
        <h4>{title}</h4>
        {message && <p className="mboxSub">{message}</p>}

        <form onSubmit={run}>
          <div className="fl2">
            <label htmlFor="promptValue">{label}</label>
            <input
              ref={inputRef}
              id="promptValue"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
            />
          </div>
          <div className="mact">
            <button
              type="button"
              className="pbtn gh"
              onClick={onClose}
              disabled={busy}
              style={{ color: '#555', borderColor: '#555' }}
            >
              キャンセル
            </button>
            <button className="pbtn red" type="submit" disabled={busy}>
              {busy ? '...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
