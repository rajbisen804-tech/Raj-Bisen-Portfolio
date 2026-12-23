import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Compass, Play } from "lucide-react";
import { PORTFOLIO } from "../../data/portfolio";
import { useDriveStore } from "../../store/useDriveStore";

export default function StartOverlay() {
  const loadingDone = useDriveStore((s) => s.loadingDone);
  const started = useDriveStore((s) => s.started);
  const viewMode = useDriveStore((s) => s.viewMode);
  const exploreModalStopId = useDriveStore((s) => s.exploreModalStopId);
  const beginDrive = useDriveStore((s) => s.beginDrive);
  const openExploreModal = useDriveStore((s) => s.openExploreModal);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!loadingDone || started || viewMode !== "drive" || exploreModalStopId) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        beginDrive();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loadingDone, started, viewMode, exploreModalStopId, beginDrive]);

  const show = loadingDone && !started && viewMode === "drive" && !exploreModalStopId;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="start-stage-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.42 }}
        >
          <motion.div
            id="start"
            className="glass-modal start-card intro-glow-border"
            role="dialog"
            aria-label="Raj Bisen Career Journey Intro"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.96 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: reducedMotion ? 0 : 0.46, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="intro-card-grid">
              <div className="intro-portrait-frame">
                <img src={PORTFOLIO.profile.photo} alt="Raj Bisen" />
                <div className="intro-portrait-badge">
                  <span>SISTec-R · BHOPAL</span>
                  <strong>B.Tech AI &amp; ML</strong>
                </div>
              </div>

              <div>
                <span className="glass-kicker">CAREER JOURNEY MODE · NH-28</span>
                <h1 className="gradient-hero-title">Hi, I&apos;m Raj Bisen.</h1>
                <p className="glass-role">
                  AI/ML Student | Developer | Technology Enthusiast
                </p>
                <p className="glass-copy">
                  Explore my journey through education, skills, projects, internships and achievements.
                </p>

                <div className="start-actions" style={{ marginTop: 18 }}>
                  <button type="button" className="glass-btn primary start-cta-btn" onClick={beginDrive}>
                    <Play size={15} />
                    <span>START JOURNEY</span>
                  </button>
                  <button
                    type="button"
                    className="glass-btn"
                    onClick={() => openExploreModal("about")}
                  >
                    <Compass size={15} />
                    <span>EXPLORE MY PROFILE</span>
                  </button>
                </div>

                <p className="intro-subtle-hint">
                  W / ↑ Accelerate · S / ↓ / Space Brake · A / D Steer · C Exterior / Cockpit / Cinematic
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
