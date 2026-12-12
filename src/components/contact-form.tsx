'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type SubmitEvent } from 'react';
import { PROFILE } from '@/content/profile';

const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_URL ?? '/api/contact';

const FIELD_ERRORS: Record<string, string> = {
  name: 'Add your name.',
  intent: 'Pick one of the two.',
  email: 'Add a full email address, such as name@example.com.',
  message: 'Write a few words about what you need.',
};

const INTENTS = [
  { value: 'hire', label: 'hiring for a role' },
  { value: 'project', label: 'starting a project' },
];
/** The longest choice's length: on a phone at a large text size the choice's text is sized to fit it (globals.css, .cf-pick). */
const PICK_LEN = { '--pick-len': Math.max(...INTENTS.map((i) => i.label.length)) } as CSSProperties;

type State = { step: 'idle' | 'sending' } | { step: 'sent'; name: string; email: string; height: number } | { step: 'failed'; limited: boolean };

/**
 * The contact form, written as a sentence with blanks. Without JavaScript it is a plain form post
 * to the contact service, which redirects to /thanks/; with it, it sends JSON and stays in place.
 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [state, setState] = useState<State>({ step: 'idle' });
  const [invalid, setInvalid] = useState<string[]>([]);
  const onThanks = ['/thanks', '/thanks/'].includes(usePathname());

  // Native validation bubbles are the no-JS fallback; with JS the errors sit under the blanks.
  useEffect(() => {
    if (form.current) form.current.noValidate = true;
  }, []);

  useEffect(() => {
    if (state.step === 'sent') done.current?.focus();
  }, [state.step]);

  function showInvalid(names: string[]) {
    setInvalid(names);
    form.current?.querySelector<HTMLElement>(`[name="${names[0] ?? ''}"]`)?.focus();
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step === 'sending') return;
    const el = event.currentTarget;
    const local = Array.from(el.querySelectorAll<HTMLInputElement>(':invalid'), (f) => f.name);
    if (local.length) {
      showInvalid(local);
      return;
    }

    const data = Object.fromEntries(new FormData(el)) as Record<string, string>;
    setInvalid([]);
    setState({ step: 'sending' });
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        // The confirmation keeps the form's height so nothing below it moves.
        setState({ step: 'sent', name: data.name ?? '', email: data.email ?? '', height: el.offsetHeight });
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { fields?: string[] };
      if (res.status === 400 && body.fields?.length) {
        setState({ step: 'idle' });
        showInvalid(body.fields);
        return;
      }
      setState({ step: 'failed', limited: res.status === 429 });
    } catch {
      setState({ step: 'failed', limited: false });
    }
  }

  // /thanks/ already confirms a sent message; inviting another one there reads as a reset.
  if (onThanks) return null;

  if (state.step === 'sent') {
    return (
      <div id="message" className="cf cf-done lg:col-span-5 lg:col-start-8" style={{ minHeight: state.height }}>
        {/* A ringed check, in the manner of the case-study markers: the ring draws, then the tick. */}
        <svg className="cf-check" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" pathLength={1} />
          <path d="M10 16.5l4.2 4.2L22.5 12" pathLength={1} />
        </svg>
        <h3 ref={done} tabIndex={-1} className="cf-say cf-thanks">
          Thanks, {state.name.trim().split(/\s+/)[0]}. Your message is with me.
        </h3>
        <p className="mt-3 max-w-[48ch] text-text-body">
          I will reply to {state.email}, usually the same day.
        </p>
      </div>
    );
  }

  const sending = state.step === 'sending';
  const blankProps = (name: string) => ({
    name,
    'aria-invalid': invalid.includes(name) || undefined,
    'aria-describedby': invalid.includes(name) ? `cf-${name}-error` : undefined,
  });

  return (
    <form id="message" ref={form} action={ENDPOINT} method="post" onSubmit={(e) => void submit(e)} className="cf lg:col-span-5 lg:col-start-8" aria-labelledby="cf-title">
      <h3 id="cf-title" className="sr-only">
        Send a message
      </h3>
      {/* The parts are spans so a phone can stack them as labelled fields; on wider screens they read as one sentence. */}
      <p className="cf-say">
        <span className="cf-intro">Or write it here.</span>{' '}
        <span className="cf-part">
          <label id="cf-name-lead" htmlFor="cf-name">
            I&rsquo;m
          </label>{' '}
          <input
            id="cf-name"
            className="cf-blank"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="your name"
            aria-label="your name"
            aria-labelledby="cf-name-lead cf-name"
            {...blankProps('name')}
          />
        </span>{' '}
        <span className="cf-part">
          <label htmlFor="cf-intent">and I&rsquo;m</label>{' '}
          <select id="cf-intent" className="cf-blank cf-pick" style={PICK_LEN} aria-label="What it is about" defaultValue="hire" {...blankProps('intent')}>
            {INTENTS.map((i) => (
              <option key={i.value} value={i.value}>
                {i.label}
              </option>
            ))}
          </select>
          {/* The space shares the stop's text node: split apart they measure a hair wider and move the desktop sentence. */}
          <span className="cf-stop">. </span>
        </span>
        <span className="cf-part">
          <label id="cf-email-lead" htmlFor="cf-email">
            Reach me at
          </label>{' '}
          <input
            id="cf-email"
            className="cf-blank"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            placeholder="your email"
            aria-label="your email"
            aria-labelledby="cf-email-lead cf-email"
            {...blankProps('email')}
          />
          <span className="cf-stop">.</span>
        </span>
        {/* One alert per blank, rendered once: below the sentence it reads as a list; on a phone the
            sentence's grid puts each one in the row under its own blank (rows 3, 5, 7). */}
        {['name', 'intent', 'email'].map((name, i) => (
          <span key={name} role="alert" className="cf-errors" style={{ gridRow: 3 + 2 * i }}>
            {invalid.includes(name) && <span id={`cf-${name}-error`}>{FIELD_ERRORS[name]}</span>}
          </span>
        ))}
      </p>
      <label htmlFor="cf-message" className="cf-ask">
        What do you need?
      </label>
      <textarea id="cf-message" className="cf-note" rows={4} required maxLength={5000} {...blankProps('message')} />
      <div role="alert" className="cf-errors">
        {invalid.includes('message') && <p id="cf-message-error">{FIELD_ERRORS.message}</p>}
      </div>
      {/* Honeypot: people never see or reach it; bots that fill every field get a quiet 200. */}
      <div className="cf-trap" aria-hidden="true">
        <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <button type="submit" className="btn-primary cf-send" aria-disabled={sending || undefined}>
        {sending ? 'Sending…' : 'Send message'}
      </button>
      <div role="status" className="cf-failed">
        {state.step === 'failed' && (
          <p>
            {state.limited ? 'That is more messages than I accept from one connection in an hour.' : 'Your message did not go through.'} What you wrote is
            still here. You can also email me at{' '}
            <a href={`mailto:${PROFILE.email}`} className="link link-in-text text-text-primary">
              {PROFILE.email}
            </a>
            .
          </p>
        )}
      </div>
    </form>
  );
}
