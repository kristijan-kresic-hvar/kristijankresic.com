'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Container } from './container';
import { PROFILE } from '@/content/profile';

const LINKS = [
  { href: '/#work', label: 'Work', always: true },
  { href: '/about/', label: 'About', always: true },
  { href: PROFILE.cv.frontend, label: 'CV', always: false },
];

/** Inputs that end a glide under way. */
const TAKE_OVER = ['wheel', 'touchstart', 'keydown'];

/**
 * Click listener (capture, on the document) that lets the scroll an in-page link starts glide:
 * `html[data-glide]` turns smooth scrolling on in globals.css. It is removed in the next task;
 * the glide already under way keeps going, and a scroll restore on reload or Back stays instant.
 * The history entry the jump adds gets the router's state of the page it was made on.
 */
export function glide(e: MouseEvent) {
  if (!(e.target instanceof Element) || !e.target.closest('a[href^="#"]')) return;
  const html = document.documentElement;
  const state: unknown = history.state;
  html.dataset.glide = '';
  // A wheel, touch or key during the glide is the visitor taking over; both engines would carry their smooth scroll on.
  // shortcut: a jump that does not scroll sends no scrollend, so these wait for the next input, where scrolling to the place the page is already at changes nothing.
  const done = () => {
    for (const type of TAKE_OVER) removeEventListener(type, stop, true);
    removeEventListener('scrollend', done);
  };
  const stop = () => {
    done();
    scrollTo({ top: scrollY, behavior: 'instant' });
  };
  for (const type of TAKE_OVER) addEventListener(type, stop, { capture: true, passive: true });
  addEventListener('scrollend', done);
  setTimeout(() => {
    delete html.dataset.glide;
    // The jump's new history entry has no router state, so Back to it from another page made Next.js
    // reload or remount the page: reveals ran again and it landed off its place. It gets the page's.
    if (history.state === null && state !== null) history.replaceState(state, '', location.href);
  });
}

/** Box of the link last clicked: the one that started a page transition, if one runs. */
let started: DOMRect | undefined;

/**
 * Click listener (capture, on the document) that hands a click taken by a page transition to the
 * link under the pointer. The transition's layer covers the page then, and the bar is its own
 * layer arriving on About, so the click lands on the document and the visitor's choice was lost.
 * The bar wins where it is; an open dialog covers the page; a block still waiting to rise is unseen.
 * Only a link to a page or a place is handed the click, never one that opens a new tab, a file or the
 * lightbox. The tap on the link that started the transition, repeated while it runs, does nothing.
 */
export function navThrough(e: MouseEvent) {
  const html = document.documentElement;
  // A hidden link (the CV on phones) has an empty box at 0,0.
  const under = (r: DOMRect) => r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  // It was answered, and what the arriving page shows there (a study's lead, which opens the lightbox) was not asked for.
  if (started && under(started) && CSS.supports('selector(:active-view-transition)') && html.matches(':active-view-transition')) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  if (e.target !== html && e.target !== document.body) {
    started = e.target instanceof Element ? e.target.closest('a[href]')?.getBoundingClientRect() : undefined;
    return;
  }
  const bar = document.querySelector('.site-nav');
  const scope = document.querySelector('dialog[open]') ?? (bar && under(bar.getBoundingClientRect()) ? bar : document);
  const link = [...scope.querySelectorAll<HTMLElement>('a:is([href^="/"], [href^="#"]):not([target], [download])')].find(
    (a) => !a.closest('[data-wait]') && under(a.getBoundingClientRect()),
  );
  link?.click();
}

export function Nav() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    document.addEventListener('click', glide, true);
    document.addEventListener('click', navThrough, true);
    return () => {
      document.removeEventListener('click', glide, true);
      document.removeEventListener('click', navThrough, true);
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
    <header ref={bar} className="site-nav sticky top-0 z-40 bg-bg-base/85 backdrop-blur-md">
      <Container className="flex min-h-14 items-center justify-between gap-4 sm:min-h-16">
        <Link href="/" className="font-semibold tracking-tight text-text-primary">
          <span className="nav-name">{PROFILE.name}</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-4 text-sm sm:gap-7">
          {LINKS.map((l) =>
            l.href === '/#work' && path === '/' ? (
              // On the landing this is a plain in-page link: the browser scrolls there itself, smoothly, and
              // again on a second click. The router jumps, and ignores a click on the address it is already at.
              <a key={l.href} href="#work" className={tone}>
                {l.label}
              </a>
            ) : (
              <Link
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
              </Link>
            ),
          )}
          {/* To the form at the foot of every page; /thanks/ has no form, so there it goes to the address. */}
          <a href={path.startsWith('/thanks') ? '#contact' : '#message'} className="btn-primary">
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
