import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Dialog from '../components/Dialog';
import type { DialogVariant } from '../components/Dialog';

type AlertDialogRequest = {
  mode: 'alert' | 'confirm';
  variant: DialogVariant;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  autoCloseMs?: number;
  dismissible: boolean;
};

type ShowAlertInput = {
  variant?: DialogVariant;
  title: string;
  message: string;
  confirmText?: string;
  autoCloseMs?: number;
  dismissible?: boolean;
};

type ShowConfirmInput = {
  variant?: DialogVariant;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
};

type AlertDialogContextValue = {
  showAlert: (input: ShowAlertInput) => Promise<void>;
  showConfirm: (input: ShowConfirmInput) => Promise<boolean>;
};

const AlertDialogContext = createContext<AlertDialogContextValue | undefined>(undefined);
type PendingRequest = { request: AlertDialogRequest; resolve: (value: boolean) => void };

export function AlertDialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<AlertDialogRequest | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const queueRef = useRef<PendingRequest[]>([]);

  const pushOrOpenRequest = useCallback(
    (nextRequest: AlertDialogRequest, resolve: (value: boolean) => void) => {
      if (!resolverRef.current && !request) {
        setRequest(nextRequest);
        resolverRef.current = resolve;
        return;
      }
      queueRef.current.push({ request: nextRequest, resolve });
    },
    [request],
  );

  const closeRequest = useCallback((value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    const next = queueRef.current.shift();
    if (next) {
      setRequest(next.request);
      resolverRef.current = next.resolve;
      return;
    }
    setRequest(null);
  }, []);

  useEffect(() => {
    if (!request || !request.autoCloseMs) return;

    const timer = window.setTimeout(() => {
      closeRequest(true);
    }, request.autoCloseMs);

    return () => window.clearTimeout(timer);
  }, [request, closeRequest]);

  const showAlert = useCallback((input: ShowAlertInput) => {
    return new Promise<void>((resolve) => {
      const variant = input.variant ?? 'info';
      const shouldAllowDismiss = input.dismissible ?? false;

      const nextRequest: AlertDialogRequest = {
        mode: 'alert',
        variant,
        title: input.title,
        message: input.message,
        confirmText: input.confirmText ?? 'OK',
        autoCloseMs: input.autoCloseMs,
        dismissible: shouldAllowDismiss,
      };
      pushOrOpenRequest(nextRequest, () => {
        resolve();
      });
    });
  }, [pushOrOpenRequest]);

  const showConfirm = useCallback((input: ShowConfirmInput) => {
    return new Promise<boolean>((resolve) => {
      const nextRequest: AlertDialogRequest = {
        mode: 'confirm',
        variant: input.variant ?? 'warning',
        title: input.title,
        message: input.message,
        confirmText: input.confirmText ?? 'Confirm',
        cancelText: input.cancelText ?? 'Cancel',
        dismissible: true,
      };
      pushOrOpenRequest(nextRequest, (value: boolean) => {
        resolve(value);
      });
    });
  }, [pushOrOpenRequest]);

  const value = useMemo<AlertDialogContextValue>(
    () => ({
      showAlert,
      showConfirm,
    }),
    [showAlert, showConfirm],
  );

  return (
    <AlertDialogContext.Provider value={value}>
      {children}
      <Dialog
        open={Boolean(request)}
        title={request?.title ?? ''}
        description={request?.message ?? ''}
        variant={request?.variant}
        onClose={() => {
          if (!request?.dismissible) return;
          closeRequest(false);
        }}
        showCloseButton={Boolean(request?.dismissible)}
        closeOnEscape={Boolean(request?.dismissible)}
        closeOnOverlayClick={Boolean(request?.dismissible)}
        actionsAlign="center"
        footer={
          request ? (
            <>
              {request.mode === 'confirm' && (
                <button
                  type="button"
                  onClick={() => closeRequest(false)}
                  className="inline-flex min-w-[110px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {request.cancelText ?? 'Cancel'}
                </button>
              )}
              <button
                type="button"
                onClick={() => closeRequest(true)}
                className={`inline-flex min-w-[110px] items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-105 ${
                  request.variant === 'error'
                    ? 'bg-rose-600'
                    : request.variant === 'warning'
                      ? 'bg-amber-600'
                      : request.variant === 'success'
                        ? 'bg-emerald-600'
                        : 'bg-sky-600'
                }`}
              >
                {request.confirmText}
              </button>
            </>
          ) : null
        }
      />
    </AlertDialogContext.Provider>
  );
}

export function useAlertDialog(): AlertDialogContextValue {
  const context = useContext(AlertDialogContext);
  if (!context) {
    throw new Error('useAlertDialog must be used inside AlertDialogProvider.');
  }
  return context;
}
