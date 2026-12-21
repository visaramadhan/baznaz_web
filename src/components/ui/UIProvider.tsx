'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ConfirmOptions {
  title?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ConfirmState extends ConfirmOptions {
  message: string;
  resolve: (value: boolean) => void;
}

// Module-level handlers so any component can show UI without extra hooks.
let pushToast: ((message: string, type: ToastType) => void) | null = null;
let pushConfirm: ((message: string, options?: ConfirmOptions) => Promise<boolean>) | null = null;

export function toast(message: string, type: ToastType = 'info') {
  if (!pushToast) {
    console.warn('[toast]', type, message);
    return;
  }
  pushToast(message, type);
}

export function confirmDialog(message: string, options?: ConfirmOptions): Promise<boolean> {
  if (!pushConfirm) {
    console.warn('[confirm]', message);
    return Promise.resolve(false);
  }
  return pushConfirm(message, options);
}

const TOAST_STYLE: Record<ToastType, { wrapper: string; icon: string }> = {
  success: { wrapper: 'border-green-200 bg-green-50 text-green-800', icon: 'text-green-600' },
  error: { wrapper: 'border-red-200 bg-red-50 text-red-800', icon: 'text-red-600' },
  warning: { wrapper: 'border-amber-200 bg-amber-50 text-amber-800', icon: 'text-amber-600' },
  info: { wrapper: 'border-blue-200 bg-blue-50 text-blue-800', icon: 'text-blue-600' },
};

function ToastIcon({ type, className }: { type: ToastType; className?: string }) {
  if (type === 'success') return <CheckCircle2 className={className} />;
  if (type === 'error') return <XCircle className={className} />;
  if (type === 'warning') return <AlertTriangle className={className} />;
  return <Info className={className} />;
}

export default function UIProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const idRef = useRef(0);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastFn = useCallback(
    (message: string, type: ToastType) => {
      const id = ++idRef.current;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  const confirmFn = useCallback((message: string, options?: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ message, resolve, ...options });
    });
  }, []);

  useEffect(() => {
    pushToast = toastFn;
    pushConfirm = confirmFn;
    return () => {
      pushToast = null;
      pushConfirm = null;
    };
  }, [toastFn, confirmFn]);

  function closeConfirm(result: boolean) {
    if (!confirmState) return;
    confirmState.resolve(result);
    setConfirmState(null);
  }

  return (
    <>
      {children}

      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const style = TOAST_STYLE[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${style.wrapper}`}
            >
              <ToastIcon type={t.type} className={`h-5 w-5 shrink-0 ${style.icon}`} />
              <span className="flex-1 text-sm font-medium whitespace-pre-line">{t.message}</span>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="shrink-0 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirm dialog */}
      {confirmState && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">{confirmState.title || 'Konfirmasi'}</h3>
            <p className="mt-2 text-sm text-gray-600 whitespace-pre-line">{confirmState.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
              >
                {confirmState.cancelText || 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${
                  confirmState.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {confirmState.confirmText || 'Ya'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
