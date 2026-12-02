import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import NumberFlow from '@number-flow/react';
import Morph from './Morph';

const FMT = (() => {
  try {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' });
  } catch { return null; }
})();

/** IST hours:minutes and seconds, e.g. ['01:34', '07']. */
function partsOf(now: number): [string, string] {
  if (!FMT) return ['--:--', '--'];
  const p = Object.fromEntries(FMT.formatToParts(new Date(now)).map((x) => [x.type, x.value]));
  return [`${p.hour}:${p.minute}`, p.second];
}

/**
 * The clock widget's time with seconds. It keeps its own once-a-second tick, lined up with the start of each
 * second so the digits change on the beat, and only this component re-renders (not the whole desktop).
 * Hours:minutes morph with torph. The seconds roll with NumberFlow: always upward (trend 1), with the tens digit
 * capped at 5 so 59 → 00 keeps rolling forward like a real clock. They use fixed-width digits so the widget doesn't
 * shift every second, and are dimmed with opacity (a span with a `color` inside Space Grotesk text picks up the
 * serif-italic accent style). NumberFlow skips the animation when reduced motion is turned on.
 */
export default function ClockTime({ style }: { style?: CSSProperties }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let t: number;
    const tick = () => {
      setNow(Date.now());
      t = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    t = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    return () => clearTimeout(t);
  }, []);
  const [hm, ss] = partsOf(now);
  return (
    <span role="timer" aria-label={`${hm} IST`} style={{ ...style, display: 'inline-flex', alignItems: 'baseline' }}>
      <Morph>{hm}</Morph>
      <NumberFlow
        value={Number(ss) || 0}
        prefix=":"
        format={{ minimumIntegerDigits: 2, useGrouping: false }}
        trend={1}
        digits={{ 1: { max: 5 } }}
        aria-hidden="true"
        style={{ fontSize: '0.42em', marginLeft: '0.14em', opacity: 0.62, letterSpacing: '0', fontVariantNumeric: 'tabular-nums' }}
      />
    </span>
  );
}
