import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, CircleX, Info, X } from 'lucide-react';

export type DialogVariant = 'success' | 'error' | 'info' | 'warning';

type DialogProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  footer?: ReactNode;
  children?: ReactNode;
  variant?: DialogVariant;
  icon?: ReactNode;
  showCloseButton?: boolean;
  actionsAlign?: 'start' | 'center' | 'end';
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
};

const alertStyles: Record<DialogVariant, { iconWrap: string; icon: string }> = {
  success: {
    iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    icon: 'text-emerald-600',
  },
  error: {
    iconWrap: 'bg-rose-50 text-rose-600 ring-rose-100',
    icon: 'text-rose-600',
  },
  info: {
    iconWrap: 'bg-sky-50 text-sky-600 ring-sky-100',
    icon: 'text-sky-600',
  },
  warning: {
    iconWrap: 'bg-amber-50 text-amber-700 ring-amber-100',
    icon: 'text-amber-700',
  },
};

function getDefaultIcon(variant: DialogVariant): ReactNode {
  if (variant === 'success') return <CircleCheck className={`h-10 w-10 ${alertStyles.success.icon}`} aria-hidden="true" />;
  if (variant === 'error') return <CircleX className={`h-10 w-10 ${alertStyles.error.icon}`} aria-hidden="true" />;
  if (variant === 'warning') return <CircleAlert className={`h-10 w-10 ${alertStyles.warning.icon}`} aria-hidden="true" />;
  return <Info className={`h-10 w-10 ${alertStyles.info.icon}`} aria-hidden="true" />;
}

function Dialog({
  open,
  title,
  description,
  onClose,
  footer,
  children,
  variant,
  icon,
  showCloseButton = true,
  actionsAlign = 'end',
  closeOnOverlayClick = true,
  closeOnEscape = true,
}: DialogProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscape) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !contentRef.current) return;
      const focusable = contentRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !contentRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    const focusable = contentRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, closeOnEscape]);

  if (!open) return null;

  const footerAlignClass =
    actionsAlign === 'center' ? 'justify-center' : actionsAlign === 'start' ? 'justify-start' : 'justify-end';
  const isAlertLike = Boolean(variant);
  const renderedIcon = variant ? (icon ?? getDefaultIcon(variant)) : icon;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (closeOnOverlayClick) onClose();
      }}
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full rounded-[1.25rem] border bg-[var(--surface)] p-6 shadow-[0_20px_55px_rgba(2,6,23,0.35)] ${
          isAlertLike ? 'max-w-[28rem] border-slate-200 text-center' : 'max-w-md border-[var(--stroke)] text-left'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {renderedIcon && (
          <div className={`mx-auto mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full ring-8 ${variant ? alertStyles[variant].iconWrap : 'bg-slate-100 ring-slate-100'}`}>
            {renderedIcon}
          </div>
        )}

        <div className={isAlertLike ? '' : 'mb-4'}>
          <h3 className={`text-xl font-bold leading-tight ${isAlertLike ? 'text-slate-900' : 'text-[var(--text)]'}`}>{title}</h3>
          {description && (
            <p className={`mt-2 text-sm ${isAlertLike ? 'text-slate-600' : 'text-[var(--muted)]'}`}>{description}</p>
          )}
        </div>

        {children && <div className="mt-4">{children}</div>}

        {footer && <div className={`mt-6 flex items-center gap-2 ${footerAlignClass}`}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export default Dialog;
