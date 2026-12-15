import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('next project block (globals.css)', () => {
  const css = readFileSync('src/app/globals.css', 'utf8');
  it('keeps the band transition off the plate, so WebKit holds the edge unlit through its 400 ms wait', () => {
    const plate = /\.cs-next:is\(:hover, :focus-visible\) \.cs-next-plate \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(plate).toContain('border-color var(--duration-normal) var(--ease-standard) 400ms');
    expect(plate).not.toContain('--sweep');
    const band = /\.cs-next:is\(:hover, :focus-visible\) \.cs-next-plate::after \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(band).toContain('--sweep: 130%');
    expect(band).toContain('--sweep 1200ms var(--ease-standard) 600ms');
  });
});
