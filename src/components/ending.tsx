import { ContactForm } from './contact-form';
import { Container } from './container';
import { ContourField } from './contour-field';
import { CopyButton } from './copy-button';
import { ArrowUpRight, Download } from './icons';
import { LocalTime } from './local-time';
import { PROFILE } from '@/content/profile';

/**
 * The end of every page, contact and footer in one: the closing sentence ends in the address,
 * the ways to reach me sit under it, and one thin bar carries the rest. The hero's contour chart
 * returns behind it.
 */
export function Ending() {
  return (
    <footer className="ending border-t border-border-subtle">
      <ContourField className="ending-field" text=".end-say, .end-details, .end-where, .end-bar, .cf" />
      <Container className="pt-20 pb-6 sm:pt-28">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <section id="contact" aria-labelledby="contact-title" className="lg:col-span-6">
            <h2 id="contact-title" className="end-say">
              <span className="end-lead">
                <span className="text-text-primary">Hiring a frontend engineer?</span> Email is the fastest way to reach me, and I usually
                reply the same day.
              </span>
              <a href={`mailto:${PROFILE.email}`} className="end-mail">
                {PROFILE.email}
              </a>
            </h2>
            <div className="end-details mt-8 flex w-fit flex-wrap items-center gap-x-6 gap-y-3 text-sm sm:mt-10">
              <CopyButton value={PROFILE.email} label="Copy email" />
              <a href={PROFILE.cv.frontend} target="_blank" rel="noopener" className="link inline-flex items-center gap-1.5 text-text-secondary">
                <span className="max-sm:hidden">Frontend CV, PDF</span>
                <span className="sm:hidden">
                  Frontend CV<span className="sr-only">, PDF</span>
                </span>
                <Download />
              </a>
              <a href={PROFILE.cv.fullstack} target="_blank" rel="noopener" className="link inline-flex items-center gap-1.5 text-text-secondary">
                <span className="max-sm:hidden">Full-stack CV, PDF</span>
                <span className="sm:hidden">
                  Full-stack CV<span className="sr-only">, PDF</span>
                </span>
                <Download />
              </a>
            </div>
            <p className="end-where mt-6 max-w-[62ch] text-sm text-text-body max-lg:max-w-[56ch]">
              Employment or contract, remote across the EU or with US-&#8288;East overlap, hybrid or on site in Split or Zagreb. EU citizen, no visa needed.
            </p>
          </section>
          <ContactForm />
        </div>
        <div className="end-bar mt-16 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-border-default pt-5 text-sm text-text-muted sm:mt-24">
          <p>
            © {PROFILE.name}
            <span className="max-sm:hidden"> · </span>
            <br className="sm:hidden" />
            <span className="inline-block">
              Hvar, Croatia · <LocalTime />
            </span>
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <a href={PROFILE.github} target="_blank" rel="noopener" className="link inline-flex items-center gap-1.5 text-text-secondary">
                GitHub <ArrowUpRight />
              </a>
            </li>
            <li>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener" className="link inline-flex items-center gap-1.5 text-text-secondary">
                LinkedIn <ArrowUpRight />
              </a>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
