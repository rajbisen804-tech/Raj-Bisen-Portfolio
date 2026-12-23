import React, { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { PORTFOLIO, getDynamicSemesterStatus } from "../data/portfolio";

export default function ResumeModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sem = getDynamicSemesterStatus();

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Raj Bisen Resume Summary"
      onClick={onClose}
    >
      <div
        className="modal-panel resume-printable"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 28, fontFamily: "var(--font-display)" }}>
              {PORTFOLIO.profile.name}
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#22d3ee" }}>
              {PORTFOLIO.profile.role}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--muted)" }}>
              GitHub: {PORTFOLIO.profile.github} · LinkedIn: {PORTFOLIO.profile.linkedin}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close resume preview"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)", display: "grid", gap: 16, fontSize: 13.5, color: "var(--muted)" }}>
          <div>
            <div className="fact-label">Education</div>
            <strong style={{ color: "#fff" }}>
              {PORTFOLIO.education.degree} — {PORTFOLIO.education.specialization}
            </strong>
            <div>{PORTFOLIO.education.institution}</div>
            <div>
              {sem.currentPhaseLabel} · {PORTFOLIO.education.expectedGraduation}
            </div>
          </div>

          <div>
            <div className="fact-label">Projects</div>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>
              {PORTFOLIO.projects.map((p) => (
                <li key={p.id}>
                  <strong style={{ color: "#fff" }}>{p.title}</strong> ({p.category}) —{" "}
                  {p.description}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="fact-label">Experience &amp; Campus Leadership</div>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>
              {PORTFOLIO.experiences.map((e) => (
                <li key={e.id}>
                  <strong style={{ color: "#fff" }}>{e.organization}</strong> — {e.role} (
                  {e.status})
                </li>
              ))}
              {PORTFOLIO.leadership.map((l) => (
                <li key={l.id}>
                  <strong style={{ color: "#fff" }}>{l.role}</strong> ({l.status})
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="fact-label">Technical Skills</div>
            <div style={{ display: "grid", gap: 4, marginTop: 6 }}>
              {PORTFOLIO.skills.map((s) => (
                <div key={s.id}>
                  <strong style={{ color: "#fff" }}>{s.title}:</strong>{" "}
                  {s.items.join(", ")}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            Tip: Use Print / Save as PDF, or place your PDF at public/Raj_Bisen_Resume.pdf.
          </span>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            <span>Save / Print PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
