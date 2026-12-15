'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Container } from './container';
import { HomeLink } from './home-link';
import { PROFILE } from '@/content/profile';

const LINKS = [
  { href: '/#work', label: 'Work', always: true },
  { href: '/about/', label: 'About', always: true },
  { href: PROFILE.cv.frontend, label: 'CV', always: false },
];

/** Inputs that end a glide under way. */
const TAKE_OVER = ['wheel', 'touchstart', 'keydown'];

/**
 * Click listener (capture, on the document) that lets the scroll an in-page link starts glide, and
 * glides to the top for a bar link to the page already on screen:
 * `html[data-glide]` turns smooth scrolling on in globals.css. It is removed in the next task;
 * the glide already under way keeps going, and a scroll restore on reload or Back stays instant.
 * The history entry the jump adds gets the router's state of the page it was made on.
 */
export function glide(e: MouseEvent) {
  const link = e.target instanceof Element ? e.target.closest('a') : null;
  // A bar link to the page already on screen (the name on the landing, About on About) glides it to its top.
  const here = link?.closest('header') && !link.target && link.hash === '' && link.origin + link.pathname === location.origin + location.pathname;
  if (!link || !(here || link.matches('a[href^="#"]'))) return;
  // A pointer click on the link of a glide still under way leaves that glide to arrive: WebKit ends a scroll asked for again in its last frame a few px short.
  if (e.detail && gliding?.link === link && e.timeStamp - gliding.t < REPEAT) {
    e.preventDefault();
    return;
  }
  const html = document.documentElement;
  const state: unknown = history.state;
  html.dataset.glide = '';
  gliding = { link, t: e.timeStamp };
  // A wheel, touch or key during the glide is the visitor taking over; both engines would carry their smooth scroll on.
  // shortcut: a jump that does not scroll sends no scrollend, so these wait for the next input, where scrolling to the place the page is already at changes nothing.
  const done = () => {
    for (const type of TAKE_OVER) removeEventListener(type, stop, true);
    removeEventListener('scrollend', done);
    gliding = undefined;
  };
  // The same link tapped again soon asks for the same place: `again` takes that touch, running glide or not.
  if (e.detail) tapped = { link, box: link.getBoundingClientRect(), t: e.timeStamp };
  addEventListener('touchstart', again, { capture: true, passive: true }); // once: the same listener is not added twice
  const stop = (ev: Event) => {
    const touch = 'touches' in ev ? (ev as TouchEvent).touches[0] : undefined;
    const soon = ev.timeStamp - e.timeStamp < REPEAT;
    if (repeats(ev)) return;
    // A touch that stops the glide soon after the tap only stops it, as on a phone's own scrolling: the glide may
    // have carried a link under the finger that the visitor never saw there. A drag ends uncancelable and is left alone.
    const bar = document.querySelector('.site-nav')?.getBoundingClientRect();
    // Not on the bar (its box, both rows when it wraps): the glide never moves it, so a tap there is the visitor's.
    const onBar = !!touch && !!bar && touch.clientX >= bar.left && touch.clientX <= bar.right && touch.clientY >= bar.top && touch.clientY <= bar.bottom;
    if (touch && soon && !onBar) addEventListener('touchend', (end) => end.preventDefault(), { capture: true, once: true, passive: false });
    done();
    scrollTo({ top: scrollY, behavior: 'instant' });
  };
  for (const type of TAKE_OVER) addEventListener(type, stop, { capture: true, passive: true });
  addEventListener('scrollend', done);
  if (here) {
    e.preventDefault(); // the router would leave the page where it is
    history.replaceState(history.state, '', location.pathname + location.search);
    scrollTo({ top: 0 }); // smooth through html[data-glide], at once under reduced motion
  }
  setTimeout(() => {
    delete html.dataset.glide;
    // The jump's new history entry has no router state, so Back to it from another page made Next.js
    // reload or remount the page: reveals ran again and it landed off its place. It gets the page's.
    if (history.state === null && state !== null) history.replaceState(state, '', location.href);
  });
}

/** How soon after a tap the next one at the same place is the same tap again, in ms: as long as the longest page transition, a plate's journey. */
const REPEAT = 700;

/** How far a finger may move between going down and lifting for a tap, in px; further is a drag. */
const SLOP = 10;

/** The pointer tap that last started a glide: its link, the link's box then (in the window), and when. */
let tapped: { link: HTMLAnchorElement; box: DOMRect; t: number } | undefined;

/** The link whose glide is under way, as far as its end or a take-over was seen, and when its click came. */
let gliding: { link: HTMLAnchorElement; t: number } | undefined;

/** Ends the wait for the lift of a touch that repeats that tap. */
let lifting: AbortController | undefined;

/** Whether a touch going down is that tap again: inside the link's old box, less than REPEAT ms after it. */
function repeats(ev: Event) {
  const p = 'touches' in ev ? (ev as TouchEvent).touches[0] : undefined;
  const b = tapped?.box;
  return !!p && !!b && ev.timeStamp - (tapped?.t ?? 0) < REPEAT && p.clientX >= b.left && p.clientX <= b.right && p.clientY >= b.top && p.clientY <= b.bottom;
}

/**
 * Mobile Safari halts a smooth scroll the moment a finger goes down, so a touch repeating the tap starts
 * the glide again through the same link once it lifts, also when the glide had already ended. Its lift is
 * cancelled: its mousedown would focus a field the glide carried there, open its menu, or halt the glide short.
 */
function again(ev: Event) {
  lifting?.abort(); // a second finger going down makes the first no tap
  const p = 'touches' in ev ? (ev as TouchEvent).touches[0] : undefined;
  if (!tapped || !p || !repeats(ev)) return;
  const { link } = tapped;
  const ac = (lifting = new AbortController());
  // touchcancel too: Safari may end the touch so when the scroll halts under it.
  const lift = (end: Event) => {
    ac.abort();
    const q = 'changedTouches' in end ? (end as TouchEvent).changedTouches[0] : undefined;
    // A finger that moved is a drag, the visitor's; a lift with no place (a synthetic one) can only tell by cancelable.
    if (q ? Math.hypot(q.clientX - p.clientX, q.clientY - p.clientY) > SLOP : !end.cancelable) return;
    if (end.cancelable) end.preventDefault();
    // A frame on, not in this task: between the last frames of a glide still running, WebKit drops the new scroll and stays short.
    requestAnimationFrame(() => link.click()); // where the page already is, it scrolls nowhere
  };
  addEventListener('touchend', lift, { capture: true, passive: false, signal: ac.signal });
  addEventListener('touchcancel', lift, { capture: true, passive: false, signal: ac.signal });
}

/** The link last tapped: its box in the window, when, the page it was on, and whether it started a glide. */
let last: { box: DOMRect; t: number; path: string; glide: boolean } | undefined;

/**
 * Click listener (capture, on the document) for a tap that arrives while or just after a tap on a
 * link changed the page. One rule, the same with and without a page transition:
 * - Once the page is another one, a tap inside the box of the link last tapped, less than REPEAT ms
 *   after the tap before it, is that tap again and does nothing: what the arriving page shows there
 *   (a lead that opens the lightbox, a note marker, another link) was not asked for. The wait is
 *   short on purpose: the new page shows some 50 ms after the tap, and nobody sees a page, picks
 *   something on it and taps it in the 650 ms left. After it the place is the arriving page's.
 * - The same when the tap started a glide on its page: the glide may carry another link (a rail plate)
 *   under the finger, and a double tap on Email me asked for the form, not for that link.
 * - Every other tap is the visitor's. Over the bar always: its links stay where they are on every
 *   page, also when the tapped link's box ran under it. On the page it was tapped on, too: the same
 *   link again asks for the same page, and a hero row is chosen by one tap and opened by the next.
 * - A page transition's layer may cover the page and take the click (it lands on html or body, and
 *   the bar is its own layer arriving on About). It is handed to the link to a page or a place under
 *   the pointer, never to one that opens a new tab, a file or the lightbox. The bar wins where it is;
 *   an open dialog covers the page; a block still waiting to rise is unseen.
 * Enter on a link and click() give a click without a pointer (detail 0): never a repeat, never remembered.
 * The box stays in window coordinates through a scroll, because the arriving page jumping to its top is
 * the very case; Back returns to the page of the tap, where nothing is dropped.
 */
export function navThrough(e: MouseEvent) {
  const html = document.documentElement;
  const under = (r: DOMRect) => inside(e, r);
  const bar = document.querySelector('.site-nav');
  const onBar = !!bar && under(bar.getBoundingClientRect());
  if (last && tapAgain(e)) {
    last.t = e.timeStamp; // a third tap is a repeat of the second
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  const covered = e.target === html || e.target === document.body;
  let link: HTMLElement | null | undefined;
  if (covered) {
    const scope = document.querySelector('dialog[open]') ?? (onBar ? bar : document);
    link = [...scope.querySelectorAll<HTMLElement>('a:is([href^="/"], [href^="#"]):not([target], [download])')].find(
      (a) => !a.closest('[data-wait]') && under(a.getBoundingClientRect()),
    );
  } else if (e.detail && e.target instanceof Element) link = e.target.closest<HTMLElement>('a[href]');
  if (link) last = { box: link.getBoundingClientRect(), t: e.timeStamp, path: location.pathname, glide: 'glide' in html.dataset };
  if (covered) link?.click();
}

/** Whether a pointer is at a place in a box. A hidden link (the CV on phones) has an empty box at 0,0. */
function inside(e: MouseEvent, r: DOMRect) {
  return r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
}

/** Whether a pointer event repeats the link last tapped, by the rule of `navThrough`: it must do nothing. */
function tapAgain(e: MouseEvent) {
  const bar = document.querySelector('.site-nav');
  const onBar = !!bar && inside(e, bar.getBoundingClientRect());
  return !!e.detail && !onBar && !!last && (location.pathname !== last.path || last.glide) && e.timeStamp - last.t < REPEAT && inside(e, last.box);
}

/**
 * Mousedown listener (capture, on the document) for the same repeat: when a touch's lift could not be
 * cancelled, its mousedown would focus what the glide carried under the finger (a select opens its
 * picker on iOS) before `navThrough` drops the click. Cancelling it keeps focus where it is.
 */
export function holdFocus(e: MouseEvent) {
  if (tapAgain(e)) e.preventDefault();
}

/**
 * Runs inline, right after the bar is parsed, and listens for the life of the page: marks the bar
 * `data-top` while the page is less than 4rem down. Under reduced motion globals.css turns the rule
 * under the bar off by that mark, in one step, where the scroll animation would fade it.
 * Self-contained: it is inlined as text, so it is right on the first paint. Chromium sends the scroll
 * event for a scroll restored during layout (reload, Back) a frame late; the observer, run after layout, is not.
 */
export function markTop(bar: Element | null) {
  if (!bar) return;
  const set = () => bar.toggleAttribute('data-top', scrollY < 4 * parseFloat(getComputedStyle(document.documentElement).fontSize));
  addEventListener('scroll', set, { passive: true });
  new ResizeObserver(set).observe(document.documentElement);
  set();
}

const noop = () => () => undefined;

export function Nav() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  /** True only while hydrating server HTML: the inline script must not be rendered on the client. */
  const fromServer = useSyncExternalStore(
    noop,
    () => false,
    () => true,
  );
  useEffect(() => {
    document.addEventListener('click', glide, true);
    document.addEventListener('click', navThrough, true);
    document.addEventListener('mousedown', holdFocus, true);
    return () => {
      document.removeEventListener('click', glide, true);
      document.removeEventListener('click', navThrough, true);
      document.removeEventListener('mousedown', holdFocus, true);
    };
  }, []);
  useEffect(() => {
    // The bar grows when its links wrap (a larger default text size): jumps and .from-top follow its
    // real height. Without JavaScript the CSS value, the one-row height, stays.
    const html = document.documentElement;
    const ro = new ResizeObserver(() => {
      if (bar.current) html.style.setProperty('--nav-h', `${bar.current.getBoundingClientRect().height}px`);
    });
    if (bar.current) ro.observe(bar.current);
    return () => ro.disconnect();
  }, []);
  const tone = 'text-text-body transition-colors duration-(--duration-instant) hover:text-text-primary';
  return (
    // suppressHydrationWarning: markTop has set data-top on the bar before React hydrates it.
    <header ref={bar} suppressHydrationWarning className="site-nav sticky top-0 z-40 bg-bg-base/85 backdrop-blur-md">
      {fromServer && <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${markTop.toString()})(document.currentScript.parentElement)` }} />}
      <Container className="flex min-h-14 flex-wrap items-center justify-between gap-4 sm:min-h-16">
        <HomeLink href="/" className="font-semibold tracking-tight text-text-primary">
          <span className="nav-name">{PROFILE.name}</span>
        </HomeLink>
        <nav aria-label="Primary" className="ms-auto flex items-center gap-4 text-sm sm:gap-7">
          {LINKS.map((l) =>
            l.href === '/#work' && path === '/' ? (
              // On the landing this is a plain in-page link: the browser scrolls there itself, smoothly, and
              // again on a second click. The router jumps, and ignores a click on the address it is already at.
              <a key={l.href} href="#work" className={tone}>
                {l.label}
              </a>
            ) : (
              <HomeLink
                key={l.href}
                href={l.href}
                // The CV is a PDF, not a route: prefetching it only logs a 404 for a route payload that never exists.
                prefetch={l.href.endsWith('.pdf') ? false : undefined}
                // And it opens in a new tab, so the site stays where the visitor left it.
                target={l.href.endsWith('.pdf') ? '_blank' : undefined}
                rel={l.href.endsWith('.pdf') ? 'noopener' : undefined}
                className={`${tone} ${l.always ? '' : 'hidden sm:inline'}`}
              >
                {l.label}
                {l.href.endsWith('.pdf') && <span className="sr-only"> (frontend, PDF)</span>}
              </HomeLink>
            ),
          )}
          {/* To the address, both CVs and the form at the foot of every page: the phone bar has no CV link, so this is the one tap to it. */}
          <a href="#contact" className="btn-primary">
            {/* Under 375px the bar only fits the short word; the long one stays a single text node for desktop. */}
            <span className="nav-long">Email me</span>
            <span className="nav-short">
              Email<span className="sr-only"> me</span>
            </span>
          </a>
        </nav>
      </Container>
    </header>
  );
}
