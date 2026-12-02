import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

/** Name, colours and icons for when the site is saved to a phone's home screen or opened as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gieom.cloud',
    short_name: 'Gieom.cloud',
    description: 'Policy and procedure management for regulated industries.',
    start_url: '/',
    display: 'browser',
    background_color: '#ffffff',
    theme_color: '#fdfdfd',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
