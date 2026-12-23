import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Award, Briefcase, GraduationCap, Users } from "lucide-react";
import {
  EDUCATION,
  EXPERIENCES,
  LEADERSHIP_PROGRAMS,
} from "../data/portfolioData";
import SplitText from "./motion/SplitText";

export default function ExperienceSection({
  experienceRef,
  leadershipRef,
  educationRef,
  inTheater = false,
}) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id={inTheater ? undefined : "experience"}
      ref={experienceRef}
      className="section-block container"
    >
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>03 / Journey &amp; Experience</span>
          </div>
          <h2 className="section-title studio-display-heading">
            <SplitText text="PRACTICAL" mode="words" inView />{" "}
            <span className="studio-accent-gold">EXPERIENCE.</span>
          </h2>
        </div>
        <p className="section-lead">
          Verified record of internship contributions, React &amp; Vite build
          delivery, campus leadership selections, and academic trajectory.
        </p>
      </div>

      {/* Studio Hairline Editorial Ledger Rows */}
      <div className="ledger-list">
        {EXPERIENCES.map((exp, idx) => {
          const toneClass =
            exp.statusTone === "completed"
              ? "teal"
              : exp.statusTone === "offer"
              ? "amber"
              : "purple";

          return (
            <motion.article
              key={exp.id}
              className={`ledger-row ledger-accent-${toneClass}`}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, x: -32, y: 18, filter: "blur(5px)" }
              }
              whileInView={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
              viewport={{ once: false, amount: 0.08 }}
              transition={{
                type: "spring",
                stiffness: 155,
                damping: 22,
                delay: idx * 0.06,
              }}
            >
              <div className="ledger-meta-col">
                <div className="timeline-org">
                  <Briefcase
                    size={12}
                    style={{
                      display: "inline",
                      marginRight: 6,
                      verticalAlign: "-1px",
                    }}
                  />
                  {exp.organization}
                </div>
                <div className="ledger-status-wrap">
                  <span className={`status-badge ${toneClass}`}>
                    {exp.status}
                  </span>
                  <span className="timeline-duration">{exp.duration}</span>
                </div>
              </div>

              <div className="ledger-main-col">
                <h3 className="timeline-role">{exp.role}</h3>
                <ul className="timeline-bullets">
                  {exp.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="tech-pill-row">
                  {exp.skills.map((skill) => (
                    <span key={skill} className="tech-pill">
                      {skill}
                    </span>
                  ))}
                </div>
                <p className="timeline-note">{exp.verificationNote}</p>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Paired Studio Containers: Campus Ambassadors (Teal) | Education (Purple) */}
      <div className="journey-paired-grid">
        <div
          id={inTheater ? undefined : "leadership"}
          ref={leadershipRef}
          className="paired-col studio-panel tone-teal"
        >
          <div className="paired-head">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>03B / Campus Ambassadors</span>
            </div>
            <h3 className="paired-title studio-display-heading">
              STUDENT LEADERSHIP.
            </h3>
          </div>

          <div className="paired-stack">
            {LEADERSHIP_PROGRAMS.map((item, idx) => (
              <motion.article
                key={item.id}
                className="studio-inner-card"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.94, filter: "blur(5px)" }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{
                  type: "spring",
                  stiffness: 155,
                  damping: 22,
                  delay: idx * 0.06,
                }}
              >
                <div className="timeline-top">
                  <div>
                    <div className="timeline-org">
                      <Users
                        size={12}
                        style={{
                          display: "inline",
                          marginRight: 6,
                          verticalAlign: "-1px",
                        }}
                      />
                      {item.organization}
                    </div>
                    <h4 className="timeline-role" style={{ fontSize: 18 }}>
                      {item.role}
                    </h4>
                  </div>
                  <span className="status-badge teal">
                    <Award
                      size={11}
                      style={{
                        display: "inline",
                        marginRight: 5,
                        verticalAlign: "-1px",
                      }}
                    />
                    {item.status}
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: 13.5,
                    color: "rgba(255,255,255,0.84)",
                    lineHeight: 1.62,
                  }}
                >
                  {item.description}
                </p>
                <p className="timeline-note">{item.note}</p>
              </motion.article>
            ))}
          </div>
        </div>

        <div
          id={inTheater ? undefined : "education"}
          ref={educationRef}
          className="paired-col studio-panel tone-purple"
        >
          <div className="paired-head">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>03C / Academic Foundation</span>
            </div>
            <h3 className="paired-title studio-display-heading">
              B.TECH IN AI &amp; ML.
            </h3>
          </div>

          <div className="paired-stack">
            {EDUCATION.map((edu) => (
              <motion.article
                key={edu.id}
                className="studio-inner-card"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.94, filter: "blur(5px)" }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ type: "spring", stiffness: 155, damping: 22 }}
              >
                <div className="timeline-top">
                  <div>
                    <div className="timeline-org">
                      <GraduationCap
                        size={13}
                        style={{
                          display: "inline",
                          marginRight: 6,
                          verticalAlign: "-2px",
                        }}
                      />
                      {edu.specialization}
                    </div>
                    <h4 className="timeline-role" style={{ fontSize: 18.5 }}>
                      {edu.degree}
                    </h4>
                    <p
                      style={{
                        margin: "5px 0 0",
                        fontSize: 13,
                        color: "rgba(255,255,255,0.78)",
                      }}
                    >
                      {edu.institution}
                    </p>
                  </div>

                  <span className="status-badge gold">
                    {edu.expectedGraduation}
                  </span>
                </div>

                <div style={{ fontSize: 13, fontWeight: 500, color: "#fff" }}>
                  {edu.status}
                </div>

                <ul className="timeline-bullets">
                  {edu.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
