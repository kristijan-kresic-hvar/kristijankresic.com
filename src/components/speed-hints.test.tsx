import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { AnnotatedShot } from './annotated-shot';
import { HeroStage } from './hero/hero-stage';
import { Screens } from './screens';
import { FEATURED } from '@/content/work';

// The preloads go to React's <head> hints, which a client render does not write: the calls are read instead.
const preload = vi.hoisted(() => vi.fn());
vi.mock('react-dom', async (original) => ({ ...(await original<typeof import('react-dom')>()), preload }));

afterEach(() => {
  cleanup();
  preload.mockClear();
});

const imgs = (root: HTMLElement) => Array.from(root.querySelectorAll('img'));

describe('speed hints (F4, F5)', () => {
  it('the landing: only the first plate is high priority, and it is preloaded for the layout that shows it', () => {
    const { container } = render(<HeroStage studies={FEATURED} />);
    const first = `/images/work/${FEATURED[0]?.slug ?? ''}-plate`;
    const high = imgs(container).filter((img) => img.getAttribute('fetchpriority') === 'high');
    // The rail's copy and the stage's copy of plate 1: one shows in the rail layouts, the other everywhere else.
    expect(high).toHaveLength(2);
    for (const img of high) {
      expect(img.getAttribute('srcset')).toBe(`${first}-sm.webp 960w, ${first}.webp 1920w`);
      expect(img.getAttribute('loading')).toBe('eager');
    }
    // Where a copy is hidden it loads a blank, so at any width only the copy on screen fetches at high priority.
    const blanks = high.map((img) => Array.from(img.parentElement?.querySelectorAll('source') ?? []).find((s) => s.srcset.startsWith('data:')));
    expect(blanks.map((s) => s?.media)).toEqual([
      '(min-width: 40rem) and (min-height: 31.25rem), (min-width: 64rem)',
      '(max-width: 39.99rem), (max-width: 63.99rem) and (max-height: 31.24rem)',
    ]);
    for (const img of imgs(container)) {
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
    }
    const urls = preload.mock.calls.map(([href]) => href as string);
    expect(new Set(urls)).toEqual(new Set([`${first}-sm.webp`, `${first}.webp`]));
    // Every preload carries a srcset: a bare high-priority href would go to an HTTP header and be lost in the static export.
    for (const [, options] of preload.mock.calls) expect(typeof (options as { imageSrcSet?: unknown }).imageSrcSet).toBe('string');
    for (const [, options] of preload.mock.calls) {
      expect(options).toMatchObject({ as: 'image', fetchPriority: 'high' });
      expect(typeof (options as { media?: unknown }).media).toBe('string');
    }
    // Each wide preload names the srcset and sizes of the <img> it stands in for.
    for (const img of high) {
      const wide = preload.mock.calls.find(([, o]) => (o as { imageSizes?: string }).imageSizes === img.getAttribute('sizes'));
      expect(wide?.[1]).toMatchObject({ imageSrcSet: img.getAttribute('srcset') });
    }
  });

  it('a case study: the lead picture is high priority, eager, sized, and preloaded with its own srcset and sizes', () => {
    const { container } = render(<AnnotatedShot src="/x.webp" alt="shot" width={1600} height={1000} annotations={[]} />);
    const [img] = imgs(container);
    expect(img?.getAttribute('fetchpriority')).toBe('high');
    expect(img?.getAttribute('loading')).toBe('eager');
    expect(img?.getAttribute('width')).toBe('1600');
    expect(img?.getAttribute('height')).toBe('1000');
    expect(preload).toHaveBeenCalledWith('/x-card.webp', expect.objectContaining({ fetchPriority: 'high', imageSrcSet: '/x-card.webp', media: '(max-width: 40rem)' }));
    expect(preload).toHaveBeenCalledWith(
      '/x.webp',
      expect.objectContaining({ fetchPriority: 'high', imageSrcSet: img?.getAttribute('srcset'), imageSizes: img?.getAttribute('sizes') }),
    );
  });

  it('the screens below it are lazy and decode off the main thread, and claim no priority', () => {
    const { container } = render(<Screens title="Demo" screens={[{ src: '/a.webp', alt: 'A' }, { src: '/b.webp', alt: 'B' }]} />);
    const grid = imgs(container).filter((img) => img.closest('.sc-grid'));
    expect(grid).toHaveLength(2);
    for (const img of grid) {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('decoding')).toBe('async');
      expect(img.getAttribute('fetchpriority')).not.toBe('high');
    }
  });
});
