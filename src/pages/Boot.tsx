import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatIST, useNow, useTitle } from '../lib/ist';
import { loadDesktop, loadMobile, PHONE_QUERY, prefetchWhenIdle } from '../routes';
import './Boot.css';

/** data-props default: bootSeconds = 3 */
const BOOT_SECONDS = 3;
/** Releasing the knob past this share of the track unlocks; reaching the end unlocks immediately. */
const RELEASE_UNLOCK = 0.7;
const END_UNLOCK = 0.97;
const LINES = ['Starting up', 'Opening project folders', 'Arranging the desktop', 'Almost ready'];

type Phase = 'boot' | 'lock';

/** Port of the Boot.dc.html Component: boot loader → lock screen with slide-to-unlock. */
export default function Boot() {
  useTitle('Aditya Aurodipta — Starting up');
  const [phase, setPhase] = useState<Phase>('boot');
  const [step, setStep] = useState(0);
  const [now] = useNow();
  const [x, setXState] = useState(0);
  const [dragging, setDraggingState] = useState(false);
  const [unlocked, setUnlockedState] = useState(false);

  // Mirrors of state for pointer handlers (the source reads this.state synchronously).
  const xRef = useRef(0);
  const draggingRef = useRef(false);
  const unlockedRef = useRef(false);
  const setX = (v: number) => { xRef.current = v; setXState(v); };
  const setDragging = (v: boolean) => { draggingRef.current = v; setDraggingState(v); };
  const setUnlocked = (v: boolean) => { unlockedRef.current = v; setUnlockedState(v); };

  const track = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ startX: 0, scale: 1 });
  const timers = useRef<{ boot?: number; msg?: number; go?: number }>({});

  const stop = useCallback(() => {
    clearTimeout(timers.current.boot);
    clearInterval(timers.current.msg);
    clearTimeout(timers.current.go);
  }, []);

  const start = useCallback(() => {
    stop();
    setPhase('boot');
    setStep(0);
    xRef.current = 0; setXState(0);
    draggingRef.current = false; setDraggingState(false);
    unlockedRef.current = false; setUnlockedState(false);
    timers.current.msg = window.setInterval(() => setStep((s) => s + 1), 1100);
    timers.current.boot = window.setTimeout(() => {
      clearInterval(timers.current.msg);
      setPhase('lock');
    }, BOOT_SECONDS * 1000);
  }, [stop]);

  // Fetch the home screen's code while the boot and lock screens play, so unlocking opens it instantly.
  useEffect(() => { prefetchWhenIdle(window.matchMedia(PHONE_QUERY).matches ? loadMobile : loadDesktop); }, []);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const maxX = () => {
    const w = track.current ? track.current.offsetWidth : 340;
    return Math.max(0, w - 52 - 12);
  };

  const navigate = useNavigate();
  // One stable window listener that always calls the latest `up`.
  const upRef = useRef<() => void>(() => {});
  const onWindowRelease = useRef(() => upRef.current()).current;
  const unlock = () => {
    if (unlockedRef.current) return;
    endDrag();
    setX(maxX());
    setDragging(false);
    setUnlocked(true);
    clearTimeout(timers.current.go);
    // Let the knob settle and "Opening portfolio…" show, then open the desktop.
    timers.current.go = window.setTimeout(() => navigate('/desktop'), 385);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (unlockedRef.current) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    const el = track.current;
    const r = el ? el.getBoundingClientRect() : null;
    drag.current.scale = r && el && el.offsetWidth ? r.width / el.offsetWidth : 1;
    drag.current.startX = e.clientX - xRef.current * drag.current.scale;
    setDragging(true);
    // Safety net: if the browser never delivers the release to the knob (e.g. capture is lost),
    // a release anywhere on the page still finishes the slide.
    window.addEventListener('pointerup', onWindowRelease);
    window.addEventListener('pointercancel', onWindowRelease);
    window.addEventListener('blur', onWindowRelease);
  };
  const moveTo = (clientX: number) => {
    if (!draggingRef.current) return;
    const max = maxX();
    const nx = Math.max(0, Math.min(max, (clientX - drag.current.startX) / (drag.current.scale || 1)));
    setX(nx);
    // Reaching the end opens the portfolio without waiting for the release.
    if (max && nx >= max * END_UNLOCK) unlock();
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => moveTo(e.clientX);
  function endDrag() {
    window.removeEventListener('pointerup', onWindowRelease);
    window.removeEventListener('pointercancel', onWindowRelease);
    window.removeEventListener('blur', onWindowRelease);
  }
  function up() {
    if (!draggingRef.current) return;
    endDrag();
    if (xRef.current >= maxX() * RELEASE_UNLOCK) unlock();
    else { setDragging(false); setX(0); }
  }
  upRef.current = up;
  useEffect(() => () => {
    window.removeEventListener('pointerup', onWindowRelease);
    window.removeEventListener('pointercancel', onWindowRelease);
    window.removeEventListener('blur', onWindowRelease);
  }, [onWindowRelease]);
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); unlock(); }
  };

  // renderVals()
  const max = maxX();
  const prog = max ? x / max : 0;
  const line = LINES[Math.min(step, LINES.length - 1)];
  const { time, date } = formatIST(now);
  const isBoot = phase === 'boot';
  const isLock = phase === 'lock';
  const restart = () => start();
  const setTrack = (el: HTMLDivElement | null) => { track.current = el; };
  const knobX = (6 + x) + 'px';
  const fillW = (64 + x) + 'px';
  const labelOp = String(Math.max(0, 1 - prog * 1.6));
  const trans = dragging ? 'none' : 'left 385ms cubic-bezier(.34,1.56,.64,1), width 385ms cubic-bezier(.34,1.56,.64,1)';
  const label = 'Slide to unlock portfolio';
  const notUnlocked = !unlocked;
  const linkText = unlocked ? 'Opening portfolio…' : 'Or click here to enter';
  const linkOp = unlocked ? '1' : '0.75';

  return (
    <div className="page-boot" style={{ position: "relative", minHeight: "100vh", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#FFFFFF", background: "#07080C", overflow: "hidden" }}>
      {isBoot && (
        <>
          {/* Background: the lock screen's dot grid drifting, lit by a wandering light (Boot.css). */}
          <div aria-hidden="true" className="boot-bg">
            <div className="boot-glow" />
            <div className="boot-grid" />
            <div className="boot-grid boot-lit" />
          </div>
          <div role="status" aria-label="Starting up" style={{ position: "relative", zIndex: "1", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "0 24px", boxSizing: "border-box" }}>
            <div style={{ flex: "1 1 auto" }} />
            <div className="logo" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "22px" }}>
              <div aria-hidden="true" style={{ width: "112px", height: "112px", borderRadius: "30px", background: "#FFFFFF", color: "#07080C", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em" }}>AA</div>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "20px", fontWeight: "500", letterSpacing: "0.02em", color: "#D7D9E6" }}>Aditya Aurodipta</span>
            </div>
            <div style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "22px", paddingTop: "48px" }}>
              {/* msgs: [{ text: line, key: step }] — keyed by step so the fade replays per message */}
              <span key={step} className="msg" style={{ fontSize: "15px", color: "#B9BBCC", minHeight: "22px" }}>{line}</span>
            </div>
            <div style={{ width: "100%", maxWidth: "1280px", display: "flex", justifyContent: "flex-end", padding: "0 0 28px" }}>
              <Link to="/desktop" className="fade" style={{ "--d": "630ms", padding: "12px 14px", fontSize: "13px", fontWeight: "500", color: "#B9BBCC", textDecoration: "none" }}>Skip intro →</Link>
            </div>
          </div>
        </>
      )}
      {isLock && (
        <>
          <div className="fade figcanvas" style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "0 24px", boxSizing: "border-box" }}>
            <div className="desk" aria-hidden="true">
              <div className="prop laptop-w" style={{ "--d": "630ms", "--b": "9s", "--y": "-4px", top: "-150px", right: "-190px", rotate: "-16deg" }}>
                <div className="laptop">
                  <div className="keys" />
                  <div className="pad" />
                </div>
              </div>
              <div className="prop sticky" style={{ "--d": "770ms", "--b": "7s", left: "7%", top: "12%", width: "196px", height: "196px", rotate: "-6deg", background: "#FFD95C", fontSize: "30px" }}>
                Make the clock the hero ✦
                <small>— note to self</small>
              </div>
              <div className="prop sticky opt" style={{ "--d": "945ms", "--b": "8s", "--y": "-8px", right: "9%", top: "41%", width: "178px", height: "178px", rotate: "5deg", background: "#FFB3C7", fontSize: "27px" }}>Auto layout everything. Ship Friday.</div>
              <div className="prop sticky opt" style={{ "--d": "1085ms", "--b": "6.5s", left: "14%", top: "48%", width: "150px", height: "150px", rotate: "4deg", background: "#A8EBC4", fontSize: "26px" }}>8px grid. Always.</div>
              <div className="prop" style={{ "--d": "1190ms", "--b": "8.5s", "--y": "-5px", left: "3%", bottom: "29%", width: "250px", rotate: "22deg" }}>
                <div className="pencil">
                  <span className="tip" />
                  <span className="body" />
                  <span className="band" />
                  <span className="cap" />
                </div>
              </div>
              <div className="prop" style={{ "--d": "1260ms", "--b": "8s", "--y": "-5px", left: "4%", bottom: "18%", width: "230px", rotate: "-12deg" }}>
                <div className="pen">
                  <span className="nib" />
                  <span className="grip" />
                  <span className="body" />
                </div>
              </div>
              <div className="prop opt" style={{ "--d": "1330ms", "--b": "9.5s", "--y": "-4px", left: "12%", bottom: "10%", width: "190px", rotate: "6deg", "--c": "#E8505B" }}>
                <div className="pencil">
                  <span className="tip" />
                  <span className="body" />
                  <span className="band" />
                  <span className="cap" />
                </div>
              </div>
              <div className="prop" style={{ "--d": "1400ms", "--b": "7.5s", left: "24%", bottom: "21%", rotate: "-14deg" }}>
                <div className="eraser">
                  <span />
                  <span />
                </div>
              </div>
              <div className="prop" style={{ "--d": "1470ms", "--b": "9s", "--y": "-5px", right: "5%", bottom: "10%", rotate: "-8deg" }}>
                <div className="ipad">
                  <div className="scr">
                    <span className="wf-nav">
                      <i />
                      <b />
                      <b />
                      <b />
                    </span>
                    <span className="wf-side">
                      <b />
                      <b />
                      <b />
                      <b />
                    </span>
                    <span className="wf-hero" />
                    <span className="wf-sel" />
                    <span className="wf-txt">
                      <b />
                      <b />
                      <b style={{ width: "60%" }} />
                    </span>
                    <span className="wf-btn" />
                    <span className="wf-cards">
                      <b />
                      <b />
                      <b />
                    </span>
                  </div>
                </div>
              </div>
              <div className="prop opt" style={{ "--d": "1575ms", "--b": "7s", "--y": "-7px", right: "24%", bottom: "17%", width: "210px", rotate: "64deg" }}>
                <div className="apencil">
                  <span className="tip" />
                  <span className="cone" />
                  <span className="body" />
                </div>
              </div>
            </div>
            <div className="down" style={{ "--d": "105ms", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", paddingTop: "12vh", textShadow: "0 2px 12px rgba(0,0,0,0.25)" }}>
              <span style={{ fontSize: "20px", fontWeight: "500" }}>{date}</span>
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(88px, 12vw, 150px)", fontWeight: "600", lineHeight: "1", letterSpacing: "-0.04em" }}>{time}</span>
                <span className="sel" aria-hidden="true">
                  <span className="sel-rect" />
                  <span className="sel-ui">
                    <span className="sel-name">Clock</span>
                    <span className="hd" style={{ left: "0", top: "0" }} />
                    <span className="hd" style={{ left: "100%", top: "0" }} />
                    <span className="hd" style={{ left: "0", top: "100%" }} />
                    <span className="hd" style={{ left: "100%", top: "100%" }} />
                    <span className="sel-size">Hug × Hug</span>
                  </span>
                  <span className="cur">
                    <svg width="22" height="24" viewBox="0 0 22 24">
                      <path d="M3 2.5v17.2l4.6-4.4 3.1 7 3.3-1.4-3-6.8h6.4L3 2.5z" fill="#0059FF" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                    <span className="cur-tag">Aditya</span>
                  </span>
                </span>
              </span>
            </div>
            <div className="up" style={{ "--d": "350ms", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", textAlign: "center" }}>
              <div aria-hidden="true" className="pulse" style={{ width: "104px", height: "104px", borderRadius: "50%", background: "#FFFFFF", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "38px", fontWeight: "700" }}>AA</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", letterSpacing: "-0.01em" }}>Aditya Aurodipta</span>
                <span style={{ fontSize: "15px", color: "#E4E6F5" }}>Product Designer · Odisha, India</span>
              </div>
              <div ref={setTrack} className="slide" style={{ position: "relative", width: "340px", maxWidth: "calc(100vw - 48px)", height: "64px", marginTop: "10px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.4)", backdropFilter: "blur(18px)", boxSizing: "border-box", overflow: "hidden", touchAction: "none", userSelect: "none" }}>
                <div aria-hidden="true" style={{ position: "absolute", left: "0", top: "0", bottom: "0", width: fillW, borderRadius: "999px", background: "rgba(255,255,255,0.22)", transition: trans }} />
                <span aria-hidden="true" className="shimmer" style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", paddingLeft: "52px", fontSize: "16px", fontWeight: "600", letterSpacing: "0.01em", opacity: labelOp, transition: "opacity 140ms ease" }}>{label}</span>
                <button type="button" className="knob" aria-label="Slide to unlock portfolio" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onKeyDown={key} style={{ position: "absolute", top: "5px", left: knobX, width: "52px", height: "52px", border: "0", borderRadius: "50%", background: "#FFFFFF", color: "#262B66", cursor: "grab", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(8,10,40,0.35)", transition: trans, touchAction: "none" }}>
                  {notUnlocked && (
                    <>
                      <svg className="arr" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </>
                  )}
                  {unlocked && (
                    <>
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
              <Link to="/desktop" style={{ fontSize: "13px", color: "#E4E6F5", padding: "10px", opacity: linkOp }}>{linkText}</Link>
            </div>
            <div className="fade" style={{ "--d": "630ms", width: "100%", maxWidth: "1280px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "0 0 24px", fontSize: "13px", color: "#E4E6F5" }}>
              <span>3+ years designing complex products</span>
              <button type="button" onClick={restart} className="press" style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px", padding: "0 14px", border: "0", borderRadius: "8px", background: "rgba(255,255,255,0.12)", color: "#FFFFFF", fontSize: "13px", fontWeight: "500", cursor: "pointer" }}>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 11a8 8 0 1 0-2.3 5.7" />
                  <path d="M20 4v7h-7" />
                </svg>
                Restart
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
