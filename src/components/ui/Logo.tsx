import Image from 'next/image';
import s from './Logo.module.css';

interface LogoProps {
  className?: string;
  height?: number;
}

/** The trimmed wordmark's width to height. */
const RATIO = 2028 / 268;

/**
 * Gieom.cloud wordmark (public/brand). Two copies of the same artwork: navy letters for light backgrounds and white
 * letters for dark ones (dark theme, the footer). CSS shows the right one from the first paint, so it never flashes.
 */
export function Logo({ className, height = 20 }: LogoProps) {
  const width = Math.round(height * RATIO);
  return (
    <span className={[s.logo, className].filter(Boolean).join(' ')} style={{ width, height }}>
      <Image className={s.onLight} src="/brand/gieom-cloud-logo.png" alt="Gieom.cloud" width={width} height={height} loading="eager" />
      <Image className={s.onDark} src="/brand/gieom-cloud-logo-light.png" alt="Gieom.cloud" width={width} height={height} loading="eager" />
    </span>
  );
}
