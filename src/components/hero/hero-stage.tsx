'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { ContourField } from '@/components/contour-field';
import { Facts } from '@/components/facts';
import { ArrowRight, ArrowUpRight, Download } from '@/components/icons';
import { lastLookedAt, lookedAt, Plate, plateMorph } from '@/components/plate';
import { PROFILE } from '@/content/profile';
import type { CaseStudy } from '@/content/work';
import { OPENING_KEY, OPENING_MS, OPENING_WAIT, startOpening } from './opening';
import { runStageMotion } from './stage-motion';
import { dragRail, plateAt, restingPlace } from './rail-drag';
import './hero-stage.css';

/** The statement, split so the first sentence can be set brighter than the rest. */
const STATEMENT = [
  { text: 'Frontend engineer.', lead: true },
  { text: 'Six client products, built inside the client’s team.', lead: false },
];
const WORDS = STATEMENT.flatMap((part) => part.text.split(' ').map((word) => ({ word, lead: part.lead })));

/** Milliseconds after the hero arrives before the pointer may change the project: the plate takes 700 to travel back. */
const SETTLE = 900;
/** With no scroll event for this long, the page has stopped and the row under the pointer may be chosen. */
const LANDED = 150;

/** Milliseconds a plate takes to dissolve in (700 in hero-stage.css), and a little over so it has landed. */
const LANDS = 750;

/** What is on the stage: the plates lying on it, the one on top last, and the ones withdrawing from above them, lowest first. */
type Deck = { stack: number[]; out: number[] };

/** Where the stage is showing (hero-stage.css): everywhere but the phone layouts. */
const STAGED = '(min-width: 64rem), (min-width: 40rem) and (min-height: 31.25rem)';

const noop = () => () => {};
/** Calls back whenever the window crosses between the staged and the rail layouts. */
const onLayoutChange = (changed: () => void) => {
  const query = matchMedia(STAGED);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};
const two = (n: number) => String(n).padStart(2, '0');

/**
 * The project the hero opens on: the one the visitor last looked at, so coming back from its case
 * study the plate travels back to the stage. Project 01 on a first load, and while the opening is still to play, because
 * the opening lands on 01.
 */
function returningTo(studies: CaseStudy[]): number {
  const i = studies.findIndex((s) => s.slug === lastLookedAt());
  if (i <= 0) return 0;
  try {
    return sessionStorage.getItem(OPENING_KEY) === null ? 0 : i;
  } catch {
    return i; // storage blocked: the opening never plays
  }
}

/**
 * Hero as a stage. One project plate holds most of the screen and the index beside it chooses
 * which of the six it shows. The plate is a board lying on two more boards: choosing a project
 * dissolves it in over the one it replaces (CSS), and a choice made while one is still arriving
 * never cuts that move short. On phones the index is a rail of the six plates
 * instead, under a status line and one action that only phones show. Server HTML is the finished hero; the opening sequence,
 * the tilt and the reactive type are added on top by script and CSS, and none of them run under
 * reduced motion.
 */
export function HeroStage({ studies }: { studies: CaseStudy[] }) {
  const [deck, setDeck] = useState<Deck>(() => ({ stack: [returningTo(studies)], out: [] }));
  const active = deck.stack[deck.stack.length - 1] ?? 0;
  // Once the plate on top has landed, everything else is put away: the next one then dissolves in from nothing.
  useEffect(() => {
    if (deck.stack.length + deck.out.length === 1) return;
    const timer = setTimeout(() => setDeck((d) => ({ stack: d.stack.slice(-1), out: [] })), LANDS);
    return () => clearTimeout(timer);
  }, [deck]);
  const statement = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLAnchorElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  /** True only while hydrating server HTML: the inline script must not be rendered on the client. */
  const fromServer = useSyncExternalStore(
    noop,
    () => false,
    () => true,
  );

  /** True in the rail layouts, where the stage is not drawn and the rail's own plates are the ones that travel. */
  const railed = useSyncExternalStore(
    onLayoutChange,
    () => !matchMedia(STAGED).matches,
    () => false,
  );

  // Arriving by client-side navigation there is no inline script, so start the opening here.
  useLayoutEffect(() => startOpening(OPENING_KEY, OPENING_MS, OPENING_WAIT), []);

  useEffect(() => {
    if (!statement.current || !stage.current) return;
    return runStageMotion(stage.current, statement.current);
  }, []);

  useEffect(() => (rail.current ? dragRail(rail.current) : undefined), []);

  // Back from a case study the rail opens on that project, as the stage does. Where the index is a list there is nothing to scroll.
  useLayoutEffect(() => {
    if (rail.current && active > 0) rail.current.scrollLeft = restingPlace(rail.current, 0, active);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only where the hero opens: after that the rail leads
  }, []);

  /** False just after the hero arrives and while the opening plays, so the pointer can be ignored while a plate may still be travelling. */
  const settled = useRef(false);

  /** Where the pointer last was. A page scrolling under a resting pointer sends the rows the same events as a pointer moving onto them, but at the place it already was: those must not choose. */
  const at = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'touch') at.current = { x: e.clientX, y: e.clientY };
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  const pick = (i: number) => {
    if (i === active) return;
    setDeck(({ stack, out }) => {
      const under = stack.indexOf(i);
      // Still on the stage under a plate that has not landed: the ones above withdraw the way they came.
      if (under >= 0) return { stack: stack.slice(0, under + 1), out: [...stack.slice(under + 1), ...out] };
      return { stack: [...stack, i], out: out.filter((o) => o !== i) };
    });
    lookedAt(studies[i]?.slug ?? '');
  };
  /** Choosing by pointer. Held off just after arriving: a pointer left over the index would swap the project out from under the plate travelling back. A finger chooses by tapping instead. */
  const point = (i: number, e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const was = at.current;
    at.current = { x: e.clientX, y: e.clientY };
    if (settled.current && was && (was.x !== e.clientX || was.y !== e.clientY)) pick(i);
  };
  /** The latest `pick`, for the scroll listener below, which outlives a render. */
  const picker = useRef(pick);
  useEffect(() => {
    picker.current = pick;
  });
  /** Chooses the row left under the resting pointer: it already shows as pointed at. */
  const landed = () => {
    const p = at.current;
    const item = p && settled.current ? document.elementFromPoint(p.x, p.y)?.closest('.stage-item') : null;
    const i = item ? Array.from(rail.current?.querySelectorAll('.stage-item') ?? []).indexOf(item) : -1;
    if (i >= 0) picker.current(i);
  };
  // Held off while the opening plays as well: a plate chosen then waits unseen under the count and pops in as it ends.
  // A row pointed at meanwhile is chosen once the opening is over.
  useEffect(() => {
    const hero = statement.current?.closest<HTMLElement>('.hero');
    const watch = new MutationObserver(() => {
      if (hero?.dataset.opening === 'play') return;
      watch.disconnect();
      settled.current = true;
      landed();
    });
    const timer = setTimeout(() => {
      if (hero?.dataset.opening === 'play') watch.observe(hero, { attributes: true, attributeFilter: ['data-opening'] });
      else settled.current = true;
    }, SETTLE);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
    };
  }, []);
  // Once the page has stopped scrolling, the row left under the resting pointer is chosen.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(landed, LANDED);
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener('scroll', onScroll);
    };
  }, []);
  /** The row a finger went down on, when that tap should only put its project on the stage; -1 when the tap opens it. */
  const tapped = useRef(-1);
  const press = (i: number, e: PointerEvent) => {
    tapped.current = e.pointerType === 'touch' && i !== active && matchMedia(STAGED).matches ? i : -1;
  };
  /** A first tap on a project shows it on the stage; the selected row, the plate and the keyboard (detail 0) open it. */
  const open = (i: number, e: MouseEvent) => {
    // On the rail a plate that only peeks opens too: it becomes the current one first, so it is the picture that travels.
    if (railed) pick(i);
    if (tapped.current !== i || e.detail === 0) return;
    tapped.current = -1;
    e.preventDefault();
    pick(i);
  };
  /** Choosing by keyboard. On the rail the plate is also brought to the front: the browser leaves a plate that already peeks where it is. */
  const focus = (i: number, item: HTMLElement) => {
    pick(i);
    const el = rail.current;
    if (el && el.scrollWidth > el.clientWidth && item.matches(':focus-visible')) el.scrollLeft = restingPlace(el, 0, i);
  };

  const current = studies[active];

  // #work is where the nav's Work link lands: the six projects, not the earlier ones further down.
  return (
    <section id="work" className="hero" suppressHydrationWarning>
      <ContourField className="hero-field" text=".stage-statement, .stage-index, .hero-facts" />
      {/* &#8288; (word joiner) keeps US-East from breaking at its hyphen. */}
      <p className="hero-status">
        <span>Available now</span> Remote EU or US-&#8288;East overlap
      </p>
      {/* Set letter by letter, which a page translator would translate letter by letter: it is told to leave it. */}
      <h1 ref={statement} translate="no" className="stage-statement" aria-label={STATEMENT.map((part) => part.text).join(' ')}>
        {WORDS.map(({ word, lead }, n) => (
          <Fragment key={n}>
            {n > 0 && ' '}
            <span aria-hidden="true" className="stage-word" data-lead={lead} style={{ '--w': n } as CSSProperties}>
              {Array.from(word, (letter, k) => (
                <span key={k}>{letter}</span>
              ))}
            </span>
          </Fragment>
        ))}
      </h1>
      <p className="hero-action">
        <a href="#message" className="hero-chip">
          <Image src="/images/headshot.webp" alt="" width={64} height={64} loading="lazy" className="portrait" />
          Email me
          <ArrowRight />
        </a>
        <a href={PROFILE.cv.frontend} target="_blank" rel="noopener" className="link hero-cv">
          Frontend CV, PDF <Download />
        </a>
      </p>

      {/* The rail only scrolls on phones, and there the project it has scrolled to is the current one. */}
      <ol ref={rail} className="stage-index rail-rise" onScroll={(e) => pick(plateAt(e.currentTarget, e.currentTarget.scrollLeft))}>
        {studies.map((study, i) => (
          // The inline opening script may mark it data-seen before hydration.
          <li key={study.slug} style={{ '--i': i } as CSSProperties} suppressHydrationWarning>
            <Link
              href={`/work/${study.slug}/`}
              className="stage-item"
              data-active={active === i}
              aria-current={active === i ? 'true' : undefined}
              onPointerEnter={(e) => point(i, e)}
              onPointerMove={(e) => point(i, e)}
              onPointerDown={(e) => press(i, e)}
              onClick={(e) => open(i, e)}
              onFocus={(e) => focus(i, e.currentTarget)}
            >
              <span className="stage-n" aria-hidden="true">{two(i + 1)}</span>
              <span className="stage-name">{study.client}</span>
              <span className="stage-short">{study.short}</span>
              {/* Shown on touch for the selected row only: the link already names where it goes. */}
              <span className="stage-open" aria-hidden="true">
                Open case study <ArrowRight />
              </span>
              {/* In the rail layouts this plate carries the name the stage's plate carries elsewhere: exactly one
                  element may hold a name, and only the current one travels into the case study and back. */}
              <ViewTransition {...plateMorph(study.slug)} name={railed ? `plate-${study.slug}` : 'auto'} share={railed && i === active ? 'plate-morph' : 'none'}>
                <span className="stage-thumb frame">
                  {/* The first one is the largest paint on a phone, so it does not wait to be lazy-loaded.
                      From 1024px the rail is hidden: it names the stage's width so both ask for the same file. */}
                  <Plate study={study} sizes="(min-width: 64rem) 61vw, 46vw" eager={i === 0} priority={i === 0} />
                </span>
              </ViewTransition>
            </Link>
          </li>
        ))}
      </ol>
      {/* A list of six already tells a screen reader the position. */}
      <p className="stage-count" aria-hidden="true" style={{ '--at': active, '--of': studies.length } as CSSProperties}>
        <span>
          <b>{two(active + 1)}</b>
          {` / ${two(studies.length)}`}
        </span>
        <span className="stage-track" />
      </p>

      {current && (
        <Link ref={stage} href={`/work/${current.slug}/`} aria-label={`${current.title}: open the case study`} className="stage">
          <span className="stage-deck" />
          <span className="stage-deck" />
          <div className="stage-tilt">
            <div className="stage-plate">
              {studies.map((study, i) => {
                const depth = deck.stack.indexOf(i);
                const leaving = deck.out.indexOf(i);
                return (
                  // Every plate keeps its name while the hero is mounted: React pairs only transitions that were named
                  // when they mounted. `share` picks the one that travels into the case study, the project the link opens.
                  <ViewTransition key={study.slug} {...plateMorph(study.slug)} name={railed ? 'auto' : `plate-${study.slug}`} share={!railed && i === active ? 'plate-morph' : 'none'}>
                    <div
                      className="stage-face"
                      data-face={i === active ? 'a' : depth >= 0 ? 'b' : leaving >= 0 ? 'out' : undefined}
                      // Stacked in the order they arrived, the withdrawing ones above them all.
                      style={{ '--i': i, zIndex: depth >= 0 ? depth : leaving >= 0 ? deck.stack.length + leaving : undefined } as CSSProperties}
                    >
                      {/* The first plate is what the opening lands on and what a late opening shows, so it must not arrive last. */}
                      <Plate study={study} sizes="(min-width: 64rem) 61vw, 94vw" eager priority={i === 0} wideOnly />
                    </div>
                  </ViewTransition>
                );
              })}
            </div>
            <span className="stage-caption" aria-hidden="true">
              <span className="stage-n">
                {two(active + 1)} / {two(studies.length)}
              </span>
              {current.title}
              <ArrowUpRight />
            </span>
          </div>
        </Link>
      )}

      <Facts className="hero-facts" />

      {fromServer && (
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: `(${startOpening.toString()})(${JSON.stringify(OPENING_KEY)},${OPENING_MS},${OPENING_WAIT})` }}
        />
      )}
    </section>
  );
}
