import React, { useState } from 'react';
import { ArrowUpRight, Check, Loader2, Plus } from 'lucide-react';

interface PillButtonProps {
  label: string;
  activeLabel?: string;
  doneLabel?: string;
  variant?: 'primary' | 'light' | 'ghost' | 'dark';
  icon?: 'arrow' | 'plus' | 'none';
  onAction: () => void | Promise<void>;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  asyncDelayMs?: number;
}

/**
 * Heritage pill button with instant contrast-aware inline loading spinner,
 * aria-busy="true", double-submit lock inside try/finally, and zero hover bounce.
 */
export const PillButton: React.FC<PillButtonProps> = ({
  label,
  activeLabel,
  doneLabel,
  variant = 'primary',
  icon = 'plus',
  onAction,
  disabled = false,
  className = '',
  type = 'button',
  asyncDelayMs = 260,
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (type === 'submit') return; // let form handler execute
    e.stopPropagation();
    if (disabled || status === 'loading') return;
    setStatus('loading');
    try {
      const maybePromise = onAction();
      if (maybePromise && typeof (maybePromise as Promise<void>).then === 'function') {
        await maybePromise;
      } else if (asyncDelayMs > 0) {
        await new Promise((r) => window.setTimeout(r, asyncDelayMs));
      }
      if (doneLabel) {
        setStatus('done');
        window.setTimeout(() => setStatus('idle'), 1200);
      } else {
        setStatus('idle');
      }
    } finally {
      if (!doneLabel) {
        setStatus('idle');
      }
    }
  };

  const displayLabel =
    status === 'loading' ? activeLabel || label : status === 'done' ? doneLabel || label : label;

  return (
    <button
      type={type}
      className={`pill-btn pill-btn--${variant} squircle ${className}`}
      onClick={handleClick}
      disabled={disabled || status === 'loading'}
      aria-busy={status === 'loading'}
    >
      <span className="pill-btn__label">{displayLabel}</span>
      {icon !== 'none' && (
        <span className="pill-btn__circle" aria-hidden="true">
          {status === 'loading' ? (
            <Loader2 size={14} className="spin" />
          ) : status === 'done' ? (
            <Check size={14} />
          ) : icon === 'arrow' ? (
            <ArrowUpRight size={14} />
          ) : (
            <Plus size={14} />
          )}
        </span>
      )}
    </button>
  );
};
