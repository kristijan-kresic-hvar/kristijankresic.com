'use client';

import { useRef, useState } from 'react';
import { Check } from './icons';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  /** The pending return to idle: a second press starts its own wait, so the first may not cut it short. */
  const back = useRef<number | undefined>(undefined);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
    window.clearTimeout(back.current);
    back.current = window.setTimeout(() => setState('idle'), 1800);
  }

  return (
    <button type="button" onClick={() => void copy()} aria-live="polite" data-state={state} className="btn-secondary">
      {state === 'copied' && <Check className="check" />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select to copy' : label}
    </button>
  );
}
