import { useEffect, useRef } from 'react';
import type { SeasonFx as Fx } from '../lib/season';

type Props = { fx: Fx };

type P = { x: number; y: number; vx: number; vy: number; size: number; a: number; rot: number; spin: number; phase: number; sway: number; color: string };

const LEAF_COLORS = ['#C4561F', '#D9892B', '#8E3B1E', '#E3B04B', '#A8481C'];
const PETAL_COLORS = ['#F4B6CB', '#EE9DBA', '#F8D3DF', '#E687A8', '#FBE4EC'];

/**
 * Falling snow, rain, leaves or blossom petals, or drifting fireflies, over the wallpaper, drawn on one canvas behind all content.
 * Sits at z-index -1 inside the page (which isolates its stacking), so windows and icons stay on top
 * and it never takes clicks. Off for prefers-reduced-motion, and paused while the tab is hidden.
 */
export default function SeasonFx({ fx }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !fx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, raf = 0, last = 0;
    let parts: P[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    // One particle, placed anywhere on screen (initial fill) or just above it (respawn).
    const make = (anywhere: boolean): P => {
      const y = anywhere ? rand(0, h) : rand(-60, -10);
      if (fx === 'rain') {
        const len = rand(10, 22);
        return { x: rand(-w * 0.1, w), y, vx: 1.6, vy: rand(13, 19), size: len, a: rand(0.18, 0.42), rot: 0, spin: 0, phase: 0, sway: 0, color: '' };
      }
      if (fx === 'snow') {
        const r = rand(0.8, 2.8);
        return { x: rand(0, w), y, vx: 0, vy: 0.35 + r * 0.28, size: r, a: rand(0.45, 0.9), rot: 0, spin: 0, phase: rand(0, Math.PI * 2), sway: rand(0.3, 0.9), color: '' };
      }
      if (fx === 'fireflies') {
        // Fireflies hover anywhere (low on the screen more often) and drift slowly; they never fall off the top.
        return { x: rand(0, w), y: anywhere ? h * (0.25 + Math.random() * 0.75) : h + 10, vx: rand(-0.25, 0.25), vy: rand(-0.35, -0.08), size: rand(1.4, 2.6), a: 0, rot: 0, spin: rand(0.015, 0.035), phase: rand(0, Math.PI * 2), sway: rand(0.3, 0.8), color: '' };
      }
      if (fx === 'petals') {
        return { x: rand(-w * 0.1, w), y, vx: rand(0.3, 0.8), vy: rand(0.45, 0.9), size: rand(5, 9), a: rand(0.75, 0.95), rot: rand(0, Math.PI * 2), spin: rand(-0.04, 0.04), phase: rand(0, Math.PI * 2), sway: rand(0.8, 1.6), color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)] };
      }
      return { x: rand(0, w), y, vx: rand(-0.2, 0.4), vy: rand(0.6, 1.2), size: rand(12, 20), a: rand(0.7, 0.95), rot: rand(0, Math.PI * 2), spin: rand(-0.03, 0.03), phase: rand(0, Math.PI * 2), sway: rand(0.6, 1.4), color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)] };
    };

    // Density scales with the screen, capped so large monitors stay cheap.
    const count = () => {
      const area = (w * h) / (1440 * 900);
      if (fx === 'rain') return Math.round(Math.min(220, 150 * area) + 30);
      if (fx === 'snow') return Math.round(Math.min(160, 110 * area) + 20);
      if (fx === 'petals') return Math.round(Math.min(40, 26 * area) + 8);
      if (fx === 'fireflies') return Math.round(Math.min(40, 26 * area) + 10);
      return Math.round(Math.min(26, 16 * area) + 6);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      if (parts.length < n) parts = parts.concat(Array.from({ length: n - parts.length }, () => make(true)));
      else parts.length = n;
    };

    const leaf = (p: P) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.phase * 1.3) * 0.8 + 0.2, 1); // flutter: the leaf turns edge-on and back
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.75, -s * 0.55, s * 0.7, s * 0.45, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.45, -s * 0.75, -s * 0.55, 0, -s);
      ctx.fill();
      ctx.globalAlpha = p.a * 0.45;
      ctx.strokeStyle = 'rgba(40,14,6,0.9)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, s * 1.25); ctx.stroke();
      ctx.restore();
    };

    // A blossom petal: a rounded teardrop with a small notch at the wide end, plus a soft blush.
    const petal = (p: P) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.phase * 1.6) * 0.75 + 0.25, 1);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(s * 0.95, s * 0.35, s * 0.8, -s * 0.85, s * 0.22, -s * 0.9);
      ctx.lineTo(0, -s * 0.62);
      ctx.lineTo(-s * 0.22, -s * 0.9);
      ctx.bezierCurveTo(-s * 0.8, -s * 0.85, -s * 0.95, s * 0.35, 0, s);
      ctx.fill();
      ctx.globalAlpha = p.a * 0.35;
      ctx.fillStyle = '#C9577F';
      ctx.beginPath(); ctx.ellipse(0, s * 0.55, s * 0.22, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    // One pre-rendered glow, stamped for every firefly (cheaper than a shadow blur per dot).
    const glow = document.createElement('canvas');
    glow.width = glow.height = 64;
    const g = glow.getContext('2d');
    if (g) {
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,236,150,1)');
      grad.addColorStop(0.18, 'rgba(255,214,110,0.85)');
      grad.addColorStop(0.45, 'rgba(255,180,70,0.22)');
      grad.addColorStop(1, 'rgba(255,170,60,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    }

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 16.67, 3) : 1; // in 60fps frames; clamp after a stall
      last = t;
      ctx.clearRect(0, 0, w, h);
      if (fx === 'rain') {
        ctx.lineCap = 'round';
        ctx.lineWidth = 1;
      }
      for (const p of parts) {
        if (fx === 'rain') {
          p.x += p.vx * dt; p.y += p.vy * dt;
          ctx.strokeStyle = `rgba(190,214,236,${p.a})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * p.size / p.vy, p.y - p.size); ctx.stroke();
        } else if (fx === 'snow') {
          p.phase += 0.012 * dt;
          p.x += Math.sin(p.phase) * p.sway * 0.5 * dt; p.y += p.vy * dt;
          ctx.globalAlpha = p.a;
          ctx.fillStyle = '#F2F6FF';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        } else if (fx === 'fireflies') {
          p.phase += p.spin * dt;
          p.x += (p.vx + Math.sin(p.phase * 0.7) * p.sway * 0.4) * dt;
          p.y += (p.vy + Math.cos(p.phase * 0.5) * 0.15) * dt;
          const pulse = 0.5 + 0.5 * Math.sin(p.phase * 2.2);
          p.a = Math.min(1, p.a + 0.01 * dt); // fade in after spawning
          const r = p.size * (6 + pulse * 4);
          ctx.globalAlpha = p.a * (0.35 + pulse * 0.65);
          ctx.drawImage(glow, p.x - r, p.y - r, r * 2, r * 2);
          if (p.y < -30 || p.x < -40 || p.x > w + 40) Object.assign(p, make(false));
          continue;
        } else {
          p.phase += 0.02 * dt;
          p.rot += p.spin * dt;
          p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt; p.y += p.vy * dt;
          if (fx === 'petals') petal(p); else leaf(p);
        }
        if (p.y - p.size > h || p.x < -80 || p.x > w + 80) Object.assign(p, make(false));
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener('visibilitychange', onVis);
    start();
    return () => { stop(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); ctx.clearRect(0, 0, w, h); };
  }, [fx]);

  if (!fx) return null;
  return <canvas ref={ref} aria-hidden="true" className="season-fx" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: -1, pointerEvents: 'none' }} />;
}
