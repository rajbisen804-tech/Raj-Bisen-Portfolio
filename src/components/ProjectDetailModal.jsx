import React, { useEffect } from "react";
import { CheckCircle2, Clock3, ExternalLink, Github, X } from "lucide-react";
import ProjectVisual from "./ProjectVisual";

export default function ProjectDetailModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div>
            <span className="status-badge gold">{project.status}</span>
            <h3 className="studio-display-heading" style={{ margin: "12px 0 4px", fontSize: 32, letterSpacing: "0.02em" }}>
              {project.title}
            </h3>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--gold-soft)" }}>
              {project.category}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close project details"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div
          style={{
            marginTop: 20,
            borderRadius: 12,
            overflow: "hidden",
            border: "1px solid var(--border)",
            minHeight: 220,
          }}
        >
          <ProjectVisual project={project} />
        </div>

        <p style={{ marginTop: 20, fontSize: 15, lineHeight: 1.7, color: "var(--text-secondary)" }}>
          {project.description}
        </p>

        <div style={{ marginTop: 18 }}>
          <div className="fact-label">
            {project.wipFeatures ? "Designed Concept Scope" : "Key Features"}
          </div>
          <ul style={{ margin: "8px 0 0", paddingLeft: 18, display: "grid", gap: 6, fontSize: 13.5, color: "#e4e4e7" }}>
            {project.features.map((feat) => (
              <li key={feat} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={14} color="#E5AF28" style={{ flexShrink: 0 }} />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {project.wipFeatures && (
          <div style={{ marginTop: 18 }}>
            <div className="fact-label" style={{ color: "#fbbf24" }}>
              Work in Progress (Unfinished Modules)
            </div>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18, display: "grid", gap: 6, fontSize: 13.5, color: "var(--text-secondary)" }}>
              {project.wipFeatures.map((feat) => (
                <li key={feat} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock3 size={14} color="#f59e0b" style={{ flexShrink: 0 }} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ marginTop: 20 }}>
          <div className="fact-label">Technologies</div>
          <div className="tech-pill-row" style={{ marginTop: 8 }}>
            {project.technologies.map((tech) => (
              <span key={tech} className="tech-pill">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTop: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{project.note}</span>
          <div style={{ display: "flex", gap: 10 }}>
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Github size={14} />
                <span>Repository</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <span>Live Demo</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
