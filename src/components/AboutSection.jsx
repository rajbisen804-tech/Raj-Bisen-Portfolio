import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, FileText, Github, Linkedin } from "lucide-react";
import { ABOUT_INFO, PROFILE } from "../data/portfolioData";
import SplitText from "./motion/SplitText";
import Magnetic from "./motion/Magnetic";

export default function AboutSection({
  sectionRef,
  onOpenResume,
  inTheater = false,
}) {
  const reducedMotion = useReducedMotion();
  const localRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: localRef,
    offset: ["start end", "end start"],
  });

  const photoParallaxY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  const assignRefs = (el) => {
    localRef.current = el;
    if (typeof sectionRef === "function") sectionRef(el);
    else if (sectionRef && "current" in sectionRef) sectionRef.current = el;
  };

  return (
    <section
      id={inTheater ? undefined : "about"}
      ref={assignRefs}
      className="section-block container"
    >
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>01 / Profile &amp; Philosophy</span>
          </div>
          <h2 className="section-title studio-display-heading">
            <SplitText text="BEYOND CODE." mode="words" inView />{" "}
            <span className="studio-accent-gold">BUILDING IMPACT.</span>
          </h2>
        </div>
      </div>

      <motion.div
        className="studio-about-stage"
        initial={
          reducedMotion
            ? false
            : { opacity: 0, y: 40, scale: 0.94, filter: "blur(6px)" }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        viewport={{ once: false, amount: 0.08 }}
        transition={{ type: "spring", stiffness: 150, damping: 20 }}
      >
        <div className="studio-stage-watermark" aria-hidden="true">
          ABOUT
        </div>

        <div className="about-grid">
          {/* Sole location on the website featuring Raj's original photograph */}
          <motion.div
            className="about-photo-card"
            style={reducedMotion ? undefined : { y: photoParallaxY }}
          >
            <motion.div
              className="about-photo-frame"
              initial={
                reducedMotion
                  ? false
                  : { clipPath: "inset(10% 0% 10% 0% round 14px)", opacity: 0.7 }
              }
              whileInView={{
                clipPath: "inset(0% 0% 0% 0% round 14px)",
                opacity: 1,
              }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={PROFILE.photo}
                alt="Portrait of Raj Bisen"
                loading="lazy"
                decoding="async"
              />
            </motion.div>

            <div className="about-photo-meta">
              <div>
                <strong>{PROFILE.name}</strong>
                <span>B.Tech AIML · {PROFILE.location}</span>
              </div>
              <div className="about-link-row">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-pill-btn"
                  aria-label="Raj Bisen on GitHub"
                >
                  <Github size={15} />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-pill-btn"
                  aria-label="Raj Bisen on LinkedIn"
                >
                  <Linkedin size={15} />
                </a>
              </div>
            </div>
          </motion.div>

          <div className="studio-about-right">
            <div className="about-copy-stack">
              {ABOUT_INFO.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div className="about-facts-grid">
              <div className="fact-card studio-fact-glass">
                <div className="fact-label">Education</div>
                <div className="fact-text">{ABOUT_INFO.educationSummary}</div>
              </div>
              <div className="fact-card studio-fact-glass">
                <div className="fact-label">Experience</div>
                <div className="fact-text">{ABOUT_INFO.experienceSummary}</div>
              </div>
              <div className="fact-card studio-fact-glass">
                <div className="fact-label">Campus Ambassadors</div>
                <div className="fact-text">{ABOUT_INFO.ambassadorSummary}</div>
              </div>
              <div className="fact-card studio-fact-glass">
                <div className="fact-label">Technical Interests</div>
                <div className="fact-text">{ABOUT_INFO.interests}</div>
              </div>
            </div>

            <div style={{ marginTop: 26, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  data-magnetic="true"
                  className="btn-secondary"
                >
                  <Github size={15} />
                  <span>GitHub</span>
                  <ArrowUpRight size={14} />
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  data-magnetic="true"
                  className="btn-secondary"
                >
                  <Linkedin size={15} />
                  <span>LinkedIn</span>
                  <ArrowUpRight size={14} />
                </a>
              </Magnetic>
              {onOpenResume && (
                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    data-magnetic="true"
                    className="btn-primary"
                    style={{ padding: "13px 22px", fontSize: 13.5 }}
                    onClick={onOpenResume}
                  >
                    <FileText size={15} />
                    <span>Resume Summary</span>
                  </button>
                </Magnetic>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
