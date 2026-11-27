/*
 * Dev-only mobile audit. On the dev server, in the console:
 *   await import('/scripts/mobile-audit.js'); await mobileAudit('/desktop', { width: 390, height: 844 })
 * Reports horizontal page scroll, elements cut off at the screen edge, small tap targets and tiny text.
 */
window.mobileAudit = async function mobileAudit(url, { width = 390, height = 844, wait = 1500, before } = {}) {
  const f = document.createElement('iframe');
  f.style.cssText = `position:fixed;left:-${width + 50}px;top:0;width:${width}px;height:${height}px;border:0`;
  f.src = url;
  document.body.appendChild(f);
  await new Promise((r) => { f.onload = () => setTimeout(r, wait); });
  const w = f.contentWindow, d = f.contentDocument;
  if (before) await before(w, d);
  const visible = (el) => { const cs = w.getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0 && !el.closest('[aria-hidden="true"]'); };
  // Is the element clipped by a scrolling/hidden-overflow ancestor (so overflow there is intended)?
  const clipped = (el) => { for (let p = el.parentElement; p && p !== d.body; p = p.parentElement) { const o = w.getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'auto' || o === 'scroll' || o === 'clip') return true; } return false; };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const all = [...d.body.querySelectorAll('*')].filter(visible);
  const overflowX = d.documentElement.scrollWidth - w.innerWidth;
  const cutOff = all.filter((el) => { const r = el.getBoundingClientRect(); return (r.right > w.innerWidth + 1 || r.left < -1) && !clipped(el); })
    .map((el) => `${el.tagName.toLowerCase()} "${name(el)}" ${Math.round(el.getBoundingClientRect().left)}→${Math.round(el.getBoundingClientRect().right)}`).slice(0, 8);
  const small = all.filter((el) => el.matches('a, button, input, [role="option"]'))
    .filter((el) => { const r = el.getBoundingClientRect(); return Math.min(r.width, r.height) < 32; })
    .map((el) => { const r = el.getBoundingClientRect(); return `${el.tagName.toLowerCase()} "${name(el)}" ${Math.round(r.width)}x${Math.round(r.height)}`; });
  const tinyText = [...new Set(all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) && parseFloat(w.getComputedStyle(el).fontSize) < 12)
    .map((el) => `${w.getComputedStyle(el).fontSize} "${name(el)}"`))].slice(0, 10);
  const res = { url, size: `${width}x${height}`, pageScrollX: overflowX, pageHeight: d.documentElement.scrollHeight, cutOff, smallTapTargets: small.length, smallExamples: small.slice(0, 8), tinyText };
  f.remove();
  return res;
};
