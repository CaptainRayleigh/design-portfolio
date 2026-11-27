import { lazy, Suspense } from 'react';
import { useMediaQuery } from '../lib/useMediaQuery';
import { loadDesktop, loadMobile, PHONE_QUERY } from '../routes';

const Desktop = lazy(loadDesktop);
const Mobile = lazy(loadMobile);

/** Phones get the phone home screen (design-source/mobile); everything wider gets the desktop. */
export default function DesktopRoute() {
  const isPhone = useMediaQuery(PHONE_QUERY);
  return (
    // Holds the page's own background colour while its chunk arrives (usually prefetched on the lock screen).
    <Suspense fallback={<div style={{ minHeight: '100vh', background: isPhone ? '#15161C' : '#23285E' }} />}>
      {isPhone ? <Mobile /> : <Desktop />}
    </Suspense>
  );
}
