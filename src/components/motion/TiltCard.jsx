import React, { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 6,
  style,
  ...rest
}) {
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 220, damping: 20 });
  const springRy = useSpring(ry, { stiffness: 220, damping: 20 });

  const onMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rx.set((0.5 - py) * maxTilt * 2);
    ry.set((px - 0.5) * maxTilt * 2);
    cardRef.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      className={`tilt-card ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={
        reducedMotion
          ? style
          : {
              rotateX: springRx,
              rotateY: springRy,
              transformPerspective: 1000,
              ...style,
            }
      }
      {...rest}
    >
      <div className="tilt-sheen" aria-hidden="true" />
      {children}
    </motion.article>
  );
}
