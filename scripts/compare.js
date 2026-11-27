/*
 * Dev-only fidelity check. Paste into the browser console on the dev server (same origin),
 * or run via a devtools tool. Loads a design-source page and the matching route in two
 * same-size iframes, walks both DOM trees in parallel and reports computed-style / layout
 * differences.
 *
 *   await fidelity('/design-source/Main.dc.html', '/desktop', '.grain', '.page-desktop')
 */
window.fidelity = async function fidelity(refUrl, appUrl, refRoot, appRoot, opts = {}) {
  const W = opts.width || 1440, H = opts.height || 900, wait = opts.wait ?? 1500;
  const PROPS = ['display', 'position', 'box-sizing', 'width', 'height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'font-family', 'font-size', 'font-weight', 'font-style',
    'letter-spacing', 'line-height', 'text-transform', 'text-align', 'white-space', 'color', 'background-color', 'background-image',
    'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius', 'box-shadow', 'gap', 'flex', 'flex-direction',
    'flex-wrap', 'align-items', 'justify-content', 'grid-template-columns', 'aspect-ratio', 'object-fit', 'overflow', 'z-index',
    'backdrop-filter', 'mix-blend-mode', 'cursor', 'text-decoration-line', 'list-style-type',
    'animation-name', 'animation-duration', 'animation-delay', 'animation-timing-function', 'transition-property', 'transition-duration'];
  const load = (src) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.cssText = `position:fixed;left:-${W + 50}px;top:0;width:${W}px;height:${H}px;border:0`;
    f.onload = () => setTimeout(() => res(f), wait);
    f.src = src;
    document.body.appendChild(f);
  });
  const [a, b] = await Promise.all([load(refUrl), load(appUrl)]);
  if (opts.before) { await opts.before(a.contentWindow, b.contentWindow); }
  const ra = a.contentDocument.querySelector(refRoot), rb = b.contentDocument.querySelector(appRoot);
  const out = [];
  const box = (el) => { let x = 0, y = 0, e = el; while (e && e.offsetParent !== undefined && e.nodeType === 1) { x += e.offsetLeft || 0; y += e.offsetTop || 0; e = e.offsetParent; if (!e) break; } return [x, y, el.offsetWidth, el.offsetHeight]; };
  const path = (el, root) => { const p = []; while (el && el !== root) { p.unshift(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')); el = el.parentElement; } return p.slice(-4).join('>'); };
  const walk = (x, y) => {
    if (out.length > (opts.max || 40)) return;
    if (x.tagName !== y.tagName) { out.push({ at: path(x, ra), tag: [x.tagName, y.tagName] }); return; }
    const cx = a.contentWindow.getComputedStyle(x), cy = b.contentWindow.getComputedStyle(y);
    const diff = {};
    for (const p of PROPS) { const v1 = cx.getPropertyValue(p), v2 = cy.getPropertyValue(p); if (v1 !== v2) diff[p] = [v1, v2]; }
    if (x.tagName !== 'svg' && !x.closest('svg')) {
      const b1 = box(x), b2 = box(y);
      if (b1.some((v, i) => Math.abs(v - b2[i]) > 0.5)) diff.box = [b1.join(','), b2.join(',')];
    }
    // The reference runtime wraps each {{value}} in <span class="sc-interp">; treat it as plain text.
    // The port mirrors those wrappers with attribute-less <span>s where they affect flex layout.
    // Only unwrap the port's plain spans where the reference has a wrapper at that level.
    const refWraps = [...x.children].some((e) => e.classList.contains('sc-interp'));
    const isWrap = (n) => n.nodeType === 1 && (n.classList.contains('sc-interp') || (refWraps && n.tagName === 'SPAN' && !n.attributes.length && n.ownerDocument === y.ownerDocument));
    const own = (el) => [...el.childNodes].map((n) => n.nodeType === 3 ? n.nodeValue : (isWrap(n) ? n.textContent : '')).join('');
    const t1 = own(x).replace(/\s+/g, ' ').trim();
    const t2 = own(y).replace(/\s+/g, ' ').trim();
    if (t1 !== t2) diff.text = [t1, t2];
    for (const at of ['href', 'src', 'alt', 'aria-label', 'role', 'd', 'fill', 'stroke', 'viewBox']) {
      const v1 = x.getAttribute(at), v2 = y.getAttribute(at);
      const same = v1 === v2 || (at === 'href' && v1 && /\.dc\.html$/.test(v1)) || (at === 'src' && v1 && v2 && v1.startsWith('./assets/'));
      if (!same) diff['@' + at] = [v1, v2];
    }
    if (Object.keys(diff).length) out.push({ at: path(x, ra), diff });
    const kx = [...x.children].filter((e) => !isWrap(e)), ky = [...y.children].filter((e) => !isWrap(e));
    if (kx.length !== ky.length) { out.push({ at: path(x, ra), children: [kx.map((e) => e.tagName).join(' '), ky.map((e) => e.tagName).join(' ')] }); return; }
    kx.forEach((c, i) => walk(c, ky[i]));
  };
  if (!ra || !rb) return { error: 'root not found', ra: !!ra, rb: !!rb };
  walk(ra, rb);
  const count = ra.querySelectorAll('*').length;
  a.remove(); b.remove();
  return { elements: count, mismatches: out.length, out };
};
