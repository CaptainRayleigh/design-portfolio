import { useEffect, useState } from 'react';

const TZ = { timeZone: 'Asia/Kolkata' } as const;

/** IST clock values, formatted exactly as the design's renderVals(). */
export function formatIST(now: number) {
  const d = new Date(now);
  try {
    return {
      time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, ...TZ }),
      date: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', ...TZ }),
      shortDate: d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', ...TZ }),
    };
  } catch {
    return { time: '--:--', date: '', shortDate: '' };
  }
}

/** Re-renders every 20s, matching the design's clock interval. */
export function useNow(intervalMs = 20000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return [now, setNow] as const;
}

/** Sets document.title from the source page's <title>. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
