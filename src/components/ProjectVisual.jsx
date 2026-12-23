import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Accessibility,
  BookOpen,
  CheckSquare,
  Layers,
  Leaf,
  Mic,
  Search,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sprout,
  Wallet,
} from "lucide-react";

export default function ProjectVisual({ project }) {
  const [activeModIdx, setActiveModIdx] = useState(0);

  if (project.theme === "drishti") {
    return (
      <div
        style={{
          height: "100%",
          padding: 24,
          background:
            "radial-gradient(circle at 80% 20%, rgba(124,86,196,0.3), transparent 55%), rgba(16,12,28,0.88)",
          display: "grid",
          gridTemplateColumns: "1.05fr 0.95fr",
          gap: 16,
          alignItems: "center",
        }}
      >
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#DDD6FE", fontSize: 11, fontWeight: 600 }}>
            <Accessibility size={14} />
            <span>VOICE &amp; KEYBOARD FIRST</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: "#fff", lineHeight: 1.2 }}>
            Accessible Exam Interface
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["Screen Reader", "Keyboard Nav", "Voice Prompt"].map((item) => (
              <span
                key={item}
                style={{
                  fontSize: 10,
                  padding: "4px 8px",
                  borderRadius: 6,
                  border: "1px solid rgba(167,139,250,0.45)",
                  color: "#F3E8FF",
                  background: "rgba(124,86,196,0.22)",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
        <div
          style={{
            background: "rgba(12,10,20,0.85)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 12,
            padding: 16,
            display: "grid",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#d4d4d8" }}>
            <span>AUDIO PROMPT</span>
            <Mic size={13} color="#C4B5FD" />
          </div>
          <div style={{ height: 46, borderRadius: 8, background: "rgba(124,86,196,0.16)", border: "1px solid rgba(167,139,250,0.34)", display: "flex", alignItems: "center", gap: 4, padding: "0 10px" }}>
            {[12, 26, 18, 30, 14, 24, 20, 12].map((h, i) => (
              <motion.span
                key={i}
                animate={{ scaleY: [0.55, 1.15, 0.65] }}
                transition={{ duration: 1.05 + i * 0.14, repeat: Infinity, ease: "easeInOut" }}
                style={{ flex: 1, height: h, borderRadius: 2, background: i % 2 === 0 ? "#A78BFA" : "#FFFFFF", transformOrigin: "center" }}
              />
            ))}
          </div>
          <div style={{ fontSize: 11, color: "#d4d4d8" }}>
            Tab · Enter · Speech Rate Controls
          </div>
        </div>
      </div>
    );
  }

  if (project.theme === "agri") {
    return (
      <div
        style={{
          height: "100%",
          padding: 24,
          background:
            "radial-gradient(circle at 20% 20%, rgba(18,116,117,0.32), transparent 55%), rgba(9,20,22,0.88)",
          display: "grid",
          gap: 14,
          alignContent: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#5EEAD4", fontSize: 11, fontWeight: 600 }}>
          <Leaf size={14} />
          <span>PRECISION AGRICULTURE WORKFLOW</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            ["Crop Advisor", "Soil & climate based crop suggestions"],
            ["Fertilizer Plan", "Balanced dosage optimization"],
            ["Disease Scan", "AI leaf symptom identification"],
          ].map(([title, sub]) => (
            <div
              key={title}
              style={{
                background: "#131715",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10,
                padding: 13,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "#fff" }}>{title}</div>
              <div style={{ fontSize: 10.5, color: "#a1a1aa", marginTop: 6, lineHeight: 1.45 }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (project.theme === "gramyashri") {
    return (
      <div
        style={{
          height: "100%",
          padding: 24,
          background:
            "radial-gradient(circle at 75% 25%, rgba(182,90,56,0.28), transparent 55%), rgba(22,13,10,0.88)",
          display: "grid",
          gap: 14,
          alignContent: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#FDBA94", fontSize: 11, fontWeight: 600 }}>
          <Sprout size={14} />
          <span>RAG CROP DOCTOR ARCHITECTURE</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr auto 1fr", gap: 8, alignItems: "center" }}>
          {[
            ["Farmer Query", Search],
            null,
            ["RAG Retrieval", BookOpen],
            null,
            ["Crop Guidance", Sprout],
          ].map((item, idx) =>
            item === null ? (
              <motion.span
                key={idx}
                animate={{ x: [-2, 4, -2], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ color: "#F59E6C", fontSize: 15, display: "inline-block" }}
              >
                →
              </motion.span>
            ) : (
              <div
                key={item[0]}
                style={{
                  background: "rgba(30,18,14,0.86)",
                  border: "1px solid rgba(253,186,148,0.34)",
                  borderRadius: 10,
                  padding: "14px 10px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>{item[0]}</div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  if (project.theme === "dincharya") {
    const modules = project.modules || [];
    const active = modules[activeModIdx] || modules[0];
    const icons = [CheckSquare, Wallet, BookOpen, Smartphone];

    return (
      <div
        style={{
          height: "100%",
          padding: 24,
          background:
            "radial-gradient(circle at 80% 15%, rgba(218,162,24,0.28), transparent 50%), radial-gradient(circle at 15% 85%, rgba(182,90,56,0.16), transparent 50%), rgba(22,18,9,0.9)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 11.5, fontWeight: 600, color: "#FDE68A" }}>
            <Smartphone size={15} />
            <span>DINCHARYA · REACT NATIVE + GEMINI AI STUDIO</span>
          </div>
          <span style={{ fontSize: 10.5, color: "#d4d4d8" }}>Interactive Module Preview</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
          {modules.map((mod, idx) => {
            const Icon = icons[idx] || CheckSquare;
            const isSelected = idx === activeModIdx;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveModIdx(idx);
                }}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: isSelected
                    ? "1px solid rgba(250,204,21,0.7)"
                    : "1px solid rgba(255,255,255,0.12)",
                  background: isSelected
                    ? "rgba(218,162,24,0.22)"
                    : "rgba(18,15,8,0.88)",
                  transition: "border-color 0.2s ease, background 0.2s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: isSelected ? "#ffffff" : "#d4d4d8", fontSize: 12.5, fontWeight: 600 }}>
                  <Icon size={14} color={isSelected ? "#FCD34D" : "#a1a1aa"} />
                  <span>{mod.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {active && (
          <div
            style={{
              background: "rgba(16,13,7,0.88)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 10,
              padding: "12px 14px",
            }}
          >
            <div style={{ fontSize: 11, color: "#FCD34D", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              {active.label}
            </div>
            <div style={{ fontSize: 13, color: "#e4e4e7", marginTop: 4 }}>
              {active.summary}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (project.theme === "alphastore") {
    return (
      <div
        style={{
          height: "100%",
          padding: 24,
          background:
            "radial-gradient(circle at 25% 25%, rgba(124,86,196,0.24), transparent 55%), rgba(14,12,24,0.88)",
          display: "grid",
          gap: 14,
          alignContent: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#DDD6FE", fontSize: 11, fontWeight: 600 }}>
          <ShoppingBag size={14} />
          <span>ALPHASTORE · REACT &amp; VITE FRONTEND</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: "rgba(18,15,28,0.86)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 14 }}>
            <Layers size={15} color="#A78BFA" />
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "#fff", marginTop: 8 }}>Modular Catalog UI</div>
            <div style={{ fontSize: 10.5, color: "#d4d4d8", marginTop: 4 }}>
              Reusable React product grid &amp; storefront navigation
            </div>
          </div>
          <div style={{ background: "rgba(18,15,28,0.86)", border: "1px solid rgba(167,139,250,0.34)", borderRadius: 10, padding: 14 }}>
            <ShoppingBag size={15} color="#FDE68A" />
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "#fff", marginTop: 8 }}>Responsive Storefront</div>
            <div style={{ fontSize: 10.5, color: "#d4d4d8", marginTop: 4 }}>
              Fast Vite bundling &amp; interactive cart flow
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100%",
        padding: 24,
        background:
          "radial-gradient(circle at 75% 25%, rgba(245,158,11,0.14), transparent 55%), #0f0d0c",
        display: "grid",
        gap: 14,
        alignContent: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fcd34d", fontSize: 11, fontWeight: 600 }}>
        <ShieldAlert size={14} />
        <span>SAFETY CONCEPT · WORK IN PROGRESS</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ background: "#171412", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 13 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>Designed Flow</div>
          <div style={{ fontSize: 10.5, color: "#a1a1aa", marginTop: 5 }}>
            Trusted contacts &amp; emergency SOS UX concept
          </div>
        </div>
        <div style={{ background: "#171412", border: "1px dashed rgba(245,158,11,0.45)", borderRadius: 10, padding: 13 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#fde68a" }}>In Progress</div>
          <div style={{ fontSize: 10.5, color: "#a1a1aa", marginTop: 5 }}>
            Live safety monitoring &amp; dispatch backend
          </div>
        </div>
      </div>
    </div>
  );
}
