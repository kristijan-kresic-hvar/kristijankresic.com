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
