import { afterEach, describe, expect, it, vi } from 'vitest';
import { glide, navThrough } from './nav';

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
    return { followed, other, about };
  }
  afterEach(() => document.removeEventListener('click', navThrough, true));

  it('gives a click that a page transition took off the bar to the link under the pointer', () => {
    const { followed, other } = setUp();
    document.documentElement.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 620, clientY: 30 }));
    expect(followed).toHaveBeenCalledTimes(1);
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
});
