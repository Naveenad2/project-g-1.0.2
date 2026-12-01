import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

type Variant = 'primary' | 'secondary' | 'dark';

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  size?: 'md' | 'sm';
  arrow?: boolean;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

/** Mail, phone and other sites go through a plain link; pages on this site through the router. */
const isExternal = (href: string) => /^(mailto:|tel:|https?:)/.test(href);

export function ButtonLink({ href, variant = 'primary', size = 'md', arrow, block, className, children }: ButtonLinkProps) {
  const cls = ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', className].filter(Boolean).join(' ');
  const inner = (
    <>
      {children}
      {arrow && <Icon name="arrowRight" size={16} strokeWidth={2} />}
    </>
  );
  if (isExternal(href)) {
    return (
      <a href={href} className={cls} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** Inline text link with a trailing arrow ("Learn more →" style). */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={['link-arrow', className].filter(Boolean).join(' ')}>
      {children}
      <Icon name="arrowRight" size={15} strokeWidth={2} />
    </Link>
  );
}
