import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HERO_SLIDES } from "../data/portfolioData";
import VinylToyFigure from "./VinylToyFigure";
import Magnetic from "./motion/Magnetic";

function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "GOOD MORNING";
  if (hr < 17) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

function OrbitCard({
  index,
  slide,
  total,
  orbitValue,
  isActive,
  isMobile,
  stageWidth,
  reducedMotion,
  onSelectSlide,
}) {
  const radiusX = isMobile
    ? Math.round(stageWidth * 0.34)
    : Math.min(Math.round(stageWidth * 0.29), 430);
  const radiusY = isMobile ? 42 : 76;

  // Continuous 3D tilted circular orbital kinematics (sin/cos turntable circle)
  const radFn = (v) => ((index - v) * (360 / total) * Math.PI) / 180;

  const x = useTransform(orbitValue, (v) => Math.sin(radFn(v)) * radiusX);
  const y = useTransform(orbitValue, (v) => {
    const r = radFn(v);
    return Math.cos(r) * radiusY - (isMobile ? 18 : 10);
  });
  const scale = useTransform(orbitValue, (v) => {
    const depth = (Math.cos(radFn(v)) + 1) * 0.5; // 0 = back crest, 1 = front center
    return isMobile ? 0.24 + depth * 0.76 : 0.28 + depth * 0.72;
  });
  const rotate = useTransform(orbitValue, (v) => -Math.sin(radFn(v)) * 6.5);
  const opacity = useTransform(orbitValue, (v) => {
    const depth = (Math.cos(radFn(v)) + 1) * 0.5;
    return 0.22 + Math.pow(depth, 0.75) * 0.78;
  });
  const zIndex = useTransform(orbitValue, (v) => {
    const c = Math.cos(radFn(v));
    if (c < -0.22) return 1; // sweeps BEHIND giant headline at back of circle
    if (c < 0.45) return 4; // sides float beside text
    return 6; // front center centerpiece
  });

  const handleClick = () => {
    if (isActive) return;
    onSelectSlide(index);
  };

  return (
    <motion.div
      className={`orbit-card-slot ${isActive ? "is-front" : "is-orbiting"}`}
      style={{
        x,
        y,
        scale,
        rotate,
        opacity,
        zIndex,
      }}
      onClick={handleClick}
      role={isActive ? undefined : "button"}
      tabIndex={isActive ? undefined : 0}
      aria-label={isActive ? undefined : `Orbit to ${slide.headline}`}
      onKeyDown={
        isActive
          ? undefined
          : (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }
      }
    >
      <motion.div
        className="orbit-card-inner"
        animate={
          reducedMotion
            ? undefined
            : { y: isActive ? [0, -10, 0] : [0, -5, 0] }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: isActive ? 3.2 : 3.9,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
      >
        <div className={`orbit-pedestal-ring ${isActive ? "active" : ""}`}>
          <span className="orbit-pedestal-tag">{slide.index}</span>
        </div>
        <VinylToyFigure
          slide={slide}
          alt={`${slide.headline} orbiting 3D showcase character`}
          className={isActive ? "sprite-hero" : "sprite-mini"}
        />
      </motion.div>
    </motion.div>
  );
}

export default function HeroSection({
  sectionRef,
  onNavigate,
  onZoomProgress,
}) {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef(null);
  const pauseTimerRef = useRef(null);
  const [targetStep, setTargetStep] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [stageWidth, setStageWidth] = useState(1280);
  const [isMobile, setIsMobile] = useState(false);
  const greeting = useMemo(() => getTimeGreeting(), []);

  const orbitValue = useMotionValue(0);

  const total = HERO_SLIDES.length;
  const activeIdx = ((targetStep % total) + total) % total;
  const activeSlide = HERO_SLIDES[activeIdx];

  const assignRefs = (el) => {
    trackRef.current = el;
    if (typeof sectionRef === "function") sectionRef(el);
    else if (sectionRef && "current" in sectionRef) sectionRef.current = el;
  };

  useEffect(() => {
    const check = () => {
      setStageWidth(window.innerWidth);
      setIsMobile(window.innerWidth < 760);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      orbitValue.set(targetStep);
      return undefined;
    }
    const ctrl = animate(orbitValue, targetStep, {
      type: "spring",
      stiffness: 118,
      damping: 20,
      mass: 0.95,
    });
    return () => ctrl.stop();
  }, [targetStep, orbitValue, reducedMotion]);

  const stepOrbit = useCallback(
    (delta) => {
      setAutoPaused(true);
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = setTimeout(() => setAutoPaused(false), 9500);
      setTargetStep((prev) => prev + delta);
    },
    []
  );

  const selectSlideShortest = useCallback(
    (clickedIdx) => {
      let diff = (clickedIdx - activeIdx + total) % total;
      if (diff === 3) diff = -1;
      else if (diff === 2) diff = 2;
      stepOrbit(diff);
    },
    [activeIdx, total, stepOrbit]
  );

  useEffect(() => {
    if (reducedMotion || autoPaused) return undefined;
    const id = setInterval(() => {
      setTargetStep((prev) => prev + 1);
    }, 4600);
    return () => clearInterval(id);
  }, [reducedMotion, autoPaused]);

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (window.scrollY > window.innerHeight * 0.6) return;
      if (e.key === "ArrowRight") stepOrbit(1);
      if (e.key === "ArrowLeft") stepOrbit(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepOrbit]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (onZoomProgress) onZoomProgress(latest);
  });

  const stageScale = useTransform(scrollYProgress, [0, 0.86], [1, 1.24]);
  const stageOpacity = useTransform(scrollYProgress, [0.35, 0.92], [1, 0]);
  const orbitRingRotate = useTransform(orbitValue, (v) => v * 45);

  return (
    <section id="home" ref={assignRefs} className="hero-zoom-track">
      <div className="hero-sticky-chamber hero-fullbleed-chamber">
        {/* Full-bleed Color-Shifting Atmospheric Studio Backdrop */}
        <motion.div
          className="hero-fullbleed-bg"
          animate={{ background: activeSlide.fullBg }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />
        <div className="kickpop-bottom-transition-veil" aria-hidden="true" />

        <motion.div
          className="hero-fullbleed-stage"
          style={
            reducedMotion
              ? undefined
              : { scale: stageScale, opacity: stageOpacity }
          }
        >
          {/* Top-Left Brand + Time Greeting | Top-Right Minimal Index */}
          <div className="kickpop-top-bar">
            <div className="kickpop-brand-badge">
              <span className="kickpop-dot" aria-hidden="true" />
              <span>{activeSlide.brandTag}</span>
              <span className="kickpop-greeting-sub">· {greeting}</span>
            </div>

            <button
              type="button"
              className="kickpop-skip-link"
              onClick={() => onNavigate("roadmap")}
            >
              <span>
                {activeSlide.index} / 0{total}
              </span>
              <span className="kickpop-skip-divider" aria-hidden="true">
                ·
              </span>
              <span>HIGHWAY ↓</span>
            </button>
          </div>

          {/* Center Orbital Track Ring + Background Headline (zIndex: 2) + 3D Circle Orbiting Cards */}
          <div className="orbit-universe-stage">
            <motion.div
              className="orbit-ring-track"
              style={reducedMotion ? { y: 22 } : { rotate: orbitRingRotate, y: 22 }}
              aria-hidden="true"
            >
              <span className="orbit-ring-inner" />
            </motion.div>

            <div className="kickpop-wordmark-layer" aria-hidden="true">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={activeSlide.id}
                  className="kickpop-giant-word fullbleed-word"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 20, scale: 0.94, filter: "blur(6px)" }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, y: -18, scale: 1.05, filter: "blur(6px)" }
                  }
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeSlide.headline}
                </motion.h1>
              </AnimatePresence>
            </div>

            {HERO_SLIDES.map((slide, idx) => (
              <OrbitCard
                key={slide.id}
                index={idx}
                slide={slide}
                total={total}
                orbitValue={orbitValue}
                isActive={idx === activeIdx}
                isMobile={isMobile}
                stageWidth={stageWidth}
                reducedMotion={reducedMotion}
                onSelectSlide={selectSlideShortest}
              />
            ))}
          </div>

          {/* Bottom-Left Slide Summary + Circle Motion Arrow Controls | Bottom-Right CTA */}
          <div className="kickpop-bottom-bar">
            <div className="kickpop-bottom-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                >
                  <div className="kickpop-edition-title">
                    {activeSlide.label}
                  </div>
                  <p className="kickpop-edition-copy">{activeSlide.caption}</p>
                </motion.div>
              </AnimatePresence>

              <div className="kickpop-arrow-controls">
                <Magnetic strength={0.25}>
                  <button
                    type="button"
                    data-magnetic="true"
                    className="kickpop-circle-btn"
                    aria-label="Rotate orbit left"
                    onClick={() => stepOrbit(-1)}
                  >
                    <ArrowLeft size={16} strokeWidth={1.75} />
                  </button>
                </Magnetic>
                <Magnetic strength={0.25}>
                  <button
                    type="button"
                    data-magnetic="true"
                    className="kickpop-circle-btn"
                    aria-label="Rotate orbit right"
                    onClick={() => stepOrbit(1)}
                  >
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </button>
                </Magnetic>
              </div>
            </div>

            <Magnetic strength={0.28}>
              <button
                type="button"
                data-magnetic="true"
                className="kickpop-cta-btn"
                onClick={() => onNavigate(activeSlide.ctaTarget)}
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight size={18} strokeWidth={2.2} />
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
