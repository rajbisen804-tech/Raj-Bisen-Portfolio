import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  BookOpen,
  BrainCircuit,
  Code2,
  Database,
  Globe,
  Trophy,
  Wrench,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  SKILL_CATEGORIES,
} from "../data/portfolioData";
import SplitText from "./motion/SplitText";

const SKILL_ICONS = {
  programming: Code2,
  "ai-ml": BrainCircuit,
  web: Globe,
  database: Database,
  tools: Wrench,
};

const SKILL_TONES = {
  "ai-ml": "purple",
  web: "teal",
  programming: "gold",
  database: "terracotta",
  tools: "purple",
};

export default function SkillsAndCredsSection({
  skillsRef,
  certificationsRef,
  achievementsRef,
  inTheater = false,
}) {
  const reducedMotion = useReducedMotion();
  const [certTab, setCertTab] = useState("all");

  // Balanced 2-over-3 bento grid matching 4-color studio system
  const { primaryPillars, coreFoundations } = useMemo(() => {
    const byId = Object.fromEntries(SKILL_CATEGORIES.map((s) => [s.id, s]));
    return {
      primaryPillars: [byId["ai-ml"], byId.web].filter(Boolean),
      coreFoundations: [byId.programming, byId.database, byId.tools].filter(
        Boolean
      ),
    };
  }, []);

  const renderSkillCard = (group, idx) => {
    const Icon = SKILL_ICONS[group.id] || Code2;
    const tone = SKILL_TONES[group.id] || "gold";
    return (
      <motion.div
        key={group.id}
        className={`skill-card skill-tone-${tone}`}
        initial={
          reducedMotion
            ? false
            : { opacity: 0, y: 32, scale: 0.92, filter: "blur(5px)" }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        viewport={{ once: false, amount: 0.08 }}
        transition={{
          type: "spring",
          stiffness: 165,
          damping: 20,
          delay: idx * 0.05,
        }}
      >
        <div className="skill-card-head">
          <span className={`skill-icon-box tone-${tone}`} aria-hidden="true">
            <Icon size={17} />
          </span>
          <h3>{group.title}</h3>
        </div>

        <div className="tech-pill-row">
          {group.items.map((item) => (
            <span key={item} className="tech-pill">
              {item}
            </span>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <>
      <section
        id={inTheater ? undefined : "skills"}
        ref={skillsRef}
        className="section-block container"
      >
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>04 / Technical Stack</span>
            </div>
            <h2 className="section-title studio-display-heading">
              <SplitText text="CORE" mode="words" inView />{" "}
              <span className="studio-accent-gold">STACK &amp; TOOLS.</span>
            </h2>
          </div>
          <p className="section-lead">
            Technologies and tools applied across machine learning, RAG systems,
            backend APIs, databases, and interactive web applications.
          </p>
        </div>

        <div className="skills-bento-stack">
          <div className="skills-tier-top">
            {primaryPillars.map((group, idx) => renderSkillCard(group, idx))}
          </div>
          <div className="skills-tier-bottom">
            {coreFoundations.map((group, idx) =>
              renderSkillCard(group, idx + 2)
            )}
          </div>
        </div>
      </section>

      <section
        id={inTheater ? undefined : "certifications"}
        ref={certificationsRef}
        className="section-block container"
      >
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>04B / Credentials &amp; Learning</span>
            </div>
            <h2 className="section-title studio-display-heading">
              <SplitText text="CONTINUOUS" mode="words" inView />{" "}
              <span className="studio-accent-gold">LEARNING.</span>
            </h2>
          </div>
          <p className="section-lead">
            Completed certifications, active ongoing tracks, and verified learning
            platforms separated transparently.
          </p>
        </div>

        <div className="tab-row" role="tablist" aria-label="Learning categories">
          {[
            ["all", "All Categories"],
            ["completed", "Completed Certifications"],
            ["ongoing", "Ongoing Courses"],
            ["platforms", "Learning Platforms"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={certTab === key}
              className={`tab-btn${certTab === key ? " active" : ""}`}
              onClick={() => setCertTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: 22 }}>
          {(certTab === "all" || certTab === "completed") && (
            <div className="timeline-card">
              <div className="timeline-top">
                <div>
                  <div className="timeline-org">
                    <Award
                      size={12}
                      style={{
                        display: "inline",
                        marginRight: 6,
                        verticalAlign: "-1px",
                      }}
                    />
                    1. Completed Certifications
                  </div>
                  <h3 className="timeline-role">
                    Verified Certificates Pending Upload
                  </h3>
                </div>
                <span className="status-badge">Awaiting Verification</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: "var(--text-secondary)",
                }}
              >
                No certificate files or credential URLs are currently bundled in
                the project assets. Verified completed certifications (with
                issue date, credential link, and preview) can be added once
                confirmed.
              </p>
            </div>
          )}

          {(certTab === "all" || certTab === "ongoing") && (
            <div className="two-col-grid">
              {CERTIFICATIONS.ongoing.map((item) => (
                <div key={item.id} className="timeline-card">
                  <div className="timeline-top">
                    <div>
                      <div className="timeline-org">{item.issuer}</div>
                      <h3 className="timeline-role" style={{ fontSize: 18 }}>
                        {item.course}
                      </h3>
                    </div>
                    <span className="status-badge gold">{item.status}</span>
                  </div>
                  <p className="timeline-note">
                    Status: {item.date} · Not displayed as an issued certificate
                    until completed.
                  </p>
                </div>
              ))}
            </div>
          )}

          {(certTab === "all" || certTab === "platforms") && (
            <div className="two-col-grid">
              {CERTIFICATIONS.platforms.map((plat) => (
                <div key={plat.id} className="timeline-card">
                  <div className="timeline-top">
                    <div>
                      <div className="timeline-org">
                        <BookOpen
                          size={12}
                          style={{
                            display: "inline",
                            marginRight: 6,
                            verticalAlign: "-1px",
                          }}
                        />
                        Learning Platform
                      </div>
                      <h3 className="timeline-role" style={{ fontSize: 18 }}>
                        {plat.name}
                      </h3>
                    </div>
                    <span className="status-badge teal">Platform</span>
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13.5,
                      color: "var(--text-secondary)",
                    }}
                  >
                    {plat.focus}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          id={inTheater ? undefined : "achievements"}
          ref={achievementsRef}
          className="achievements-subband"
        >
          <div className="paired-head" style={{ marginBottom: 24 }}>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>04C / Milestones &amp; Initiatives</span>
            </div>
            <h3
              className="paired-title studio-display-heading"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)" }}
            >
              VERIFIED{" "}
              <span className="studio-accent-gold">ACHIEVEMENTS.</span>
            </h3>
          </div>

          <div className="two-col-grid">
            {ACHIEVEMENTS.map((ach, idx) => (
              <motion.article
                key={ach.id}
                className="timeline-card"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.94, filter: "blur(5px)" }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{
                  type: "spring",
                  stiffness: 160,
                  damping: 21,
                  delay: idx * 0.06,
                }}
              >
                <div className="timeline-org">
                  <Trophy
                    size={12}
                    style={{
                      display: "inline",
                      marginRight: 6,
                      verticalAlign: "-1px",
                    }}
                  />
                  {ach.category}
                </div>
                <h4 className="timeline-role" style={{ fontSize: 18 }}>
                  {ach.title}
                </h4>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13.5,
                    color: "var(--text-secondary)",
                    lineHeight: 1.65,
                  }}
                >
                  {ach.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
