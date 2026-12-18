import type { Metadata } from 'next';
import { PROFILE } from '@/content/profile';
import type { CaseStudy } from '@/content/work';

/** The production origin every canonical, share and structured-data URL points at. */
export const SITE = 'https://kristijankresic.com';

/** The home page's title and description; the layout uses them as the site defaults too. */
export const HOME = {
  title: `${PROFILE.name} · Frontend engineer (React, Next.js, TypeScript)`,
  description:
    // Starts with the plain spelling so a search typed without diacritics finds the page.
    `${PROFILE.nameAscii}, frontend engineer in Croatia, available now. 4+ years professional, mostly React, Next.js and TypeScript, lately for North American clients.`,
};

/** The site's own share card, for pages without a picture of their own. */
export const SITE_IMAGE = { url: '/images/og.png', width: 1200, height: 630, alt: `${PROFILE.name}, frontend engineer` };

/** A case study's title: the project and his role on it, e.g. "Project 4, full-stack developer". */
export function caseStudyTitle(study: CaseStudy): string {
  const role = study.role.replace(/ \(.*\)$/, '');
  return `${study.title}, ${role.charAt(0).toLowerCase()}${role.slice(1)} · ${PROFILE.name}`;
}

/** A case study's 1200x630 share card, made from its lead picture by scripts/og-images.mjs, or the site card when it has no picture. */
export function caseStudyImage(study: CaseStudy) {
  return study.image ? { url: `/images/og/${study.slug}.jpg`, width: 1200, height: 630, alt: study.image.alt } : SITE_IMAGE;
}

/** Metadata of an indexable page: its title, description, own canonical address and a share card that says the same. */
export function pageMetadata({ title, description, path, image = SITE_IMAGE }: { title: string; description: string; path: string; image?: typeof SITE_IMAGE }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: PROFILE.name, title, description, url: path, images: [image] },
  };
}

/** The person the site is about. Pages refer to this one entity by its `@id`. No email or phone: those stay on the page. */
export const PERSON = {
  '@type': 'Person',
  '@id': `${SITE}/#person`,
  name: PROFILE.name,
  alternateName: PROFILE.nameAscii,
  jobTitle: PROFILE.headline,
  url: `${SITE}/`,
  image: `${SITE}/images/headshot.webp`,
  sameAs: [PROFILE.github, PROFILE.linkedin],
  knowsAbout: [...PROFILE.stack],
  address: { '@type': 'PostalAddress', addressLocality: 'Hvar', addressCountry: 'HR' },
};

/** Home page structured data: the person and the site. */
export const HOME_LD = {
  '@context': 'https://schema.org',
  '@graph': [PERSON, { '@type': 'WebSite', '@id': `${SITE}/#website`, name: PROFILE.name, url: `${SITE}/`, about: { '@id': PERSON['@id'] } }],
};

/** About page structured data: a profile page whose subject is the person. */
export const ABOUT_LD = { '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${SITE}/about/`, mainEntity: PERSON };

/** Case-study structured data: the trail Home, Work, the project. */
export function breadcrumbLd(study: CaseStudy) {
  const trail = [
    ['Home', `${SITE}/`],
    ['Work', `${SITE}/#work`],
    [study.title, `${SITE}/work/${study.slug}/`],
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
}

/** Renders structured data as the Next.js JSON-LD guide does, with `<` escaped so text can never close the script. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
