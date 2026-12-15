'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ComponentProps } from 'react';

/**
 * A `Link` that, when it points at the landing from another page, prefetches only once the visitor
 * shows intent: the pointer enters, a touch starts or it takes focus. Prefetched in the window, the
 * landing's own stylesheet came along as a preload the page never used (a console warning). Any
 * other link is a plain `Link`.
 */
export function HomeLink(props: ComponentProps<typeof Link>) {
  const path = usePathname();
  const [intent, setIntent] = useState(false);
  const toHome = typeof props.href === 'string' && /^\/(#|$)/.test(props.href) && path !== '/';
  if (!toHome) return <Link {...props} />;
  const show = () => setIntent(true);
  return <Link {...props} prefetch={intent ? null : false} onPointerEnter={show} onTouchStart={show} onFocus={show} />;
}
