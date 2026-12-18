import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { HomeLink } from './home-link';

const nav = vi.hoisted(() => ({ pathname: '/about/' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));
// The prefetch prop as the link got it: false, null (the default) or not passed.
vi.mock('next/link', () => ({
  default: ({ prefetch, href, ...rest }: ComponentProps<'a'> & { prefetch?: boolean | null }) => (
    <a href={String(href)} data-prefetch={String(prefetch)} {...rest} />
  ),
}));

afterEach(() => {
  nav.pathname = '/about/';
});

const link = () => screen.getByRole('link', { name: 'Home' });

describe('HomeLink', () => {
  it.each([
    ['pointer', (a: HTMLElement) => fireEvent.pointerEnter(a)],
    ['touch', (a: HTMLElement) => fireEvent.touchStart(a)],
    ['focus', (a: HTMLElement) => fireEvent.focus(a)],
  ])('from another page prefetches the landing only after %s intent', (_, intent) => {
    render(<HomeLink href="/#work">Home</HomeLink>);
    expect(link()).toHaveAttribute('data-prefetch', 'false');
    intent(link());
    expect(link()).toHaveAttribute('data-prefetch', 'null');
  });

  it('is a plain link on the landing and for links elsewhere', () => {
    nav.pathname = '/';
    render(<HomeLink href="/">Home</HomeLink>);
    expect(link()).toHaveAttribute('data-prefetch', 'undefined');
    nav.pathname = '/about/';
    render(<HomeLink href="/work/project-4/">Away</HomeLink>);
    expect(screen.getByRole('link', { name: 'Away' })).toHaveAttribute('data-prefetch', 'undefined');
  });
});
