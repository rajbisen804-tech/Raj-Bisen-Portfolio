import React, { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduced) return undefined;

    document.body.classList.add("has-custom-cursor");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let snapTarget = null;
    let rafId = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      setVisible(true);

      const el = e.target?.closest?.(
        "a, button, [role='button'], .project-visual-box, .tilt-card"
      );
      setInteractive(Boolean(el));
      snapTarget = e.target?.closest?.("[data-magnetic='true']") || null;
    };

    const onLeave = () => {
      setVisible(false);
      snapTarget = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const tick = () => {
      let targetX = mx;
      let targetY = my;

      if (snapTarget && document.contains(snapTarget)) {
        const rect = snapTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        targetX = mx + (cx - mx) * 0.35;
        targetY = my + (cy - my) * 0.35;
      }

      rx += (targetX - rx) * 0.16;
      ry += (targetY - ry) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      className={`custom-cursor${visible ? " visible" : ""}${
        interactive ? " interactive" : ""
      }`}
      aria-hidden="true"
    >
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
