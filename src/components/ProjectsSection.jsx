import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "../data/portfolioData";
import ProjectVisual from "./ProjectVisual";
import SplitText from "./motion/SplitText";
import TiltCard from "./motion/TiltCard";

const AI_IDS = new Set(["drishti", "agri-smart-ai", "gramyashri"]);

const CARD_TONES = {
  drishti: "purple",
  "agri-smart-ai": "teal",
  gramyashri: "terracotta",
  dincharya: "gold",
  alphastore: "purple",
  "safeher-safeloop": "terracotta",
};

export default function ProjectsSection({
  sectionRef,
  activeProjectId,
  onSelectProject,
  onJumpProject,
  inTheater = false,
}) {
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState("all");

  const visibleProjects = useMemo(() => {
    if (filter === "ai") return PROJECTS.filter((p) => AI_IDS.has(p.id));
    if (filter === "product") return PROJECTS.filter((p) => !AI_IDS.has(p.id));
    return PROJECTS;
  }, [filter]);

  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === activeProjectId)
  );
  const activeNumber = PROJECTS[activeIndex]?.number || "01";

  return (
    <section
      id={inTheater ? undefined : "work"}
      ref={sectionRef}
      className="section-block container"
    >
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>02 / Selected Works</span>
          </div>
          <h2 className="section-title studio-display-heading">
            <SplitText text="SELECTED" mode="words" inView />{" "}
            <span className="studio-accent-gold">PROJECTS.</span>
          </h2>
        </div>
        <p className="section-lead">
          Six curated builds across accessibility, precision agricultural AI,
          mobile productivity, and frontend interfaces — paired with color-synced
          studio showcase stages.
        </p>
      </div>

      <div className="project-controls-stack">
        <div
          className="project-filter-row"
          role="tablist"
          aria-label="Filter projects by discipline"
        >
          {[
            ["all", `All (${PROJECTS.length})`],
            ["ai", "AI / ML & Accessibility"],
            ["product", "Product & Web"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`tab-btn${filter === key ? " active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="project-jump-nav">
          <div
            className="project-jump-pills"
            role="navigation"
            aria-label="Jump to project"
          >
            {visibleProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`project-jump-pill${
                  activeProjectId === p.id ? " active" : ""
                }`}
                onClick={() => onJumpProject(p.id)}
              >
                {p.number} · {p.title}
              </button>
            ))}
          </div>

          <div className="animated-counter" aria-live="polite">
            <span>ACTIVE</span>
            <AnimatePresence mode="wait">
              <motion.strong
                key={activeNumber}
                style={{ color: "#ffffff", display: "inline-block" }}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                {activeNumber}
              </motion.strong>
            </AnimatePresence>
            <span>/ 0{PROJECTS.length}</span>
          </div>
        </div>
      </div>

      <div className="work-rows-stack">
        {visibleProjects.map((project, idx) => {
          const isReversed = idx % 2 === 1;
          const studioTone = CARD_TONES[project.id] || "purple";
          const badgeTone = project.featured
            ? "gold"
            : project.wipFeatures
            ? "amber"
            : studioTone;

          return (
            <div
              key={project.id}
              id={inTheater ? undefined : `project-${project.id}`}
              data-project-id={project.id}
            >
              <TiltCard
                maxTilt={4.5}
                className={`studio-project-card tone-${studioTone}`}
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        x: isReversed ? 44 : -44,
                        y: 28,
                        scale: 0.94,
                        filter: "blur(6px)",
                      }
                }
                whileInView={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ type: "spring", stiffness: 140, damping: 20 }}
              >
                <div className="studio-card-watermark" aria-hidden="true">
                  {project.title.split(" ")[0]}
                </div>

                <div
                  className={`work-showcase-row${
                    isReversed ? " reverse" : ""
                  }`}
                >
                  <div
                    className="project-visual-box"
                    onClick={() => onSelectProject(project)}
                  >
                    <div className="project-visual-inner">
                      <ProjectVisual project={project} />
                    </div>
                  </div>

                  <div className="project-body">
                    <div>
                      <div className="project-meta-top">
                        <span className="project-num">
                          DROP {project.number} / 0{PROJECTS.length}
                        </span>
                        <span className={`status-badge ${badgeTone}`}>
                          {project.status}
                        </span>
                      </div>

                      <h3 className="project-title-lg studio-display-heading">
                        {project.title}
                      </h3>
                      <p className="project-cat">{project.category}</p>
                      <p className="project-desc">{project.description}</p>

                      <ul className="project-features-preview">
                        {project.features.slice(0, 3).map((feat) => (
                          <li key={feat}>{feat}</li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: "grid", gap: 14 }}>
                      <div className="tech-pill-row">
                        {project.technologies.map((tech) => (
                          <span key={tech} className="tech-pill">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="project-card-actions">
                        <span
                          style={{
                            fontSize: 11.5,
                            color: "rgba(255,255,255,0.62)",
                            letterSpacing: "0.06em",
                          }}
                        >
                          3D · {project.formation.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          className="text-action-btn studio-cta-inline"
                          onClick={() => onSelectProject(project)}
                        >
                          <span>INSPECT BUILD</span>
                          <span className="studio-circle-mini" aria-hidden="true">
                            <ArrowUpRight size={14} />
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          );
        })}
      </div>
    </section>
  );
}
