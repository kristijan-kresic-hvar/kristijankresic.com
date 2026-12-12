import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/container';
import { Facts } from '@/components/facts';
import { PROFILE } from '@/content/profile';
import { ABOUT_LD, JsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: `About ${PROFILE.name}, frontend engineer in Croatia`,
  description: `${PROFILE.name} is a frontend engineer on Hvar, Croatia, with 4+ years of professional work, building for the web since 2016. Open to remote and hybrid roles.`,
  path: '/about/',
});

const TIMELINE = [
  { when: 'Jan 2023 – Aug 2026', what: 'Frontend developer, Agilno (remote)', note: 'Embedded in six North American client teams: BioCirV, OnCallable, Suello, Vetster, Naitur, BuddyIns.' },
  { when: 'Apr 2022 – Nov 2022', what: 'Frontend web developer, amondi GmbH (Zagreb, hybrid)', note: 'Car Catcher and BuildMyCareer, two React apps run from a content management system (CMS).' },
  { when: 'Jul 2020 – Mar 2021', what: 'Web developer, Reroot (contract)', note: 'Agrivi marketing site rebuild.' },
  { when: '2019 – 2021', what: 'Freelance web developer, Hvar', note: 'Robinson Restaurant and local businesses.' },
  { when: '2016 – 2018', what: 'Algebra Bernays University, Zagreb', note: 'Certificate programmes: Frontend Development & Graphic Design; PHP & MySQL Backend Development.' },
];

export default function About() {
  return (
    <Container className="about-page pt-10 pb-20 sm:pt-16 lg:pb-28">
      <JsonLd data={ABOUT_LD} />
      {/* One grid: the statement, the portrait running down beside it and into the text, the text set in from the edge. */}
      <div className="about-intro grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
        <h1 className="text-display leading-[1.04] font-semibold tracking-tighter lg:col-span-8 lg:pt-10">
          Frontend engineer from Hvar, working with teams anywhere.
        </h1>
        <figure className="about-figure max-w-64 lg:col-span-4 lg:row-span-2 lg:max-w-none">
          <Image
            src="/images/headshot.webp"
            alt={`Portrait of ${PROFILE.name}`}
            width={800}
            height={800}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 13rem, 100vw"
            className="portrait aspect-[4/5] w-full rounded-md object-cover"
          />
          <figcaption className="mt-2.5 text-sm text-text-muted">{PROFILE.name}, Hvar</figcaption>
        </figure>
        <div className="about-bio max-w-reading space-y-5 text-text-body lg:col-span-6 lg:col-start-3">
          <p className="text-lead text-text-secondary">
            I&rsquo;ve been building for the web since {PROFILE.since} and shipping professionally for {PROFILE.yearsProfessional}{' '}
            years, mostly in React, Next.js and TypeScript. For the last three and a half of those I was at Agilno, a product agency, embedded in six North American client
            teams across insurance, healthcare under HIPAA (US health-privacy law), telehealth, IoT, research data and a services marketplace.
          </p>
          <p>
            The pattern repeats: join a team, own the frontend end to end, leave behind a foundation other people can build on. On
            BioCirV that meant the component system, data layer and pull request reviews for two other developers. On OnCallable it meant
            editors shipping pages without a deploy; on Suello it meant a Bluetooth device layer that recovers from dropped connections. Each of those teams had a dedicated designer. I
            built from their designs and gave the developer&rsquo;s view on what was feasible.
          </p>
          <p>
            I use AI coding tools daily for the mechanical parts of the job. Architecture, security decisions and every merged line
            are mine.
          </p>
          {/* &#8288; (word joiner) keeps US-East from breaking at its hyphen. */}
          <p>
            Based on Hvar, Croatia (CET). EU citizen. English fluent, Croatian native. Open to remote roles across the EU or with US-&#8288;East overlap, and hybrid in Split
            or Zagreb. Available now.
          </p>
        </div>
      </div>

      <section aria-labelledby="timeline-title" className="mt-20 grid grid-cols-1 gap-x-12 gap-y-8 lg:mt-28 lg:grid-cols-12">
        <h2 id="timeline-title" className="rise text-title leading-[1.08] font-semibold lg:col-span-4">
          Timeline
        </h2>
        <ol className="about-timeline lg:col-span-8">
          {TIMELINE.map((t) => (
            <li key={t.when} className="rise grid gap-x-8 gap-y-1 border-t border-border-default py-4 first:border-t-0 first:pt-0 grid-cols-1 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <span className="about-when text-sm leading-6 text-text-muted tabular-nums">{t.when}</span>
              <span>
                <span className="font-medium text-text-primary">{t.what}</span>
                <span className="mt-0.5 block text-text-body max-lg:text-pretty">{t.note}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Facts className="rise mt-20 lg:mt-28" />
    </Container>
  );
}
