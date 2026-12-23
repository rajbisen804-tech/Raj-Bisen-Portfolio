import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Send,
} from "lucide-react";
import { PROFILE } from "../data/portfolioData";
import SplitText from "./motion/SplitText";
import Magnetic from "./motion/Magnetic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection({
  sectionRef,
  onNavigate,
  onOpenResume,
  inTheater = false,
}) {
  const uid = useId();
  const reducedMotion = useReducedMotion();
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Internship Opportunity",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 15) {
      next.message = "Please write a brief message (at least 15 characters).";
    }
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitted(true);
  };

  const handleCopySummary = async () => {
    const summary = `To: ${PROFILE.name}\nFrom: ${form.name} (${form.email})\nTopic: ${form.topic}\n\n${form.message}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  return (
    <>
      <section id={inTheater ? undefined : "contact"} ref={sectionRef} className="section-block container">
        <motion.div
          className="contact-grid"
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 36, scale: 0.94, filter: "blur(6px)" }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: false, amount: 0.08 }}
          transition={{ type: "spring", stiffness: 150, damping: 20 }}
        >
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>05 / Initiate Dialogue</span>
            </div>
            <h2 className="section-title studio-display-heading" style={{ marginTop: 14 }}>
              <SplitText text="LET'S BUILD" mode="words" inView />{" "}
              <span className="studio-accent-gold">MEANINGFUL WORK.</span>
            </h2>
            <p className="section-lead" style={{ marginTop: 16 }}>
              Open to AI/ML internships, software development roles, hackathons,
              and collaborative student technical initiatives.
            </p>

            <div className="contact-card-stack">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="contact-info-box"
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Github size={18} color="#E5AF28" />
                  <div>
                    <span>GitHub</span>
                    <strong>github.com/rajbisen804-tech</strong>
                  </div>
                </div>
                <ArrowUpRight size={16} color="#a1a1aa" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="contact-info-box"
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Linkedin size={18} color="#4FD1C5" />
                  <div>
                    <span>LinkedIn</span>
                    <strong>linkedin.com/in/raj-bisen6266</strong>
                  </div>
                </div>
                <ArrowUpRight size={16} color="#a1a1aa" />
              </a>

              <div className="contact-info-box">
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Mail size={18} color="#A78BFA" />
                  <div>
                    <span>Email Contact</span>
                    <strong>
                      {PROFILE.emailConfirmed
                        ? PROFILE.emailPlaceholder
                        : "Confirm real email in portfolioData.js"}
                    </strong>
                  </div>
                </div>
                <span className="status-badge">Editable</span>
              </div>

              <div style={{ marginTop: 6, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Magnetic strength={0.22}>
                  <button
                    type="button"
                    data-magnetic="true"
                    className="btn-secondary"
                    onClick={onOpenResume}
                  >
                    <FileText size={15} />
                    <span>Download Resume</span>
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-row-two">
              <div className="field-group">
                <label htmlFor={`${uid}-name`}>Your Name</label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  className="field-input"
                  placeholder="Enter your name"
                  value={form.name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                />
                {errors.name && (
                  <span className="field-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor={`${uid}-email`}>Email Address</label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  className="field-input"
                  placeholder="you@domain.com"
                  value={form.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                />
                {errors.email && (
                  <span className="field-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor={`${uid}-topic`}>Subject / Opportunity</label>
              <select
                id={`${uid}-topic`}
                className="field-input"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              >
                <option value="Internship Opportunity">Internship Opportunity</option>
                <option value="AI/ML Collaboration">AI/ML Collaboration</option>
                <option value="Software Development">Software Development</option>
                <option value="Hackathon / Student Program">Hackathon / Student Program</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor={`${uid}-message`}>Message</label>
              <textarea
                id={`${uid}-message`}
                rows={4}
                className="field-input"
                placeholder="Share details about your opportunity, project, or collaboration..."
                value={form.message}
                aria-invalid={Boolean(errors.message)}
                onChange={(e) => {
                  setForm({ ...form, message: e.target.value });
                  if (errors.message) setErrors({ ...errors, message: undefined });
                }}
              />
              {errors.message && (
                <span className="field-error" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              data-magnetic="true"
              className="btn-primary"
              style={{ justifyContent: "center" }}
            >
              <Send size={14} />
              <span>Prepare &amp; Validate Message</span>
            </button>

            {submitted && (
              <div className="form-feedback" role="status">
                <div>
                  Message validated! Because this site is currently a static
                  frontend without a mail backend or confirmed public email, you
                  can copy the formatted message or reach out directly via
                  LinkedIn.
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                    onClick={handleCopySummary}
                  >
                    {copiedSummary ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedSummary ? "Copied" : "Copy Formatted Message"}</span>
                  </button>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                  >
                    <Linkedin size={13} />
                    <span>Message on LinkedIn</span>
                  </a>
                </div>
              </div>
            )}
          </form>
        </motion.div>
      </section>

      {!inTheater && (
        <footer className="site-footer">
          <div className="footer-inner">
            <span>
              © {PROFILE.year} {PROFILE.name} · B.Tech AIML Showcase Portfolio
            </span>
            <button
              type="button"
              className="text-action-btn"
              style={{ fontSize: 12.5, color: "var(--text-secondary)" }}
              onClick={() => onNavigate("home")}
            >
              <span>Return to Showcase</span>
              <ArrowUp size={13} />
            </button>
          </div>
        </footer>
      )}
    </>
  );
}
