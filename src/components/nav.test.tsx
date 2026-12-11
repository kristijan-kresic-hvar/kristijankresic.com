import { afterEach, describe, expect, it, vi } from 'vitest';
import { glide } from './nav';

afterEach(() => {
  vi.useRealTimers();
  delete document.documentElement.dataset.glide;
});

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

  it('leaves links to other pages alone, so the router and the restore on Back stay instant', () => {
    click('<a href="/about/"><span>About</span></a>');
    expect(document.documentElement.dataset.glide).toBeUndefined();
  });
});
