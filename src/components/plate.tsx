import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import type { CaseStudy } from '@/content/work';

/** A 1px transparent GIF: what a plate that is hidden at this width loads in place of its picture. */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/** The layouts where the hero stage is hidden and the rail of plates stands in for it (hero-stage.css). */
const RAILED = '(max-width: 39.99rem), (max-width: 63.99rem) and (max-height: 31.24rem)';

/** Every other layout: the hero stage shows and the rail's plates are hidden. */
const STAGED = '(min-width: 40rem) and (min-height: 31.25rem), (min-width: 64rem)';

/**
 * Where a priority plate is the one on screen above 48rem (below it every plate takes the 960px file,
 * so one preload covers both): the rail's in the rail layouts, the stage's elsewhere. The preloads ask
 * for the very file the picture's `srcset` and `sizes` will pick, and only where that picture is shown.
 */
const WIDE_LEAD = {
  rail: '(min-width: 48.01rem) and (max-width: 63.99rem) and (max-height: 31.24rem)',
  stage: '(min-width: 48.01rem) and (min-height: 31.25rem), (min-width: 64rem)',
};

/**
 * A project's lead image: a 16:10 plate cut from the Figma design export, the same size and crop
 * rule for every project. Phones get the 960px file. Larger screens choose between it and the
 * 1920px one by how wide the plate is drawn (`sizes`), so a plain desktop screen does not download
 * four times the pixels it can show.
 */
export function Plate({
  study,
  sizes,
  eager = false,
  priority = false,
  wideOnly = false,
  railOnly = false,
  className = '',
}: {
  study: CaseStudy;
  /** How wide the plate is drawn from 768px up, as a `sizes` value. */
  sizes: string;
  eager?: boolean;
  /** Fetch ahead of the other images on the page. */
  priority?: boolean;
  /** Never shown in the phone layouts (the hero stage): there it loads nothing, so phones do not fetch six hidden plates. */
  wideOnly?: boolean;
  /** Shown only in the rail layouts (the hero's rail): elsewhere it loads nothing, so a hidden copy never competes with the one on screen. */
  railOnly?: boolean;
  className?: string;
}) {
  const base = `/images/work/${study.slug}-plate`;
  const srcSet = `${base}-sm.webp 960w, ${base}.webp 1920w`;
  if (priority) {
    // As a one-file srcset, not a bare href: React sends a bare high-priority href as an HTTP header, which a static export drops.
    preload(`${base}-sm.webp`, { as: 'image', fetchPriority: 'high', imageSrcSet: `${base}-sm.webp`, media: '(max-width: 48rem)' });
    preload(`${base}.webp`, { as: 'image', fetchPriority: 'high', imageSrcSet: srcSet, imageSizes: sizes, media: wideOnly ? WIDE_LEAD.stage : WIDE_LEAD.rail });
  }
  const { props } = getImageProps({
    src: `${base}.webp`,
    alt: study.image?.alt ?? '',
    width: 1920,
    height: 1200,
    loading: eager ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : 'auto',
  });
  return (
    <picture>
      {wideOnly && <source media={RAILED} srcSet={BLANK} />}
      {railOnly && <source media={STAGED} srcSet={BLANK} />}
      <source media="(max-width: 48rem)" srcSet={`${base}-sm.webp`} />
      <img {...props} srcSet={srcSet} sizes={sizes} alt={study.image?.alt ?? ''} draggable={false} className={`block aspect-[16/10] w-full object-cover ${className}`} />
    </picture>
  );
}

/**
 * Props for the <ViewTransition> around a plate that should travel between the hero stage and the
 * case-study header: the same name on both ends pairs them, and the class is styled in globals.css.
 */
export const plateMorph = (slug: string) => ({ name: `plate-${slug}`, share: 'plate-morph', default: 'none' }) as const;

/**
 * The featured project the visitor last looked at in this page load, chosen in the hero or opened
 * as a case study ('' before either). The hero opens on it, so coming back from any case study its
 * plate has a place to travel to, not only the first one.
 */
let looked = '';
export const lastLookedAt = () => looked;
export function lookedAt(slug: string) {
  looked = slug;
}
