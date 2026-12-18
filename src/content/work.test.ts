import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { WORK, FEATURED, EARLIER, getCaseStudy, hasPlate } from './work';

describe('work content', () => {
  it('has unique slugs that are URL-safe', () => {
    const slugs = WORK.map((w) => w.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
  });

  it('splits into featured and earlier without overlap', () => {
    expect(FEATURED.length + EARLIER.length).toBe(WORK.length);
    expect(FEATURED.length).toBe(6);
  });

  it('ships a hero and a card image for every study that has a picture, and every featured one has one', () => {
    for (const w of FEATURED) expect(w.image, w.slug).toBeDefined();
    for (const w of WORK) {
      if (!w.image) continue;
      const hero = path.join(process.cwd(), 'public', w.image.src);
      const card = hero.replace('.webp', '-card.webp');
      expect(existsSync(hero), `${w.slug} hero`).toBe(true);
      expect(existsSync(card), `${w.slug} card`).toBe(true);
      for (let i = 1; i <= w.screens.length; i++) {
        expect(existsSync(path.join(process.cwd(), 'public/images/work', `${w.slug}-screen-${i}.webp`)), `${w.slug} screen ${i}`).toBe(true);
      }
      if (w.before) expect(existsSync(path.join(process.cwd(), 'public/images/work', `${w.slug}-before.webp`)), `${w.slug} before`).toBe(true);
    }
  });

  it('describes every extra screen: no empty alt text, and no two screens of a study share one', () => {
    for (const w of WORK) {
      for (const alt of w.screens) expect(alt.trim(), w.slug).not.toBe('');
      expect(new Set(w.screens).size, w.slug).toBe(w.screens.length);
    }
  });

  it('keeps every title short enough for one line with room for the next-project arrow', () => {
    for (const w of WORK) expect(w.title.length, w.title).toBeLessThanOrEqual(22);
  });

  it('captions every featured study and ships a plate at both sizes wherever one is claimed', () => {
    for (const w of FEATURED) expect(w.short, w.slug).toBeTruthy();
    for (const w of WORK.filter(hasPlate)) {
      for (const size of ['', '-sm']) {
        expect(existsSync(path.join(process.cwd(), 'public/images/work', `${w.slug}-plate${size}.webp`)), `${w.slug} plate${size}`).toBe(true);
      }
    }
  });

  it('places every hotspot inside the image', () => {
    for (const w of WORK) for (const a of w.annotations) {
      expect(a.x, `${w.slug} ${a.title}`).toBeGreaterThan(0);
      expect(a.x).toBeLessThan(100);
      expect(a.y).toBeGreaterThan(0);
      expect(a.y).toBeLessThan(100);
    }
  });

  it('keeps every note within the longest title and text the site had at the start of the content pass, so notes fit on a phone', () => {
    for (const w of WORK) for (const a of w.annotations) {
      expect(a.title.length, a.title).toBeLessThanOrEqual(39);
      expect(a.text.length, a.title).toBeLessThanOrEqual(185);
    }
  });

  it('keeps every claim concrete: no superlatives', () => {
    const banned = /\b(first-of-its-kind|world-class|best-in-class|top-\d)\b/i;
    for (const w of WORK) {
      const text = [w.tagline, w.summary, ...w.highlights, w.outcome ?? ''].join(' ');
      expect(text, w.slug).not.toMatch(banned);
    }
  });

  it('looks studies up by slug', () => {
    expect(getCaseStudy('project-1')?.client).toBe('Project 1');
    expect(getCaseStudy('nope')).toBeUndefined();
  });
});
