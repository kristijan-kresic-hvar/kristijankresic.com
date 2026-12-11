import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { HeroStage } from './hero-stage';
import { FEATURED } from '@/content/work';

type Named = { name?: string; share?: string; children?: ReactNode };
/** The props each ViewTransition was last rendered with, keyed by the class of the element it wraps. */
const named: { wraps: string; name?: string; share?: string }[] = [];

// The test DOM runs no view transitions, so the names are read off the props the hero hands React.
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  ViewTransition: ({ name, share, children }: Named) => {
    named.push({ wraps: String((children as ReactElement<{ className?: string }>).props.className), name, share });
    return children;
  },
}));

const plainQuery = window.matchMedia.bind(window);
const stageShowing = (showing: boolean) =>
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => Object.assign(plainQuery(query), { matches: showing }));

/** Renders the hero and returns the last name and share each plate was given, rail plates first. */
function names() {
  named.length = 0;
  render(<HeroStage studies={FEATURED} />);
  const last = (wraps: string) => named.filter((n) => n.wraps.startsWith(wraps)).slice(-FEATURED.length);
  return { rail: last('stage-thumb'), stage: last('stage-face') };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('HeroStage plate names', () => {
  const first = FEATURED[0]?.slug ?? '';

  it('lets the stage plates carry the travelling names where the stage shows', () => {
    stageShowing(true);
    const { rail, stage } = names();
    expect(stage.map((n) => n.name)).toEqual(FEATURED.map((s) => `plate-${s.slug}`));
    expect(stage.map((n) => n.share)).toEqual(FEATURED.map((s) => (s.slug === first ? 'plate-morph' : 'none')));
    expect(rail.every((n) => n.name === 'auto' && n.share === 'none')).toBe(true);
  });

  it('hands the names to the rail plates in the phone layouts, the current one the only one that travels', () => {
    stageShowing(false);
    const { rail, stage } = names();
    expect(rail.map((n) => n.name)).toEqual(FEATURED.map((s) => `plate-${s.slug}`));
    expect(rail.map((n) => n.share)).toEqual(FEATURED.map((s) => (s.slug === first ? 'plate-morph' : 'none')));
    expect(stage.every((n) => n.name === 'auto' && n.share === 'none')).toBe(true);
  });
});
