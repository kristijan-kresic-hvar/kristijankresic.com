import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { Metadata } from 'next';
import Home, { metadata as homeMeta } from '@/app/page';
import About, { metadata as aboutMeta } from '@/app/about/page';
import CaseStudyPage, { generateMetadata } from '@/app/work/[slug]/page';
import { metadata as layoutMeta } from '@/app/layout';
import { metadata as thanksMeta } from '@/app/thanks/page';
import { metadata as notSentMeta } from '@/app/not-sent/page';
import sitemap from '@/app/sitemap';
import { PROFILE } from '@/content/profile';
import { WORK } from '@/content/work';
import { ABOUT_LD, HOME_LD, PERSON, SITE, breadcrumbLd } from './seo';

// The layout's fonts are a build-time loader; the test only reads its metadata.
vi.mock('next/font/google', () => ({ Geist: () => ({ variable: '' }), Geist_Mono: () => ({ variable: '' }) }));

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const pages: { path: string; meta: Metadata }[] = [
  { path: '/', meta: homeMeta },
  { path: '/about/', meta: aboutMeta },
  ...(await Promise.all(WORK.map(async (w) => ({ path: `/work/${w.slug}/`, meta: await generateMetadata(params(w.slug)) })))),
];
const title = (m: Metadata) => (m.title as { absolute: string }).absolute;
const og = (m: Metadata) => m.openGraph as { title: string; description: string; url: string; images: { url: string; width: number; height: number; alt: string }[] };

describe('search metadata of every indexable page', () => {
  it('gives each page a unique title of 30 to 65 characters', () => {
    const titles = pages.map((p) => title(p.meta));
    for (const t of titles) expect(t.length, t).toBeGreaterThanOrEqual(30);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(65);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('gives each page a unique description of 110 to 160 characters that names the role', () => {
    const descriptions = pages.map((p) => p.meta.description ?? '');
    for (const d of descriptions) {
      expect(d.length, d).toBeGreaterThanOrEqual(110);
      expect(d.length, d).toBeLessThanOrEqual(160);
      expect(d, d).toMatch(/engineer|developer|lead/i);
      expect(d, d).not.toMatch(/\u2014/);
    }
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('points canonical and og:url at the page itself, with the trailing slash, and shares the same title and description', () => {
    for (const { path: p, meta } of pages) {
      expect(p).toMatch(/\/$/);
      expect(meta.alternates?.canonical, p).toBe(p);
      expect(og(meta).url, p).toBe(p);
      expect(og(meta).title, p).toBe(title(meta));
      expect(og(meta).description, p).toBe(meta.description);
    }
    expect(String(layoutMeta.metadataBase)).toBe(`${SITE}/`);
    expect(layoutMeta.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('shares a 1200x630 PNG or JPEG that exists, with alt text, and a case study its own picture where it has one', async () => {
    for (const { path: p, meta } of pages) {
      const [image] = og(meta).images;
      expect(image, p).toBeDefined();
      if (!image) continue;
      expect(image.url, p).toMatch(/\.(png|jpg)$/);
      expect(image.alt, p).toBeTruthy();
      const file = path.join(process.cwd(), 'public', image.url);
      expect(existsSync(file), image.url).toBe(true);
      const { width, height } = await sharp(file).metadata();
      expect([width, height], image.url).toEqual([1200, 630]);
      expect([image.width, image.height]).toEqual([1200, 630]);
    }
    for (const w of WORK.filter((s) => s.image)) {
      expect(og(await generateMetadata(params(w.slug))).images[0]?.url).toBe(`/images/og/${w.slug}.jpg`);
    }
  });

  it('carries the name without diacritics outside structured data', () => {
    expect(homeMeta.description).toMatch(/^Kristijan Kresic, frontend engineer/);
    expect(og(homeMeta).description).toBe(homeMeta.description);
    expect(layoutMeta.authors).toEqual([expect.objectContaining({ name: 'Kristijan Kresic' })]);
  });
});

describe('pages kept out of the index', () => {
  it('marks the form result pages noindex and lists exactly the indexable pages in the sitemap', () => {
    expect(thanksMeta.robots).toMatchObject({ index: false });
    expect(notSentMeta.robots).toMatchObject({ index: false });
    expect(sitemap().map((e) => e.url).sort()).toEqual(pages.map((p) => `${SITE}${p.path}`).sort());
    expect(readFileSync(path.join(process.cwd(), 'public/robots.txt'), 'utf8')).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});

describe('structured data', () => {
  it('describes the person on the home page, with the plain spelling and no contact details', () => {
    expect(HOME_LD['@graph']).toContainEqual(expect.objectContaining({ '@type': 'WebSite', url: `${SITE}/` }));
    expect(PERSON).toMatchObject({
      '@type': 'Person',
      name: 'Kristijan Krešić',
      alternateName: 'Kristijan Kresic',
      jobTitle: PROFILE.headline,
      url: `${SITE}/`,
      sameAs: [PROFILE.github, PROFILE.linkedin],
      address: { addressLocality: 'Hvar', addressCountry: 'HR' },
    });
    expect(PERSON.knowsAbout).toEqual(PROFILE.stack);
    expect(existsSync(path.join(process.cwd(), 'public', new URL(PERSON.image).pathname))).toBe(true);
    const json = JSON.stringify([HOME_LD, ABOUT_LD]);
    expect(json).not.toContain(PROFILE.email);
    expect(json).not.toMatch(/"(email|telephone)"/);
  });

  it('makes About a profile page of the same person', () => {
    expect(ABOUT_LD).toMatchObject({ '@type': 'ProfilePage', mainEntity: { '@id': PERSON['@id'] } });
  });

  it('gives every case study the trail Home, Work, the project', () => {
    for (const w of WORK) {
      const items = breadcrumbLd(w).itemListElement;
      expect(items.map((i) => [i.position, i.name])).toEqual([
        [1, 'Home'],
        [2, 'Work'],
        [3, w.title],
      ]);
      expect(items[2]?.item).toBe(`${SITE}/work/${w.slug}/`);
    }
  });
});

describe('page outline', () => {
  /** One h1, no skipped heading level, an alt on every image, and the page's JSON-LD parses. */
  function checkOutline(container: HTMLElement, name: string) {
    expect(container.querySelectorAll('h1'), name).toHaveLength(1);
    const levels = [...container.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), `${name} h${level}`).toBeLessThanOrEqual(1));
    for (const img of container.querySelectorAll('img')) expect(img.hasAttribute('alt'), `${name} ${img.getAttribute('src') ?? ''}`).toBe(true);
    const ld = [...container.querySelectorAll('script[type="application/ld+json"]')];
    expect(ld, name).toHaveLength(1);
    for (const s of ld) expect(() => JSON.parse(s.textContent) as unknown, name).not.toThrow();
  }

  it('holds on the home page and About', () => {
    checkOutline(render(<Home />).container, 'home');
    checkOutline(render(<About />).container, 'about');
  });

  it('holds on every case study', async () => {
    // jsdom cannot read pseudo-element styles, which the annotated picture measures; the outline does not depend on them.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const w of WORK) {
      const { container, unmount } = render(await CaseStudyPage(params(w.slug)));
      checkOutline(container, w.slug);
      unmount();
    }
  });

  it('declares the page language', () => {
    expect(readFileSync(path.join(process.cwd(), 'src/app/layout.tsx'), 'utf8')).toContain('<html lang="en"');
  });
});
