import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Send,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  ABOUT_INFO,
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  LEADERSHIP_PROGRAMS,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
  VISION_GOALS,
  getDynamicSemesterStatus,
} from "../../data/portfolioData";
import { CHECKPOINTS } from "../../game/routeCheckpoints";
import ProjectVisual from "../ProjectVisual";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function DestinationDetailModal({
  checkpoint,
  initialFocusProjectId = null,
  onBackToRoad,
  onNavigateStop,
  onOpenProject,
  onOpenResume,
}) {
  const uid = useId();
  const bodyRef = useRef(null);
  const [skillFilter, setSkillFilter] = useState("all");
  const [dincharyaTab, setDincharyaTab] = useState(0);
  const [certTab, setCertTab] = useState("all");
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Internship / AI Opportunity",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const semesterStatus = useMemo(() => getDynamicSemesterStatus(), []);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return undefined;
    el.scrollTop = 0;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".dest-anim-item", {
        y: 22,
        opacity: 0,
        duration: 0.45,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);

    return () => ctx.revert();
  }, [checkpoint?.id]);

  // If clicked straight on a 3D roadside building, open that project modal smoothly
  useEffect(() => {
    if (checkpoint?.id === "projects" && initialFocusProjectId) {
      const target = PROJECTS.find((p) => p.id === initialFocusProjectId);
      if (target) onOpenProject?.(target);
    }
  }, [checkpoint?.id, initialFocusProjectId, onOpenProject]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onBackToRoad();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onBackToRoad]);

  if (!checkpoint) return null;

  const currentIdx = CHECKPOINTS.findIndex((c) => c.id === checkpoint.id);
  const prevCp = currentIdx > 0 ? CHECKPOINTS[currentIdx - 1] : null;
  const nextCp =
    currentIdx < CHECKPOINTS.length - 1 ? CHECKPOINTS[currentIdx + 1] : null;

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const nextErr = {};
    if (form.name.trim().length < 2) nextErr.name = "Please enter your name.";
    if (!EMAIL_RE.test(form.email.trim())) nextErr.email = "Please enter a valid email.";
    if (form.message.trim().length < 12)
      nextErr.message = "Please include at least 12 characters.";
    setErrors(nextErr);
    if (Object.keys(nextErr).length === 0) setSubmitted(true);
  };

  const handleCopySummary = async () => {
    const text = `To: ${PROFILE.name}\nFrom: ${form.name} (${form.email})\nTopic: ${form.topic}\n\n${form.message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  const renderDestinationBody = () => {
    switch (checkpoint.id) {
      case "start":
        return (
          <div className="dest-section-grid dest-start-layout">
            <div className="dest-anim-item dest-portrait-card">
              <div className="dest-portrait-frame">
                <img src={PROFILE.photo} alt="Portrait of Raj Bisen" />
              </div>
              <div className="dest-portrait-caption">
                <strong>{PROFILE.name}</strong>
                <span>{PROFILE.location}</span>
              </div>
            </div>

            <div className="dest-anim-item dest-copy-column">
              <span className="dest-kicker">STOP 01 · ORIGIN GARAGE</span>
              <h2 className="dest-heading">Hello, I&apos;m Raj Bisen.</h2>
              <p className="dest-role-line">{PROFILE.role}</p>

              <div className="dest-paragraphs">
                {ABOUT_INFO.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="dest-mini-facts">
                <div className="dest-mini-card">
                  <span>EDUCATION</span>
                  <strong>{ABOUT_INFO.educationSummary}</strong>
                </div>
                <div className="dest-mini-card">
                  <span>AMBASSADOR ROLES</span>
                  <strong>{ABOUT_INFO.ambassadorSummary}</strong>
                </div>
              </div>

              <div className="dest-cta-row">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="dest-btn primary"
                >
                  <Linkedin size={15} />
                  <span>LinkedIn Profile</span>
                  <ArrowUpRight size={14} />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="dest-btn ghost"
                >
                  <Github size={15} />
                  <span>GitHub</span>
                  <ArrowUpRight size={14} />
                </a>
                <button
                  type="button"
                  className="dest-btn ghost"
                  onClick={onOpenResume}
                >
                  <FileText size={15} />
                  <span>Resume Summary</span>
                </button>
              </div>
            </div>
          </div>
        );

      case "education": {
        const edu = EDUCATION[0];
        const sems = [1, 2, 3, 4, 5, 6, 7, 8];
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 02 · UNIVERSITY MILEPOST</span>
              <h2 className="dest-heading">{edu.institution}</h2>
              <p className="dest-role-line">
                {edu.degree} — {edu.specialization}
              </p>
            </div>

            <div className="dest-anim-item dest-edu-telemetry">
              <div className="edu-top-badges">
                <span className="dest-pill highlight">
                  <GraduationCap size={14} />
                  <span>{semesterStatus.currentPhaseLabel}</span>
                </span>
                <span className="dest-pill">
                  <span>Batch {semesterStatus.batch} · {edu.expectedGraduation}</span>
                </span>
              </div>

              {/* Dynamic 8-Semester Progress Bar */}
              <div className="sem-grid" aria-label="Dynamic B.Tech Semester Progression">
                {sems.map((num) => {
                  const done = num <= semesterStatus.completedSemesters;
                  const upcoming = num === semesterStatus.currentSemesterNumber;
                  return (
                    <div
                      key={num}
                      className={`sem-cell ${done ? "done" : ""} ${
                        upcoming ? "upcoming" : ""
                      }`}
                    >
                      <strong>SEM 0{num}</strong>
                      <small>
                        {done ? "Completed" : upcoming ? "Next / Prep" : "Planned"}
                      </small>
                    </div>
                  );
                })}
              </div>

              <ul className="dest-bullet-list">
                {edu.highlights.map((h) => (
                  <li key={h}>
                    <CheckCircle2 size={15} color={checkpoint.accent} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      }

      case "skills": {
        const filtered =
          skillFilter === "all"
            ? SKILL_CATEGORIES
            : SKILL_CATEGORIES.filter((c) => c.id === skillFilter);

        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 03 · ENGINEERING GARAGE</span>
              <h2 className="dest-heading">Technical Stack &amp; Capabilities</h2>
              <p className="dest-role-line">
                Python, Machine Learning, Deep Learning, Generative AI, RAG, React, React Native,
                JavaScript, Flask, FastAPI, SQL, GitHub &amp; API Integration.
              </p>
            </div>

            <div className="dest-anim-item dest-filter-bar" role="tablist">
              {[
                ["all", "All Technologies"],
                ["ai-ml", "AI / ML & GenAI"],
                ["web-mobile", "Web, React Native & APIs"],
                ["programming-db", "Python & Databases"],
                ["tools", "Dev Tools"],
              ].map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={skillFilter === id}
                  className={`dest-filter-btn ${skillFilter === id ? "active" : ""}`}
                  onClick={() => setSkillFilter(id)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="dest-cards-grid cols-2">
              {filtered.map((group) => (
                <div key={group.id} className="dest-anim-item dest-panel-card">
                  <div className="dest-panel-head">
                    <Code2 size={16} color={checkpoint.accent} />
                    <h3>{group.title}</h3>
                  </div>
                  <div className="dest-chip-wrap">
                    {group.items.map((tech) => (
                      <span key={tech} className="dest-tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "projects": {
        const dincharya = PROJECTS.find((p) => p.id === "dincharya");
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 04 · 3D PROJECTS CITY</span>
              <h2 className="dest-heading">Projects &amp; Special Mobile Flagship</h2>
              <p className="dest-role-line">
                Explore each production prototype and interactive mobile architecture.
              </p>
            </div>

            {/* Special Featured Destination: DINCHARYA */}
            {dincharya && (
              <div className="dest-anim-item dincharya-spotlight">
                <div className="spotlight-left">
                  <div className="spotlight-badge">
                    <Smartphone size={14} />
                    <span>SPECIAL PROJECT DESTINATION · REACT NATIVE + GEMINI AI STUDIO</span>
                  </div>
                  <h3>DINCHARYA — Personal Management System</h3>
                  <p>{dincharya.description}</p>
                  <div className="dest-chip-wrap">
                    {dincharya.technologies.map((t) => (
                      <span key={t} className="dest-tech-chip gold">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <button
                      type="button"
                      className="dest-btn primary"
                      onClick={() => onOpenProject(dincharya)}
                    >
                      <Layers size={14} />
                      <span>Inspect Full Dincharya Architecture</span>
                    </button>
                  </div>
                </div>

                <div className="spotlight-modules">
                  <div className="module-tabs">
                    {(dincharya.modules || []).map((mod, idx) => (
                      <button
                        key={mod.id}
                        type="button"
                        className={`module-tab ${dincharyaTab === idx ? "active" : ""}`}
                        onClick={() => setDincharyaTab(idx)}
                      >
                        {mod.label}
                      </button>
                    ))}
                  </div>
                  {dincharya.modules?.[dincharyaTab] && (
                    <div className="module-preview-box">
                      <strong>{dincharya.modules[dincharyaTab].label}</strong>
                      <p>{dincharya.modules[dincharyaTab].summary}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Complete Interactive Project Cards Grid */}
            <div className="dest-cards-grid cols-2">
              {PROJECTS.map((proj) => (
                <article
                  key={proj.id}
                  className="dest-anim-item dest-project-card"
                  style={{ "--proj-accent": proj.buildingColor }}
                  onClick={() => onOpenProject(proj)}
                >
                  <div className="dest-project-visual">
                    <ProjectVisual project={proj} />
                  </div>
                  <div className="dest-project-body">
                    <div className="dest-project-meta">
                      <span>PROJECT {proj.number}</span>
                      <span className="dest-pill">{proj.status}</span>
                    </div>
                    <h3>{proj.title}</h3>
                    <p>{proj.description}</p>
                    <div className="dest-chip-wrap">
                      {proj.technologies.map((tech) => (
                        <span key={tech} className="dest-tech-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                    <button type="button" className="dest-open-proj-btn">
                      <span>Inspect Project Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      }

      case "internships":
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 05 · INTERNSHIP TERMINAL</span>
              <h2 className="dest-heading">Internship Hub &amp; Industry Exposure</h2>
              <p className="dest-role-line">
                Transparent verified status across IBM BharatCares, CodeAlpha, and AlphaStore.
              </p>
            </div>

            <div className="dest-stack">
              {EXPERIENCES.map((exp) => (
                <article key={exp.id} className="dest-anim-item dest-panel-card">
                  <div className="exp-row-head">
                    <div>
                      <span className="dest-mini-org">
                        <Briefcase size={13} /> {exp.organization}
                      </span>
                      <h3>{exp.role}</h3>
                    </div>
                    <span className="dest-pill highlight">{exp.status}</span>
                  </div>
                  <ul className="dest-bullet-list">
                    {exp.responsibilities.map((r) => (
                      <li key={r}>
                        <Check size={14} color={checkpoint.accent} />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="dest-chip-wrap">
                    {exp.skills.map((s) => (
                      <span key={s} className="dest-tech-chip">
                        {s}
                      </span>
                    ))}
                  </div>
                  <small className="dest-footnote">{exp.verificationNote}</small>
                </article>
              ))}
            </div>
          </div>
        );

      case "ambassador":
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 06 · AMBASSADOR PLAZA</span>
              <h2 className="dest-heading">Campus Ambassador Selections</h2>
              <p className="dest-role-line">
                Verified student leadership roles driving civic tech and campus innovation.
              </p>
            </div>

            <div className="dest-cards-grid cols-2">
              {LEADERSHIP_PROGRAMS.map((item) => (
                <article key={item.id} className="dest-anim-item dest-panel-card">
                  <div className="exp-row-head">
                    <div>
                      <span className="dest-mini-org">
                        <Users size={13} /> {item.organization}
                      </span>
                      <h3>{item.role}</h3>
                    </div>
                    <span className="dest-pill highlight">
                      <Award size={12} /> {item.status}
                    </span>
                  </div>
                  <p className="dest-body-p">{item.description}</p>
                  <small className="dest-footnote">{item.note}</small>
                </article>
              ))}
            </div>
          </div>
        );

      case "certifications":
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 07 · CREDENTIAL VAULT</span>
              <h2 className="dest-heading">Certifications &amp; Learning Tracks</h2>
              <p className="dest-role-line">
                Transparent separation between verified uploaded certificates, active tracks, and learning platforms.
              </p>
            </div>

            <div className="dest-anim-item dest-filter-bar" role="tablist">
              {[
                ["all", "All Categories"],
                ["completed", "Issued Certificates"],
                ["ongoing", "Ongoing Courses"],
                ["platforms", "Platforms"],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={certTab === k}
                  className={`dest-filter-btn ${certTab === k ? "active" : ""}`}
                  onClick={() => setCertTab(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {(certTab === "all" || certTab === "completed") && (
              <div className="dest-anim-item dest-panel-card">
                <div className="exp-row-head">
                  <h3>Completed Certificate Vault</h3>
                  <span className="dest-pill">Pending Upload</span>
                </div>
                <p className="dest-body-p">
                  No issued PDF/image certificates are currently stored inside repository assets.
                  Verified certificates with completion date &amp; credential verification URLs can be mounted directly into this vault when provided.
                </p>
              </div>
            )}

            {(certTab === "all" || certTab === "ongoing") && (
              <div className="dest-cards-grid cols-2">
                {CERTIFICATIONS.ongoing.map((c) => (
                  <div key={c.id} className="dest-anim-item dest-panel-card">
                    <span className="dest-mini-org">{c.issuer}</span>
                    <h3>{c.course}</h3>
                    <span className="dest-pill highlight">{c.status} · {c.date}</span>
                  </div>
                ))}
              </div>
            )}

            {(certTab === "all" || certTab === "platforms") && (
              <div className="dest-cards-grid cols-2">
                {CERTIFICATIONS.platforms.map((p) => (
                  <div key={p.id} className="dest-anim-item dest-panel-card">
                    <span className="dest-mini-org">
                      <BookOpen size={13} /> Platform
                    </span>
                    <h3>{p.name}</h3>
                    <p className="dest-body-p">{p.focus}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "achievements":
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 08 · MILESTONE ARENA</span>
              <h2 className="dest-heading">Verified Achievements &amp; Selection Highlights</h2>
            </div>

            <div className="dest-cards-grid cols-2">
              {ACHIEVEMENTS.map((a) => (
                <article key={a.id} className="dest-anim-item dest-panel-card">
                  <span className="dest-mini-org">
                    <Trophy size={13} color={checkpoint.accent} /> {a.category}
                  </span>
                  <h3>{a.title}</h3>
                  <p className="dest-body-p">{a.description}</p>
                </article>
              ))}
            </div>
          </div>
        );

      case "future":
        return (
          <div className="dest-stack">
            <div className="dest-anim-item dest-hero-header">
              <span className="dest-kicker">STOP 09 · SUMMIT OVERLOOK</span>
              <h2 className="dest-heading">Future Destination &amp; Career Horizon</h2>
              <p className="dest-role-line">
                Focused road ahead toward 2028 graduation — building impactful AI &amp; software systems.
              </p>
            </div>

            <div className="dest-cards-grid cols-3">
              {VISION_GOALS.map((g) => (
                <article key={g.id} className="dest-anim-item dest-panel-card">
                  <span className="dest-mini-org">
                    <Compass size={13} color={checkpoint.accent} /> {g.horizon}
                  </span>
                  <h3>{g.title}</h3>
                  <p className="dest-body-p">{g.description}</p>
                </article>
              ))}
            </div>
          </div>
        );

      case "connect":
        return (
          <div className="dest-section-grid dest-connect-layout">
            <div className="dest-anim-item dest-stack">
              <span className="dest-kicker">STOP 10 · FINAL TERMINUS</span>
              <h2 className="dest-heading">Let&apos;s Build Something Meaningful.</h2>
              <p className="dest-body-p">
                Thank you for driving through my career journey! Reach out for AI/ML internships,
                React Native / Full-Stack engineering roles, hackathons, or collaborative projects.
              </p>

              <div className="dest-stack">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="dest-link-tile"
                >
                  <div>
                    <Linkedin size={18} color="#38bdf8" />
                    <div>
                      <span>LinkedIn</span>
                      <strong>linkedin.com/in/raj-bisen6266</strong>
                    </div>
                  </div>
                  <ArrowUpRight size={16} />
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="dest-link-tile"
                >
                  <div>
                    <Github size={18} color="#e5af28" />
                    <div>
                      <span>GitHub</span>
                      <strong>github.com/rajbisen804-tech</strong>
                    </div>
                  </div>
                  <ArrowUpRight size={16} />
                </a>

                <div className="dest-link-tile">
                  <div>
                    <Mail size={18} color="#a78bfa" />
                    <div>
                      <span>Direct Email</span>
                      <strong>
                        {PROFILE.emailConfirmed
                          ? PROFILE.emailPlaceholder
                          : "Confirm preferred email in portfolioData.js"}
                      </strong>
                    </div>
                  </div>
                  <span className="dest-pill">Editable</span>
                </div>
              </div>

              <div className="dest-cta-row">
                <button
                  type="button"
                  className="dest-btn primary"
                  onClick={onOpenResume}
                >
                  <FileText size={15} />
                  <span>Open / Print Resume PDF</span>
                </button>
              </div>
            </div>

            <form
              className="dest-anim-item dest-contact-form"
              onSubmit={handleContactSubmit}
              noValidate
            >
              <div className="form-row-two">
                <div className="field-group">
                  <label htmlFor={`${uid}-name`}>Your Name</label>
                  <input
                    id={`${uid}-name`}
                    className="field-input"
                    type="text"
                    placeholder="Recruiter or collaborator name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="field-group">
                  <label htmlFor={`${uid}-email`}>Email Address</label>
                  <input
                    id={`${uid}-email`}
                    className="field-input"
                    type="email"
                    placeholder="name@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
              </div>

              <div className="field-group">
                <label htmlFor={`${uid}-topic`}>Subject</label>
                <select
                  id={`${uid}-topic`}
                  className="field-input"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                >
                  <option>Internship / AI Opportunity</option>
                  <option>Full-Stack / React Native Project</option>
                  <option>Hackathon / Student Collaboration</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor={`${uid}-msg`}>Message</label>
                <textarea
                  id={`${uid}-msg`}
                  className="field-textarea"
                  rows={4}
                  placeholder="Share role details or project idea..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
                {errors.message && <span className="field-error">{errors.message}</span>}
              </div>

              <button type="submit" className="dest-btn primary">
                <Send size={14} />
                <span>Prepare Message</span>
              </button>

              {submitted && (
                <div className="form-success-banner">
                  <strong>Inquiry Draft Validated for {PROFILE.name}</strong>
                  <span>Copy the summary below to send directly or attach via LinkedIn.</span>
                  <button
                    type="button"
                    className="dest-btn ghost"
                    style={{ justifySelf: "start" }}
                    onClick={handleCopySummary}
                  >
                    <Copy size={13} />
                    <span>{copiedSummary ? "Copied Summary!" : "Copy Summary"}</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      className="dest-modal-backdrop"
      style={{ "--dest-accent": checkpoint.accent }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
    >
      <motion.div
        className="dest-modal-shell"
        initial={{ opacity: 0, scale: 0.94, y: 24, filter: "blur(8px)" }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 0.95, y: 18, filter: "blur(5px)" }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={`Stop ${checkpoint.stopNum} — ${checkpoint.label}`}
      >
        <div className="dest-topbar">
          <button
            type="button"
            className="back-to-road-btn"
            onClick={onBackToRoad}
          >
            <ArrowLeft size={15} />
            <span>BACK TO ROAD</span>
          </button>

          <div className="dest-stop-badge">
            <Sparkles size={13} color={checkpoint.accent} />
            <span>
              STOP {checkpoint.stopNum} / 10 · {checkpoint.label}
            </span>
          </div>

          <div className="dest-stepper-pills">
            {CHECKPOINTS.map((cp) => (
              <button
                key={cp.id}
                type="button"
                className={`mini-cp-pill ${cp.id === checkpoint.id ? "active" : ""}`}
                onClick={() => onNavigateStop(cp.id)}
                title={`${cp.stopNum} · ${cp.label}`}
              >
                {cp.stopNum}
              </button>
            ))}
          </div>
        </div>

        <div ref={bodyRef} className="dest-scroll-body">
          {renderDestinationBody()}
        </div>

        <div className="dest-footer">
          <button
            type="button"
            className="back-to-road-btn subtle"
            onClick={onBackToRoad}
          >
            <ArrowLeft size={14} />
            <span>Return to Exact Driving Position</span>
          </button>

          <div className="dest-footer-nav">
            {prevCp && (
              <button
                type="button"
                className="dest-btn ghost"
                onClick={() => onNavigateStop(prevCp.id)}
              >
                <ArrowLeft size={14} />
                <span>Stop {prevCp.stopNum}</span>
              </button>
            )}
            {nextCp && (
              <button
                type="button"
                className="dest-btn primary"
                onClick={() => onNavigateStop(nextCp.id)}
              >
                <span>
                  Drive to Stop {nextCp.stopNum}: {nextCp.label}
                </span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
