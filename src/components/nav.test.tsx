import { afterEach, describe, expect, it, vi } from 'vitest';
import { glide, holdFocus, markTop, navThrough } from './nav';

afterEach(() => {
  vi.useRealTimers();
  delete document.documentElement.dataset.glide;
});

/** The next frame, after what the page asked for in it has run. */
const frame = () => new Promise(requestAnimationFrame);

function click(html: string, follow?: string) {
  document.body.innerHTML = html;
  document.querySelector('span')?.addEventListener('click', (e) => {
    glide(e);
    e.preventDefault(); // jsdom cannot follow the link
    if (follow) history.pushState(null, '', follow); // what the browser's jump does: a new entry, no state
  });
  document.querySelector('span')?.click();
}

describe('glide', () => {
  it('turns smooth scrolling on for the click on an in-page link, and off again in the next task', () => {
    vi.useFakeTimers();
    click('<a href="#message"><span>Email me</span></a>');
    expect(document.documentElement.dataset.glide).toBe('');
    vi.runAllTimers();
    expect(document.documentElement.dataset.glide).toBeUndefined();
  });

  it("gives the jump's history entry the router state of the page, so Back to it restores instead of reloading", () => {
    vi.useFakeTimers();
    history.replaceState({ __NA: true, tree: 'page' }, '', '/work/demo/');
    click('<a href="#message"><span>Email me</span></a>', '#message');
    vi.runAllTimers();
    expect(location.pathname + location.hash).toBe('/work/demo/#message');
    expect(history.state).toEqual({ __NA: true, tree: 'page' });
  });

  it('stops the glide where it is when the visitor wheels, and leaves the wheel alone once it has ended', () => {
    window.dispatchEvent(new Event('scrollend')); // ends the glides of the tests above, which never scrolled
    const to = vi.fn();
    vi.stubGlobal('scrollTo', to);
    click('<a href="#message"><span>Email me</span></a>');
    window.dispatchEvent(new Event('wheel'));
    expect(to).toHaveBeenCalledWith({ top: window.scrollY, behavior: 'instant' });
    click('<a href="#message"><span>Email me</span></a>');
    window.dispatchEvent(new Event('scrollend'));
    window.dispatchEvent(new Event('wheel'));
    expect(to).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('lets a second tap on the link that started the glide go on to its place, while a touch elsewhere stops it', () => {
    window.dispatchEvent(new Event('scrollend'));
    const to = vi.fn();
    vi.stubGlobal('scrollTo', to);
    document.body.innerHTML = '<a href="#message"><span>Email me</span></a>';
    const link = document.querySelector('a') as HTMLElement;
    link.getBoundingClientRect = () => new DOMRect(0, 400, 100, 40);
    link.addEventListener('click', (e) => {
      glide(e);
      e.preventDefault();
    });
    link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const touch = (x: number, y: number) => {
      const t = new Event('touchstart');
      Object.defineProperty(t, 'touches', { value: [{ clientX: x, clientY: y }] });
      window.dispatchEvent(t);
    };
    touch(50, 420); // the same place again: the link that was there
    expect(to).not.toHaveBeenCalled();
    touch(50, 700); // somewhere else: the visitor stops the glide
    expect(to).toHaveBeenCalledWith({ top: window.scrollY, behavior: 'instant' });
    // and that touch only stops it: its tap opens nothing the glide carried under the finger.
    const end = () => {
      const t = new Event('touchend', { cancelable: true });
      window.dispatchEvent(t);
      return t.defaultPrevented;
    };
    expect(end()).toBe(true);
    expect(end()).toBe(false); // once
    // Long after the tap (a time past any real clock value) a touch still stops the glide, and its tap is the visitor's.
    link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const late = new Event('touchstart');
    Object.defineProperties(late, { touches: { value: [{ clientX: 50, clientY: 700 }] }, timeStamp: { value: 1e15 } });
    window.dispatchEvent(late);
    expect(to).toHaveBeenCalledTimes(2);
    expect(end()).toBe(false);
    vi.unstubAllGlobals();
  });

  it('lets the tap of a touch on the bar soon after the tap go through, as the glide never carries the bar', () => {
    window.dispatchEvent(new Event('scrollend'));
    const to = vi.fn();
    vi.stubGlobal('scrollTo', to);
    document.body.innerHTML = '<header class="site-nav"><a href="#work">Work</a></header><a href="#contact"><span>Email me</span></a>';
    (document.querySelector('header') as HTMLElement).getBoundingClientRect = () => new DOMRect(0, 0, 390, 57);
    const link = document.querySelector('a[href="#contact"]') as HTMLElement;
    link.getBoundingClientRect = () => new DOMRect(0, 400, 100, 40);
    link.addEventListener('click', (e) => {
      glide(e);
      e.preventDefault();
    });
    const tapThenTouch = (x: number, y: number) => {
      link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      const t = new Event('touchstart');
      Object.defineProperty(t, 'touches', { value: [{ clientX: x, clientY: y }] });
      window.dispatchEvent(t);
      const end = new Event('touchend', { cancelable: true });
      window.dispatchEvent(end);
      return end.defaultPrevented;
    };
    expect(tapThenTouch(40, 28)).toBe(false); // Work in the bar: the glide stops and Work gets its tap
    expect(to).toHaveBeenCalledTimes(1);
    expect(tapThenTouch(50, 700)).toBe(true); // the page body: the touch only stops the glide
    expect(to).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it('starts the glide again through the same link when the finger of a second tap on it lifts, as Mobile Safari halts it on touch', async () => {
    window.dispatchEvent(new Event('scrollend'));
    document.body.innerHTML = '<a href="#message"><span>Email me</span></a>';
    const link = document.querySelector('a') as HTMLElement;
    link.getBoundingClientRect = () => new DOMRect(0, 400, 100, 40);
    const clicks = vi.fn((e: MouseEvent) => {
      glide(e);
      e.preventDefault();
    });
    link.addEventListener('click', clicks);
    link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const touch = new Event('touchstart');
    Object.defineProperty(touch, 'touches', { value: [{ clientX: 50, clientY: 420 }] });
    window.dispatchEvent(touch);
    window.dispatchEvent(new Event('touchend', { cancelable: true }));
    // Not in the lift's own task: WebKit drops a scroll asked for again between the last frames of a glide. A frame on.
    expect(clicks).toHaveBeenCalledTimes(1);
    await frame();
    expect(clicks).toHaveBeenCalledTimes(2);
    expect('glide' in document.documentElement.dataset).toBe(true);
    // A drag from the same place ends uncancelable: the visitor's scroll, not a tap, so nothing starts again.
    window.dispatchEvent(touch);
    window.dispatchEvent(new Event('touchend'));
    await frame();
    expect(clicks).toHaveBeenCalledTimes(2);
  });

  it('leaves a glide under way alone when its link is clicked again, and glides again once the visitor took over or it ended', () => {
    window.dispatchEvent(new Event('scrollend'));
    vi.useFakeTimers();
    vi.stubGlobal('scrollTo', vi.fn());
    document.body.innerHTML = '<a href="#message"><span>Email me</span></a>';
    const prevented: boolean[] = [];
    document.querySelector('a')?.addEventListener('click', (e) => {
      glide(e);
      prevented.push(e.defaultPrevented);
      e.preventDefault();
    });
    const tap = () => {
      document.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      const on = 'glide' in document.documentElement.dataset;
      vi.runAllTimers();
      return on;
    };
    expect(tap()).toBe(true);
    // The same link again while its glide runs: no second jump (WebKit would end one asked for in the last frame short).
    expect(tap()).toBe(false);
    expect(prevented).toEqual([false, true]);
    window.dispatchEvent(new Event('wheel')); // the visitor took over: the next click glides
    expect(tap()).toBe(true);
    window.dispatchEvent(new Event('scrollend')); // it arrived: so does the one after
    expect(tap()).toBe(true);
    vi.setSystemTime(Date.now() + 5000);
    // Without a pointer (Enter, the click() of a second tap's lift) it is asked for again, as before.
    document.querySelector('a')?.click();
    expect(prevented).toEqual([false, true, false, false, false]);
    vi.unstubAllGlobals();
  });

  it('cancels the lift of that second tap, so it focuses no field the glide carried under the finger', () => {
    window.dispatchEvent(new Event('scrollend'));
    document.body.innerHTML = '<a href="#message"><span>Email me</span></a>';
    const link = document.querySelector('a') as HTMLElement;
    link.getBoundingClientRect = () => new DOMRect(0, 400, 100, 40);
    link.addEventListener('click', (e) => {
      glide(e);
      e.preventDefault();
    });
    link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const touch = new Event('touchstart');
    Object.defineProperty(touch, 'touches', { value: [{ clientX: 50, clientY: 420 }] });
    window.dispatchEvent(touch);
    const end = new Event('touchend', { cancelable: true });
    window.dispatchEvent(end);
    expect(end.defaultPrevented).toBe(true);
  });

  /** A link with a glide started by a tap at 50,420, and a way to touch down and lift there or near it. */
  function tapped() {
    window.dispatchEvent(new Event('scrollend'));
    document.body.innerHTML = '<a href="#message"><span>Email me</span></a>';
    const link = document.querySelector('a') as HTMLElement;
    link.getBoundingClientRect = () => new DOMRect(0, 400, 100, 40);
    const clicks = vi.fn((e: MouseEvent) => {
      glide(e);
      e.preventDefault();
    });
    link.addEventListener('click', clicks);
    link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const touch = (opts: { end?: 'touchend' | 'touchcancel'; cancelable?: boolean; to?: number; at?: number }) => {
      const down = new Event('touchstart');
      Object.defineProperty(down, 'touches', { value: [{ clientX: 50, clientY: 420 }] });
      if (opts.at) Object.defineProperty(down, 'timeStamp', { value: opts.at });
      window.dispatchEvent(down);
      const up = new Event(opts.end ?? 'touchend', { cancelable: opts.cancelable ?? true });
      Object.defineProperty(up, 'changedTouches', { value: [{ clientX: 50, clientY: opts.to ?? 421 }] });
      window.dispatchEvent(up);
      return up.defaultPrevented;
    };
    return { clicks, touch };
  }

  it('cancels the lift of a second tap on the link that lands after the glide has ended, for 700 ms after the tap', async () => {
    const { clicks, touch } = tapped();
    window.dispatchEvent(new Event('scrollend')); // the glide is over before the second tap comes
    expect(touch({})).toBe(true); // what the glide carried under the finger gets no focus and opens no menu
    await frame();
    expect(clicks).toHaveBeenCalledTimes(2);
    expect(touch({ at: 1e15 })).toBe(false); // long after the tap: the visitor's own tap on what is there
    await frame();
    expect(clicks).toHaveBeenCalledTimes(2);
  });

  it('starts the glide again when the touch of a second tap ends as touchcancel, or uncancelable without moving', async () => {
    const { clicks, touch } = tapped();
    touch({ end: 'touchcancel', cancelable: false });
    await frame();
    expect(clicks).toHaveBeenCalledTimes(2);
    expect(touch({ cancelable: false })).toBe(false);
    await frame();
    expect(clicks).toHaveBeenCalledTimes(3);
  });

  it('leaves a finger that moved from the link before lifting to the visitor, as a drag', async () => {
    const { clicks, touch } = tapped();
    expect(touch({ to: 480 })).toBe(false);
    expect(touch({ end: 'touchcancel', to: 480 })).toBe(false);
    await frame();
    expect(clicks).toHaveBeenCalledTimes(1);
  });

  it('glides to the top for a bar link to the page already on screen, dropping the hash and keeping the router state', () => {
    window.dispatchEvent(new Event('scrollend'));
    const to = vi.fn();
    vi.stubGlobal('scrollTo', to);
    history.replaceState({ __NA: true, tree: 'about' }, '', '/about/#x');
    document.body.innerHTML = '<header><a href="/about/"><span>About</span></a></header>';
    const e = new MouseEvent('click', { bubbles: true, cancelable: true });
    document.querySelector('span')?.addEventListener('click', glide);
    document.querySelector('span')?.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
    expect(to).toHaveBeenCalledWith({ top: 0 });
    expect(document.documentElement.dataset.glide).toBe('');
    expect(location.pathname + location.hash).toBe('/about/');
    expect(history.state).toEqual({ __NA: true, tree: 'about' });
    vi.unstubAllGlobals();
  });

  it('leaves links to other pages alone, so the router and the restore on Back stay instant', () => {
    click('<a href="/about/"><span>About</span></a>');
    expect(document.documentElement.dataset.glide).toBeUndefined();
  });
});

describe('navThrough', () => {
  function setUp() {
    document.body.innerHTML = '<header class="site-nav"><a href="/">Name</a><a href="/about/">About</a></header>';
    const name = document.querySelector('a[href="/"]') as HTMLElement;
    const about = document.querySelector('a[href="/about/"]') as HTMLElement;
    about.getBoundingClientRect = () => DOMRect.fromRect({ x: 600, y: 20, width: 50, height: 20 });
    const followed = vi.fn((e: Event) => e.preventDefault()); // jsdom cannot follow the link
    const other = vi.fn((e: Event) => e.preventDefault());
    name.addEventListener('click', other);
    about.addEventListener('click', followed);
    document.addEventListener('click', navThrough, true);
    // jsdom knows no view transitions: the page stands still unless a test says one runs.
    vi.stubGlobal('CSS', { supports: () => true });
    const vt = vi.spyOn(document.documentElement, 'matches').mockReturnValue(false);
    return { followed, other, about, vt };
  }
  afterEach(() => {
    document.removeEventListener('click', navThrough, true);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('gives a click that a page transition took off the bar to the link under the pointer', () => {
    const { followed, other } = setUp();
    document.documentElement.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 620, clientY: 30 }));
    expect(followed).toHaveBeenCalledTimes(1);
    expect(other).not.toHaveBeenCalled();
  });

  it('gives such a click to a link of the page under the pointer, unless the bar, a dialog or a waiting block is over it', () => {
    const { followed, other } = setUp();
    const bar = document.querySelector('header') as HTMLElement;
    bar.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 60 });
    document.body.insertAdjacentHTML('beforeend', '<main><a href="/work/a/">A</a><div data-wait><a href="/work/b/">B</a></div></main>');
    const a = document.querySelector('a[href="/work/a/"]') as HTMLElement;
    const b = document.querySelector('a[href="/work/b/"]') as HTMLElement;
    a.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 300, width: 200, height: 100 });
    b.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 500, width: 200, height: 100 });
    const page = vi.fn((e: Event) => e.preventDefault());
    const waiting = vi.fn((e: Event) => e.preventDefault());
    a.addEventListener('click', page);
    b.addEventListener('click', waiting);
    const click = (y: number) => document.documentElement.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 150, clientY: y }));
    click(350);
    expect(page).toHaveBeenCalledTimes(1);
    click(550);
    expect(waiting).not.toHaveBeenCalled();
    // The bar lies over the page's top: a link scrolled under it is not what the visitor saw.
    a.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 0, width: 200, height: 100 });
    click(30);
    expect(page).toHaveBeenCalledTimes(1);
    document.body.insertAdjacentHTML('beforeend', '<dialog open><button>Close</button></dialog>');
    a.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 300, width: 200, height: 100 });
    click(350);
    expect(page).toHaveBeenCalledTimes(1);
    expect(followed).not.toHaveBeenCalled();
    expect(other).not.toHaveBeenCalled();
  });

  it('leaves a click beside the links, and one the link got itself, as they are', () => {
    const { followed, other, about } = setUp();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 400 }));
    expect(followed).not.toHaveBeenCalled();
    expect(other).not.toHaveBeenCalled();
    about.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 620, clientY: 30 }));
    expect(followed).toHaveBeenCalledTimes(1);
  });

  it('hands such a click only to a link to a page or a place, never to one that opens a tab, a file or the lightbox', () => {
    setUp();
    document.body.insertAdjacentHTML(
      'beforeend',
      '<main><a class="lead-open" href="/images/work/a.webp" target="_blank">Lead</a><a href="/cv.pdf" download>CV</a><a href="mailto:a@b.c">Mail</a></main>',
    );
    const opened = vi.fn((e: Event) => e.preventDefault());
    for (const a of document.querySelectorAll<HTMLElement>('main a')) {
      a.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 300, width: 400, height: 100 });
      a.addEventListener('click', opened);
    }
    document.documentElement.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 150, clientY: 350 }));
    expect(opened).not.toHaveBeenCalled();
  });

  // The rule for a tap that follows a tap on a link. Times are the events' own, so each test sets them:
  // past any real clock value, so the clicks of the tests above are long ago.
  let now = 1e14;
  function tap(el: Element, x: number, y: number, after: number, detail = 1) {
    now += after;
    const e = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y, detail });
    Object.defineProperty(e, 'timeStamp', { value: now });
    el.dispatchEvent(e);
    return e;
  }
  /** A study with the next-project block tapped at 200,400, and the lead the arriving study shows there. */
  function study() {
    const made = setUp();
    now += 1e4;
    history.replaceState(null, '', '/work/a/');
    const bar = document.querySelector('header') as HTMLElement;
    bar.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 60 });
    const next = document.createElement('a');
    next.href = '/work/b/';
    next.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 300, width: 1000, height: 200 });
    next.addEventListener('click', (e) => e.preventDefault());
    const lead = Object.assign(document.createElement('a'), { className: 'lead-open', href: '/images/work/b.webp', target: '_blank' });
    lead.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 250, width: 1000, height: 300 });
    const opened = vi.fn((e: Event) => e.preventDefault());
    lead.addEventListener('click', opened);
    document.body.append(next);
    /** The page changes: the address, and the lead where the block was. */
    const arrive = () => {
      history.pushState(null, '', '/work/b/');
      next.replaceWith(lead);
    };
    return { ...made, next, lead, opened, arrive };
  }
  afterEach(() => history.replaceState(null, '', '/'));

  it('lets a tap repeated on the arriving page, less than 700 ms after the one before, do nothing', () => {
    const { next, lead, opened, arrive, vt } = study();
    tap(next, 200, 400, 0);
    arrive();
    // No transition runs (reduced motion, or a browser without them): the rule is the same.
    const second = tap(lead, 200, 400, 100);
    expect(second.defaultPrevented).toBe(true);
    // A third tap repeats the second: 700 ms after the first, 600 after the one before it, while a transition runs or not.
    vt.mockReturnValue(true);
    const third = tap(lead, 220, 380, 600);
    expect(third.defaultPrevented).toBe(true);
    expect(opened).not.toHaveBeenCalled();
    // 700 ms after the last tap the place is the arriving page's, transition or not: the lead opens at the first tap.
    const own = tap(lead, 200, 400, 700);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(own.defaultPrevented).toBe(true); // by the lead's own listener here
  });

  it('drops such a repeat that a page transition took, instead of handing it to a link the arriving page has there', () => {
    const { next, arrive } = study();
    tap(next, 200, 400, 0);
    arrive();
    const row = document.createElement('a');
    row.href = '/work/c/';
    row.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 350, width: 1000, height: 100 });
    const followed = vi.fn((e: Event) => e.preventDefault());
    row.addEventListener('click', followed);
    document.body.append(row);
    tap(document.documentElement, 200, 400, 150);
    expect(followed).not.toHaveBeenCalled();
    tap(document.documentElement, 200, 400, 700);
    expect(followed).toHaveBeenCalledTimes(1);
  });

  it('remembers the link a taken click was handed to, so its repeat does nothing either', () => {
    const { followed, opened, lead } = study();
    document.body.append(lead);
    const about = document.querySelector('a[href="/about/"]') as HTMLElement;
    about.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 300, width: 200, height: 100 }); // a link of the page body here
    tap(document.documentElement, 150, 350, 0);
    expect(followed).toHaveBeenCalledTimes(1);
    history.pushState(null, '', '/about/');
    expect(tap(lead, 150, 350, 200).defaultPrevented).toBe(true);
    expect(opened).not.toHaveBeenCalled();
  });

  it('always lets the bar have its tap, also where the tapped link ran under it', () => {
    const { next, followed, arrive, vt } = study();
    vt.mockReturnValue(true); // a transition runs
    next.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 500 });
    tap(next, 200, 300, 0);
    arrive();
    // Taken by the transition: handed to About.
    tap(document.documentElement, 620, 30, 80);
    expect(followed).toHaveBeenCalledTimes(1);
    // Not taken: About gets it itself.
    const about = document.querySelector('a[href="/about/"]') as HTMLElement;
    expect(tap(about, 620, 30, 80).defaultPrevented).toBe(true); // by the link's own listener
    expect(followed).toHaveBeenCalledTimes(2);
  });

  it('drops nothing while the page is the one the link was tapped on: before it changes, and after Back', () => {
    const { next, arrive } = study();
    const again = vi.fn();
    next.addEventListener('click', again);
    tap(next, 200, 400, 0);
    // Still the old page (a slow network, or a hero row that one tap chooses and the next opens).
    tap(next, 200, 400, 150);
    expect(again).toHaveBeenCalledTimes(2);
    arrive();
    history.replaceState(null, '', '/work/a/'); // Back
    document.body.append(next);
    tap(next, 200, 400, 150);
    expect(again).toHaveBeenCalledTimes(3);
  });

  it('leaves a click without a pointer alone (Enter, click()): it is no repeat and no later tap is a repeat of it', () => {
    const { next, lead, opened, arrive } = study();
    tap(next, 200, 400, 0, 0); // Enter: WebKit gives it the middle of the link as its place
    arrive();
    tap(lead, 200, 400, 100);
    expect(opened).toHaveBeenCalledTimes(1);
    history.replaceState(null, '', '/work/a/');
    lead.replaceWith(next);
    tap(next, 200, 400, 1000);
    arrive();
    tap(lead, 200, 400, 100, 0);
    expect(opened).toHaveBeenCalledTimes(2);
  });

  it('drops a repeat of a tap that started a glide, whatever the glide carried under the finger, for 700 ms', () => {
    setUp();
    document.removeEventListener('click', navThrough, true);
    document.addEventListener('click', glide, true); // before navThrough, as the bar adds them
    document.addEventListener('click', navThrough, true);
    now += 1e4;
    const chip = Object.assign(document.createElement('a'), { href: '#message' });
    chip.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 380, width: 200, height: 40 });
    chip.addEventListener('click', (e) => e.preventDefault()); // jsdom cannot jump
    const plate = Object.assign(document.createElement('a'), { href: '/work/b/' });
    plate.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 300, width: 400, height: 200 });
    const opened = vi.fn((e: Event) => e.preventDefault());
    plate.addEventListener('click', opened);
    document.body.append(chip);
    tap(chip, 200, 400, 0);
    chip.replaceWith(plate); // the glide carried a plate under the finger; the page is the same
    expect(tap(plate, 200, 400, 150).defaultPrevented).toBe(true);
    expect(opened).not.toHaveBeenCalled();
    tap(plate, 200, 400, 700); // a deliberate tap later belongs to what is there
    expect(opened).toHaveBeenCalledTimes(1);
    document.removeEventListener('click', glide, true);
    window.dispatchEvent(new Event('scrollend'));
  });

  it('cancels the mousedown of such a repeat, so nothing the glide carried under the pointer takes focus', () => {
    setUp();
    document.removeEventListener('click', navThrough, true);
    document.addEventListener('click', glide, true); // before navThrough, as the bar adds them
    document.addEventListener('click', navThrough, true);
    document.addEventListener('mousedown', holdFocus, true);
    const bar = document.querySelector('header') as HTMLElement;
    bar.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 60 });
    const chip = Object.assign(document.createElement('a'), { href: '#message' });
    chip.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: 20, width: 200, height: 400 }); // runs under the bar
    chip.addEventListener('click', (e) => e.preventDefault());
    document.body.append(chip);
    const down = (x: number, y: number, after: number) => {
      now += after;
      const e = new MouseEvent('mousedown', { bubbles: true, cancelable: true, clientX: x, clientY: y, detail: 1 });
      Object.defineProperty(e, 'timeStamp', { value: now });
      document.body.dispatchEvent(e);
      return e.defaultPrevented;
    };
    now += 1e4;
    expect(down(200, 400, 0)).toBe(false); // no tap started a glide
    tap(chip, 200, 400, 0);
    expect(down(200, 400, 150)).toBe(true); // the field there takes no focus
    expect(down(200, 30, 50)).toBe(false); // over the bar
    expect(down(200, 600, 50)).toBe(false); // outside the box
    expect(down(200, 400, 450)).toBe(false); // 700 ms after the tap: the visitor's own
    document.removeEventListener('click', glide, true);
    document.removeEventListener('mousedown', holdFocus, true);
    window.dispatchEvent(new Event('scrollend'));
  });

  it('asks the browser nothing about view transitions, so one without them is as safe', () => {
    const { next, lead, opened, arrive } = study();
    vi.stubGlobal('CSS', undefined);
    const matches = vi.spyOn(document.documentElement, 'matches');
    tap(next, 200, 400, 0);
    arrive();
    expect(tap(lead, 200, 400, 100).defaultPrevented).toBe(true);
    expect(opened).not.toHaveBeenCalled();
    tap(lead, 200, 400, 700);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(matches).not.toHaveBeenCalled();
  });
});

describe('markTop', () => {
  it('marks the bar while the page is less than 4rem down, and follows the scroll', () => {
    const bar = document.createElement('header');
    document.documentElement.style.fontSize = '16px'; // jsdom has no default text size
    const to = (y: number) => {
      vi.stubGlobal('scrollY', y);
      window.dispatchEvent(new Event('scroll'));
    };
    let layout = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          layout = cb;
        }
        observe() {}
      },
    );
    vi.stubGlobal('scrollY', 400); // a reload part-way down: right from the start
    markTop(bar);
    expect(bar.hasAttribute('data-top')).toBe(false);
    vi.stubGlobal('scrollY', 0); // a scroll restored during layout, its scroll event not yet sent
    layout();
    expect(bar.hasAttribute('data-top')).toBe(true);
    to(400);
    expect(bar.hasAttribute('data-top')).toBe(false);
    to(30);
    expect(bar.hasAttribute('data-top')).toBe(true);
    to(64);
    expect(bar.hasAttribute('data-top')).toBe(false);
    to(0);
    expect(bar.hasAttribute('data-top')).toBe(true);
    vi.unstubAllGlobals();
    document.documentElement.style.fontSize = '';
  });
});
