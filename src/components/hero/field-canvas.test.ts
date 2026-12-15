import { afterEach, describe, expect, it, vi } from 'vitest';
import { runField } from './field-canvas';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.click(); // clears a Back step for the next test
});

/** Runs the field on a stub 2D context and returns the canvas after its first frame. */
function firstFrame(bottom: number) {
  const ctx = { setTransform() {}, clearRect() {}, stroke() {} };
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { getContext: () => ctx });
  canvas.getBoundingClientRect = () => ({ bottom }) as DOMRect;
  vi.stubGlobal('Path2D', class { moveTo() {} lineTo() {} });
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  // The first size draws the first frame.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private cb: () => void) {}
      observe() { this.cb(); }
      disconnect() {}
    },
  );
  const stop = runField(canvas, document.createElement('div'), 'p');
  stop();
  return canvas;
}

describe('runField first frame', () => {
  it('fades the field in on a first arrival with it in view', () => {
    const canvas = firstFrame(600);
    expect(canvas).toHaveAttribute('data-on');
    expect(canvas.style.transition).toBe('');
  });

  it('shows it at once after Back or Forward', () => {
    dispatchEvent(new PopStateEvent('popstate'));
    expect(firstFrame(600).style.transition).toBe('none');
  });

  it('shows it at once when the page is already scrolled past it', () => {
    expect(firstFrame(0).style.transition).toBe('none');
  });
});
