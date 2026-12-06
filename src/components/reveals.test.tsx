import { afterEach, describe, expect, it, vi } from 'vitest';
import { armReveals } from './reveals';

type Watch = (entries: { isIntersecting: boolean; target: Element }[]) => void;

/** Two blocks: one in view, one below the window (jsdom's window is 768 tall). */
function page() {
  document.body.innerHTML = '<p class="rise" id="seen"></p><p class="rise" id="below"></p>';
  const seen = document.getElementById('seen') as HTMLElement;
  const below = document.getElementById('below') as HTMLElement;
  seen.getBoundingClientRect = () => ({ top: 100, bottom: 200 }) as DOMRect;
  below.getBoundingClientRect = () => ({ top: 2000, bottom: 2100 }) as DOMRect;
  return { seen, below };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('armReveals', () => {
  it('hides only what is below the window, shows it once it scrolls in, and shows the rest on cleanup', () => {
    let fire: Watch = () => {};
    const unobserve = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: Watch) {
          fire = cb;
        }
        observe() {}
        unobserve = unobserve;
        disconnect() {}
      },
    );
    const { seen, below } = page();
    const disarm = armReveals();
    expect(seen).not.toHaveAttribute('data-wait');
    expect(below).toHaveAttribute('data-wait');

    fire([{ isIntersecting: false, target: below }]);
    expect(below).toHaveAttribute('data-wait');
    fire([{ isIntersecting: true, target: below }]);
    expect(below).not.toHaveAttribute('data-wait');
    expect(unobserve).toHaveBeenCalledWith(below);

    // jumped past without ever crossing the window: shown the next time anything is revealed
    below.dataset.wait = '';
    below.getBoundingClientRect = () => ({ top: -900, bottom: -700 }) as DOMRect;
    fire([]);
    expect(below).not.toHaveAttribute('data-wait');

    below.dataset.wait = '';
    disarm();
    expect(below).not.toHaveAttribute('data-wait');
  });

  it('on a reload, blocks a scroll with no input yet brings into the window show at once; after input they wait for the watcher', () => {
    const unobserve = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve = unobserve;
        disconnect() {}
      },
    );
    const restore = (type: string) => vi.stubGlobal('performance', { getEntriesByType: () => [{ type }] });
    const { below } = page();
    const finish = vi.fn();
    below.getAnimations = vi.fn().mockReturnValue([{ finish }]);
    const into = () => {
      below.getBoundingClientRect = () => ({ top: 300, bottom: 400 }) as DOMRect;
      dispatchEvent(new Event('scroll'));
    };

    // a first visit: a scroll is the visitor's, and the watcher reveals as usual
    restore('navigate');
    let disarm = armReveals();
    into();
    expect(below).toHaveAttribute('data-wait');
    disarm();

    // a reload: the browser puts the place back; what is now in view shows with its transition finished
    restore('reload');
    below.getBoundingClientRect = () => ({ top: 2000, bottom: 2100 }) as DOMRect;
    disarm = armReveals();
    expect(below).toHaveAttribute('data-wait');
    into();
    expect(below).not.toHaveAttribute('data-wait');
    expect(finish).toHaveBeenCalled();
    expect(unobserve).toHaveBeenCalledWith(below);
    disarm();

    // once the visitor has touched a wheel, key, pointer or screen, scrolls are theirs
    below.getBoundingClientRect = () => ({ top: 2000, bottom: 2100 }) as DOMRect;
    disarm = armReveals();
    dispatchEvent(new Event('pointerdown'));
    into();
    expect(below).toHaveAttribute('data-wait');
    disarm();
  });

  it('hides nothing under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { below } = page();
    armReveals();
    expect(below).not.toHaveAttribute('data-wait');
  });
});
