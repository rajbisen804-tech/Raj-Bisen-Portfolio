import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useDriveStore } from "../../store/useDriveStore";

const EMBERS = [
  { x: 14, y: 74, s: 3, d: 2.1 },
  { x: 28, y: 62, s: 2, d: 1.7 },
  { x: 41, y: 80, s: 4, d: 2.4 },
  { x: 56, y: 58, s: 2.5, d: 1.9 },
  { x: 69, y: 72, s: 3.5, d: 2.2 },
  { x: 84, y: 65, s: 2, d: 1.6 },
  { x: 22, y: 48, s: 2.2, d: 2.5 },
  { x: 75, y: 46, s: 2.8, d: 2.0 },
];

export default function CinematicLoader() {
  const loadingDone = useDriveStore((s) => s.loadingDone);
  const finishLoading = useDriveStore((s) => s.finishLoading);

  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (loadingDone) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPct(100);
      const tid = window.setTimeout(finishLoading, 260);
      return () => window.clearTimeout(tid);
    }

    const proxy = { p: 0 };
    const tl = gsap.timeline();

    tl.fromTo(
      logoRef.current,
      { scale: 0.78, opacity: 0, filter: "blur(6px)" },
      { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.65, ease: "power3.out" }
    )
      .fromTo(
        titleRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
        "-=0.35"
      )
      .to(
        proxy,
        {
          p: 100,
          duration: 1.65,
          ease: "power2.inOut",
          onUpdate: () => setPct(Math.round(proxy.p)),
        },
        "-=0.2"
      )
      .to(rootRef.current, {
        scale: 1.07,
        opacity: 0,
        filter: "blur(8px)",
        duration: 0.55,
        ease: "power3.in",
        onComplete: finishLoading,
      });

    return () => {
      tl.kill();
    };
  }, [loadingDone, finishLoading]);

  if (loadingDone) return null;

  return (
    <div
      ref={rootRef}
      className="cinematic-loader-screen"
      role="status"
      aria-label="Loading Raj Bisen Portfolio Journey"
    >
      {/* Animated Highway Horizon & Gradually Appearing Dual Headlights */}
      <div
        className="loader-horizon-glow"
        style={{ opacity: 0.18 + (pct / 100) * 0.82 }}
        aria-hidden="true"
      />
      <div
        className="loader-road-perspective"
        style={{ opacity: 0.12 + (pct / 100) * 0.88 }}
        aria-hidden="true"
      >
        <div
          className="loader-headlight-cone left"
          style={{ opacity: Math.min(1, pct / 55) }}
        />
        <div
          className="loader-headlight-cone right"
          style={{ opacity: Math.min(1, pct / 55) }}
        />
        <div className="loader-lane-dashes" />
      </div>

      {/* Subtle Floating Dust Embers */}
      <div className="loader-particles" aria-hidden="true">
        {EMBERS.map((e, i) => (
          <span
            key={i}
            style={{
              left: `${e.x}%`,
              top: `${e.y}%`,
              width: e.s,
              height: e.s,
              animationDuration: `${e.d}s`,
            }}
          />
        ))}
      </div>

      <div className="loader-center-stack">
        <div ref={logoRef} className="loader-rb-badge">
          <svg viewBox="0 0 64 64" width="60" height="60" aria-hidden="true">
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="14"
              fill="rgba(12,15,24,0.9)"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
            <path
              d="M15 44V20h10.5c4.6 0 7.4 2.3 7.4 6 0 3.3-2.2 5.4-6.2 6l7.2 12"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M35 20h6.8c3.8 0 6.4 2 6.4 5.3 0 3-1.9 4.8-5.1 5.4 3.8.6 6 2.9 6 6.4 0 4-3 6.9-7.4 6.9H35"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 ref={titleRef} className="loader-brand-title">
          Preparing Raj&apos;s Journey...
        </h1>
        <p className="loader-status-line">
          {pct < 38
            ? "ILLUMINATING HIGHWAY & SUNSET HORIZON"
            : pct < 75
            ? "CALIBRATING PEARL WHITE THAR 4X4 COCKPIT"
            : "MOUNTING 8 CAREER DESTINATIONS"}
        </p>

        <div className="loader-bar-shell">
          <div className="loader-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="loader-pct-row">
          <span>CAREER JOURNEY PORTFOLIO</span>
          <strong>{pct}%</strong>
        </div>

        <button type="button" className="loader-skip-link" onClick={finishLoading}>
          Skip Intro →
        </button>
      </div>
    </div>
  );
}
