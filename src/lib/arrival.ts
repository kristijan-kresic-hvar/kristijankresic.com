/** Set by a browser Back or Forward step, cleared by the next click (every in-site link starts with one). */
let traversed = false;
if (typeof window !== 'undefined') {
  addEventListener('popstate', () => {
    traversed = true;
  });
  addEventListener(
    'click',
    () => {
      traversed = false;
    },
    true,
  );
}

/**
 * True while the page on screen was reached by the browser's Back or Forward. Such a page shows its
 * entrances at rest at once (S4, S8): the visitor has seen them already.
 */
export const cameBack = () => traversed;

/** Inputs that mean the visitor is moving the page themselves. */
const INPUTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
/** Set by the first of those inputs on this document; from then on every scroll is the visitor's. */
let touched = false;

/**
 * On a reload or history load, calls `landed` now and on each scroll before the visitor's first
 * wheel, touch, key or pointer input: such a scroll is the browser putting back the saved place
 * (Chromium is there before scripts run, WebKit paints the top first and jumps at load), so what lands
 * in view was seen. Does nothing on any other load. Returns a function that stops listening.
 */
export function whileRestoring(landed: () => void): () => void {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (touched || (nav?.type !== 'reload' && nav?.type !== 'back_forward')) return () => {};
  const onInput = () => {
    touched = true;
    stop();
  };
  const stop = () => {
    removeEventListener('scroll', landed);
    for (const type of INPUTS) removeEventListener(type, onInput, true);
  };
  addEventListener('scroll', landed, { passive: true });
  for (const type of INPUTS) addEventListener(type, onInput, { capture: true, passive: true });
  landed();
  return stop;
}

/**
 * True while a page transition is on screen. Something that lights or moves on arrival waits for its
 * end, so it is not hidden under the transition's layer. False where the selector is unknown.
 */
export function transitioning() {
  try {
    return document.documentElement.matches(':active-view-transition');
  } catch {
    return false;
  }
}
