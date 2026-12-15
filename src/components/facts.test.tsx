import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Facts } from './facts';
import { PROFILE } from '@/content/profile';

describe('Facts', () => {
  it('puts every recruiter essential one click away', () => {
    render(<Facts />);
    expect(screen.getByText('Available now')).toBeInTheDocument();
    expect(screen.getByText('Hvar, Croatia')).toBeInTheDocument();
    // The visible label sits whole inside the name, so voice control can say it (WCAG 2.5.3).
    expect(screen.getByRole('link', { name: 'CV: Frontend, PDF' })).toHaveAttribute('href', PROFILE.cv.frontend);
    expect(screen.getByRole('link', { name: 'CV: Full-stack, PDF' })).toHaveAttribute('href', PROFILE.cv.fullstack);
    expect(screen.getByRole('link', { name: PROFILE.email })).toHaveAttribute('href', `mailto:${PROFILE.email}`);
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', PROFILE.github);
    expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', PROFILE.linkedin);
  });

  it('labels each value with a term', () => {
    render(<Facts rows />);
    expect(screen.getAllByRole('term').map((t) => t.textContent)).toEqual(['Status', 'Stack', 'Based', 'CV', 'Contact']);
  });
});
