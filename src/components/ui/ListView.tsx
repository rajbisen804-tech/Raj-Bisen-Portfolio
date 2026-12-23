import React, { useMemo } from "react";
import { ArrowUpRight, Car, FileText, Github, Linkedin } from "lucide-react";
import { PORTFOLIO, getDynamicSemesterStatus } from "../../data/portfolio";
import { useDriveStore } from "../../store/useDriveStore";

export default function ListView({ onOpenResume }: { onOpenResume: () => void }) {
  const backToDrive = useDriveStore((s) => s.backToDrive);
  const webglFailed = useDriveStore((s) => s.webglFailed);
  const sem = useMemo(() => getDynamicSemesterStatus(), []);

  return (
    <div id="list" className="glass-list-shell">
      <div className="list-inner">
        <div className="list-header">
          <div>
            <h1>{PORTFOLIO.profile.name}</h1>
            <p>{PORTFOLIO.profile.role}</p>
          </div>
          <div className="explore-actions">
            <button type="button" className="glass-btn" onClick={onOpenResume}>
              <FileText size={14} /> Resume
            </button>
            {!webglFailed && (
              <button type="button" className="glass-btn primary" onClick={backToDrive}>
                <Car size={15} /> Back to 3D Drive
              </button>
            )}
          </div>
        </div>

        <section className="glass-subcard">
          <h2>01 / About &amp; Education</h2>
          <div className="explore-two-col">
            <div className="about-photo-shell">
              <img src={PORTFOLIO.profile.photo} alt="Raj Bisen" />
            </div>
            <div className="panel-stack">
              {PORTFOLIO.profile.paragraphs.map((p, i) => (
                <p key={i} className="explore-copy">{p}</p>
              ))}
              <p className="explore-copy">
                <strong>{PORTFOLIO.education.institution}</strong> — {PORTFOLIO.education.degree} ({PORTFOLIO.education.specialization}) · {sem.currentPhaseLabel}
              </p>
            </div>
          </div>
        </section>

        <section className="glass-subcard">
          <h2>02 / Technical Stack</h2>
          <div className="explore-grid-2">
            {PORTFOLIO.skills.map((grp) => (
              <div key={grp.id} className="panel-stack">
                <strong>{grp.title}</strong>
                <div className="glass-chips">
                  {grp.items.map((t) => (
                    <span key={t} className="glass-chip">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-subcard">
          <h2>03 / Projects</h2>
          <div className="explore-grid-2">
            {PORTFOLIO.projects.map((p) => (
              <div key={p.id} className="panel-stack">
                <strong>{p.title} ({p.status})</strong>
                <p className="explore-copy">{p.description}</p>
                <div className="glass-chips">
                  {p.technologies.map((t) => (
                    <span key={t} className="glass-chip">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-subcard">
          <h2>04 / Experience, Leadership, Learning &amp; Connect</h2>
          {PORTFOLIO.experiences.map((e) => (
            <p key={e.id} className="explore-copy">
              <strong>{e.organization} ({e.status}):</strong> {e.responsibilities.join(" ")}
            </p>
          ))}
          <p className="explore-copy">
            <strong>Ambassadors:</strong> {PORTFOLIO.leadership.map((l) => `${l.role} (${l.status})`).join(" · ")}
          </p>
          <p className="explore-copy">
            <strong>Ongoing Learning:</strong> IBM SkillsBuild · NPTEL · Kaggle · Google Skills
          </p>
          <div className="explore-actions">
            <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noreferrer" className="glass-btn primary">
              <Linkedin size={14} /> LinkedIn <ArrowUpRight size={13} />
            </a>
            <a href={PORTFOLIO.profile.github} target="_blank" rel="noreferrer" className="glass-btn">
              <Github size={14} /> GitHub <ArrowUpRight size={13} />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
