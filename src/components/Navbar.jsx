import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { PROFILE } from "../data/portfolioData";
import Magnetic from "./motion/Magnetic";

const PRIMARY_LINKS = [
  { id: "roadmap", index: "00", label: "Highway" },
  { id: "about", index: "01", label: "Profile" },
  { id: "work", index: "02", label: "Work" },
  { id: "experience", index: "03", label: "Journey" },
  { id: "skills", index: "04", label: "Stack" },
  { id: "contact", index: "05", label: "Contact" },
];

const MOBILE_LINKS = [
  { id: "home", label: "Cover Showcase" },
  { id: "roadmap", label: "00 · Highway Roadmap" },
  { id: "about", label: "01 · Profile" },
  { id: "work", label: "02 · Selected Work" },
  { id: "experience", label: "03 · Experience" },
  { id: "leadership", label: "03B · Campus Ambassadors" },
  { id: "education", label: "03C · Education" },
  { id: "skills", label: "04 · Technical Stack" },
  { id: "certifications", label: "04B · Certifications" },
  { id: "achievements", label: "04C · Achievements" },
  { id: "contact", label: "05 · Let's Talk" },
];

function RBLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M7 27V9H14.5C17.8 9 19.6 10.7 19.6 13.4C19.6 15.8 18 17.5 15.1 17.8L19.8 27"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 9H24.2C26.9 9 28.6 10.4 28.6 12.8C28.6 14.9 27.2 16.3 24.9 16.8C27.8 17.2 29.4 18.9 29.4 21.4C29.4 24.4 27.2 26.2 24 26.2H19.5"
        stroke="#E5AF28"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 16.8H24.8"
        stroke="#8B5CF6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Navbar({
  visible = true,
  isScrolled,
  activeNavId,
  onNavigate,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <motion.header
        className={`site-nav${isScrolled ? " scrolled" : ""}${
          visible ? " visible" : " hidden-on-cover"
        }`}
        initial={false}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden={!visible}
      >
        <div className="nav-inner">
          <Magnetic strength={0.2}>
            <a
              href="#home"
              data-magnetic="true"
              className="brand-link"
              onClick={(e) => {
                e.preventDefault();
                handleNav("home");
              }}
            >
              <span className="brand-badge">
                <RBLogo size={20} />
              </span>
              <span>{PROFILE.name}</span>
            </a>
          </Magnetic>

          <nav className="nav-links" aria-label="Primary navigation">
            {PRIMARY_LINKS.map((link) => {
              const isActive = activeNavId === link.id;
              return (
                <Magnetic key={link.id} strength={0.22}>
                  <a
                    href={`#${link.id}`}
                    data-magnetic="true"
                    className={`nav-item-link${isActive ? " active" : ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(link.id);
                    }}
                  >
                    <span>
                      <span className="nav-index-num">{link.index}</span>{" "}
                      {link.label}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="nav-active-underline"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                  </a>
                </Magnetic>
              );
            })}
          </nav>

          <div className="nav-right">
            <Magnetic strength={0.25}>
              <a
                href="#contact"
                data-magnetic="true"
                className="nav-cta"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav("contact");
                }}
              >
                <span>Let&apos;s Talk</span>
                <ArrowUpRight size={14} strokeWidth={1.8} />
              </a>
            </Magnetic>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <button
              type="button"
              className="modal-close"
              style={{ position: "absolute", top: 20, right: 20 }}
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </button>
            {MOBILE_LINKS.map((link, idx) => (
              <motion.a
                key={link.id}
                href={`#${link.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.id);
                }}
              >
                {link.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
