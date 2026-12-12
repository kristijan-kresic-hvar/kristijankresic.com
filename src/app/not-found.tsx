import type { Metadata } from 'next';
import { Container } from '@/components/container';
import { HomeLink } from '@/components/home-link';
import { ArrowLeft } from '@/components/icons';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'That page is not here. The address may have changed, or it never existed.',
};

export default function NotFound() {
  return (
    <Container className="py-24 lg:py-36">
      <h1 className="text-display leading-[1.04] font-semibold tracking-tighter">That page isn&rsquo;t here.</h1>
      <p className="mt-5 text-lead text-text-body">The address may have changed, or it never existed.</p>
      <HomeLink href="/" className="page-back link mt-8 inline-flex items-center gap-2 text-text-primary">
        <ArrowLeft /> Back to the start
      </HomeLink>
    </Container>
  );
}
