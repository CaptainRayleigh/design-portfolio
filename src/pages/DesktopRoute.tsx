import Desktop from './Desktop';
import Mobile from './Mobile';
import { useMediaQuery } from '../lib/useMediaQuery';

/** Phones get the phone home screen (design-source/mobile); everything wider gets the desktop. */
export default function DesktopRoute() {
  const isPhone = useMediaQuery('(max-width: 679px)');
  return isPhone ? <Mobile /> : <Desktop />;
}
