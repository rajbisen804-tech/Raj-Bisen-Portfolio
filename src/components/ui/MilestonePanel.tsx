import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Code2,
  Copy,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Smartphone,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  HIGHWAY_STOPS,
  PORTFOLIO,
  getDynamicSemesterStatus,
} from "../../data/portfolio";
import { useDriveStore } from "../../store/useDriveStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function MilestonePanel({ onOpenResume }: { onOpenResume: () => void }) {
  const uid = useId();
  const exploreModalStopId = useDriveStore((s) => s.exploreModalStopId);
  const started = useDriveStore((s) => s.started);
  const closeExploreModal = useDriveStore((s) => s.closeExploreModal);
  const driveToStopIndex = useDriveStore((s) => s.driveToStopIndex);
  const openExploreModal = useDriveStore((s) => s.openExploreModal);

  const [projIdx, setProjIdx] = useState(0);
  const [dinTab, setDinTab] = useState(0);
  const [certTab, setCertTab] = useState<"all" | "completed" | "ongoing" | "platforms">("all");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const bodyRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const sem = useMemo(() => getDynamicSemesterStatus(), []);

  useEffect(() => {
    if (!exploreModalStopId) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeExploreModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exploreModalStopId, closeExploreModal]);

  useEffect(() => {
    if (!exploreModalStopId || !bodyRef.current || reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(".panel-stack > *, .explore-two-col > *, .glass-subcard", {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.045,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, bodyRef);
    return () => ctx.revert();
  }, [exploreModalStopId, reducedMotion]);

  const stopIdx = HIGHWAY_STOPS.findIndex((s) => s.id === exploreModalStopId);
  const stop = stopIdx >= 0 ? HIGHWAY_STOPS[stopIdx] : null;
  const nextIdx = (Math.max(0, stopIdx) + 1) % HIGHWAY_STOPS.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err.name = "Please enter at least 2 characters.";
    if (!EMAIL_RE.test(form.email.trim())) err.email = "Please enter a valid email.";
    if (form.message.trim().length < 10) err.message = "Message must be at least 10 characters.";
    setErrors(err);
    if (Object.keys(err).length === 0) setSent(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${PORTFOLIO.profile.name}\nFrom: ${form.name} (${form.email})\n\n${form.message}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <AnimatePresence>
      {stop && (
        <motion.div
          className="explore-backdrop"
          style={{ "--stop-c": stop.accent }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeExploreModal}
        >
          <motion.aside
            className="explore-panel"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Stop ${stop.stopNum} — ${stop.label}`}
          >
            <div className="explore-topbar">
              <div className="explore-kicker">
                <span>CAREER DESTINATION {stop.stopNum} / 08 · {stop.label}</span>
              </div>

              <div className="explore-tabs-mini">
                {HIGHWAY_STOPS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`mini-tab-pill ${item.id === stop.id ? "active" : ""}`}
                    onClick={() => openExploreModal(item.id)}
                  >
                    {item.stopNum}
                  </button>
                ))}
                <button
                  type="button"
                  className="modal-close-x"
                  onClick={closeExploreModal}
                  aria-label="Close stop panel"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div ref={bodyRef} className="explore-body">
              {stop.id === "about" && (
                <div className="explore-two-col">
                  <div className="about-identity-card">
                    <div className="about-rb-monogram" aria-hidden="true">RB</div>
                    <div>
                      <strong>{PORTFOLIO.profile.name}</strong>
                      <p className="explore-muted">
                        <MapPin size={12} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                        {PORTFOLIO.profile.location}
                      </p>
                    </div>
                    <div className="about-fact-list">
                      <div>
                        <span>Institution</span>
                        <strong>SISTec-R, Bhopal</strong>
                      </div>
                      <div>
                        <span>Academic Phase</span>
                        <strong>{sem.currentPhaseLabel}</strong>
                      </div>
                      <div>
                        <span>Cohort</span>
                        <strong>Batch {sem.batch} · {PORTFOLIO.education.expectedGraduation}</strong>
                      </div>
                      <div>
                        <span>Engineering Output</span>
                        <strong>{PORTFOLIO.projects.length} Real Projects Built</strong>
                      </div>
                    </div>
                  </div>
                  <div className="panel-stack">
                    <h2>{PORTFOLIO.profile.headline}</h2>
                    <p className="explore-accent-line">{PORTFOLIO.profile.role}</p>
                    {PORTFOLIO.profile.paragraphs.map((p, i) => (
                      <p key={i} className="explore-copy">{p}</p>
                    ))}
                    <div className="explore-actions">
                      <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noreferrer" className="glass-btn primary">
                        <Linkedin size={14} /> LinkedIn <ArrowUpRight size={13} />
                      </a>
                      <a href={PORTFOLIO.profile.github} target="_blank" rel="noreferrer" className="glass-btn">
                        <Github size={14} /> GitHub <ArrowUpRight size={13} />
                      </a>
                      <button type="button" className="glass-btn" onClick={onOpenResume}>
                        <FileText size={14} /> Resume Summary
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {stop.id === "education" && (
                <div className="panel-stack">
                  <h2>{PORTFOLIO.education.institution}</h2>
                  <p className="explore-accent-line">
                    {PORTFOLIO.education.degree} — {PORTFOLIO.education.specialization}
                  </p>
                  <div className="glass-subcard">
                    <strong>{sem.currentPhaseLabel}</strong>
                    <span>Batch {sem.batch} · {PORTFOLIO.education.expectedGraduation}</span>
                    <div className="sem-grid-bars">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <div
                          key={s}
                          className={`sem-tile ${s <= sem.completedSemesters ? "done" : s === sem.currentSemesterNumber ? "next" : ""}`}
                        >
                          SEM 0{s}
                        </div>
                      ))}
                    </div>
                    <ul className="explore-bullets">
                      {PORTFOLIO.education.highlights.map((h) => (
                        <li key={h}>
                          <GraduationCap size={14} color={stop.accent} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {stop.id === "skills" && (
                <div className="panel-stack">
                  <h2>Technical Skills &amp; Engineering Stack</h2>
                  <div className="explore-grid-2">
                    {PORTFOLIO.skills.map((grp) => (
                      <div key={grp.id} className="glass-subcard">
                        <strong>
                          <Code2 size={15} color={stop.accent} /> {grp.title}
                        </strong>
                        <div className="glass-chips">
                          {grp.items.map((tech) => (
                            <span key={tech} className="glass-chip">{tech}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stop.id === "internships" && (
                <div className="panel-stack">
                  <h2>Internships &amp; Campus Ambassadorships</h2>
                  {PORTFOLIO.experiences.map((e) => (
                    <div key={e.id} className="glass-subcard">
                      <div className="subcard-head">
                        <strong><Briefcase size={14} color={stop.accent} /> {e.organization} — {e.role}</strong>
                        <span className="tag-badge">{e.status}</span>
                      </div>
                      <ul className="explore-bullets">
                        {e.responsibilities.map((r) => (
                          <li key={r}><Check size={13} color={stop.accent} /><span>{r}</span></li>
                        ))}
                      </ul>
                      <small className="explore-muted">{e.verificationNote}</small>
                    </div>
                  ))}
                  <div className="explore-grid-2">
                    {PORTFOLIO.leadership.map((l) => (
                      <div key={l.id} className="glass-subcard">
                        <div className="subcard-head">
                          <strong><Users size={14} color={stop.accent} /> {l.role}</strong>
                          <span className="tag-badge">{l.status}</span>
                        </div>
                        <p className="explore-copy">{l.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stop.id === "projects" && (() => {
                const activeProj = PORTFOLIO.projects[projIdx] || PORTFOLIO.projects[0];
                return (
                  <div className="panel-stack">
                    <h2>Projects Portfolio</h2>
                    <div className="proj-tabs-row">
                      {PORTFOLIO.projects.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`proj-pill ${projIdx === idx ? "active" : ""}`}
                          onClick={() => setProjIdx(idx)}
                        >
                          {p.title}{p.featured ? " ★" : ""}
                        </button>
                      ))}
                    </div>

                    <div className="glass-subcard" style={{ borderColor: activeProj.color }}>
                      <div className="subcard-head">
                        <h3>{activeProj.title}</h3>
                        <span className="tag-badge">{activeProj.status}</span>
                      </div>
                      <p className="explore-copy">{activeProj.description}</p>
                      <div className="glass-chips">
                        {activeProj.technologies.map((t) => (
                          <span key={t} className="glass-chip">{t}</span>
                        ))}
                      </div>
                      <ul className="explore-bullets">
                        {activeProj.features.map((f) => (
                          <li key={f}><Check size={13} color={activeProj.color} /><span>{f}</span></li>
                        ))}
                      </ul>

                      {activeProj.modules && (
                        <div className="dincharya-box">
                          <strong><Smartphone size={14} /> React Native + Gemini AI Studio Modules:</strong>
                          <div className="proj-tabs-row" style={{ marginTop: 8 }}>
                            {activeProj.modules.map((m, i) => (
                              <button
                                key={m.id}
                                type="button"
                                className={`proj-pill ${dinTab === i ? "active" : ""}`}
                                onClick={() => setDinTab(i)}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>
                          <p className="explore-copy" style={{ marginTop: 8 }}>
                            {activeProj.modules[dinTab]?.summary}
                          </p>
                        </div>
                      )}

                      {activeProj.wipFeatures && (
                        <small style={{ color: "#fbbf24" }}>
                          WIP Modules: {activeProj.wipFeatures.join(" · ")}
                        </small>
                      )}
                      <small className="explore-muted">{activeProj.note}</small>
                    </div>
                  </div>
                );
              })()}

              {stop.id === "certifications" && (
                <div className="panel-stack">
                  <h2>Certifications &amp; Learning Tracks</h2>
                  <div className="proj-tabs-row">
                    {(["all", "completed", "ongoing", "platforms"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        className={`proj-pill ${certTab === k ? "active" : ""}`}
                        onClick={() => setCertTab(k)}
                      >
                        {k.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  {(certTab === "all" || certTab === "completed") && (
                    <div className="glass-subcard">
                      <strong><Award size={14} color={stop.accent} /> Issued Certifications Vault</strong>
                      <p className="explore-copy">
                        No certificate PDF/images bundled yet in workspace assets — verified credentials upload cleanly here once provided.
                      </p>
                    </div>
                  )}
                  {(certTab === "all" || certTab === "ongoing") && (
                    <div className="explore-grid-2">
                      {PORTFOLIO.certifications.ongoing.map((c) => (
                        <div key={c.id} className="glass-subcard">
                          <strong>{c.course}</strong>
                          <span className="explore-muted">{c.issuer} · {c.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {(certTab === "all" || certTab === "platforms") && (
                    <div className="explore-grid-2">
                      {PORTFOLIO.certifications.platforms.map((p) => (
                        <div key={p.id} className="glass-subcard">
                          <strong>{p.name}</strong>
                          <span className="explore-muted">{p.focus}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {stop.id === "achievements" && (
                <div className="panel-stack">
                  <h2>Verified Achievements &amp; Vision</h2>
                  <div className="explore-grid-2">
                    {PORTFOLIO.achievements.map((a) => (
                      <div key={a.id} className="glass-subcard">
                        <strong><Trophy size={14} color={stop.accent} /> {a.title}</strong>
                        <p className="explore-copy">{a.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="explore-grid-3">
                    {PORTFOLIO.vision.map((v) => (
                      <div key={v.id} className="glass-subcard">
                        <span className="explore-accent-line" style={{ fontSize: 11 }}>{v.horizon}</span>
                        <strong>{v.title}</strong>
                        <p className="explore-copy">{v.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stop.id === "contact" && (
                <div className="explore-two-col">
                  <div className="panel-stack">
                    <h2>Connect With Raj Bisen</h2>
                    <a href={PORTFOLIO.profile.linkedin} target="_blank" rel="noreferrer" className="contact-row-card">
                      <Linkedin size={16} color="#38bdf8" />
                      <span>linkedin.com/in/raj-bisen6266</span>
                      <ArrowUpRight size={14} />
                    </a>
                    <a href={PORTFOLIO.profile.github} target="_blank" rel="noreferrer" className="contact-row-card">
                      <Github size={16} color="#f59e0b" />
                      <span>github.com/rajbisen804-tech</span>
                      <ArrowUpRight size={14} />
                    </a>
                    <div className="contact-row-card">
                      <Mail size={16} color="#a78bfa" />
                      <span>
                        {PORTFOLIO.profile.emailConfirmed
                          ? PORTFOLIO.profile.emailPlaceholder
                          : "Confirm real email in portfolio.ts"}
                      </span>
                    </div>
                    <button type="button" className="glass-btn primary" onClick={onOpenResume}>
                      <FileText size={14} /> View / Print Resume PDF
                    </button>
                  </div>

                  <form className="glass-subcard" onSubmit={handleSubmit} noValidate>
                    <label htmlFor={`${uid}-n`}>Name</label>
                    <input
                      id={`${uid}-n`}
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    {errors.name && <small className="err-msg">{errors.name}</small>}

                    <label htmlFor={`${uid}-e`}>Email</label>
                    <input
                      id={`${uid}-e`}
                      type="email"
                      placeholder="you@domain.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                    {errors.email && <small className="err-msg">{errors.email}</small>}

                    <label htmlFor={`${uid}-m`}>Message</label>
                    <textarea
                      id={`${uid}-m`}
                      rows={3}
                      placeholder="Share role or inquiry details..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                    {errors.message && <small className="err-msg">{errors.message}</small>}

                    <button type="submit" className="glass-btn primary">
                      <Send size={13} /> Prepare Message
                    </button>
                    {sent && (
                      <div className="sent-box">
                        <strong>Draft Validated!</strong>
                        <button type="button" className="glass-btn" onClick={handleCopy}>
                          <Copy size={12} /> {copied ? "Copied!" : "Copy Summary"}
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              )}
            </div>

            <div className="explore-footer">
              <button type="button" className="glass-btn" onClick={closeExploreModal}>
                <ArrowLeft size={14} /> {started ? "Back to Journey [ESC]" : "Back to Welcome [ESC]"}
              </button>
              <button
                type="button"
                className="glass-btn primary"
                onClick={() => driveToStopIndex(nextIdx)}
              >
                <span>Next Destination: {HIGHWAY_STOPS[nextIdx].stopNum} · {HIGHWAY_STOPS[nextIdx].label}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
