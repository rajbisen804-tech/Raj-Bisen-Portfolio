import { Briefcase, Code2, Layers, Mail, User } from "lucide-react";

export const HIGHWAY_VIEWBOX = {
  width: 1320,
  height: 560,
};

export const MAIN_ROAD_PATH =
  "M -30 375 C 120 375, 165 255, 290 255 C 415 255, 445 385, 570 385 C 695 385, 710 250, 835 250 C 960 250, 975 375, 1085 375 C 1175 375, 1215 292, 1345 276";

export const ROUTE_TOTAL_KM = 420;

export const HIGHWAY_STOPS = [
  {
    id: "about",
    number: "01",
    km: 85,
    exitCode: "EXIT 01",
    biome: "VIOLET EXPRESSWAY",
    shortTitle: "About Me",
    badge: "STOP 01 · PROFILE",
    subtitle: "Background, B.Tech AIML & Portrait",
    highlights: ["B.Tech AIML '28", "Creative Builder", "Portrait"],
    progress: 0.215,
    labelSide: "top",
    alignEdge: "center",
    color: "#8B5CF6",
    glowRgba: "rgba(139, 92, 246, 0.34)",
    skyTop: "#110d24",
    skyHorizon: "#291c52",
    toneClass: "stop-purple",
    Icon: User,
  },
  {
    id: "work",
    number: "02",
    km: 175,
    exitCode: "EXIT 02",
    biome: "TEAL COASTAL CAUSEWAY",
    shortTitle: "Selected Work",
    badge: "STOP 02 · 06 PROJECTS",
    subtitle: "Drishti, Agri-Smart AI, Gramyashri, Dincharya",
    highlights: ["06 Real Builds", "AI + RAG + Android", "Live Specs"],
    progress: 0.425,
    labelSide: "bottom",
    alignEdge: "center",
    color: "#14B8A6",
    glowRgba: "rgba(20, 184, 166, 0.32)",
    skyTop: "#091b22",
    skyHorizon: "#123b45",
    toneClass: "stop-teal",
    Icon: Layers,
  },
  {
    id: "experience",
    number: "03",
    km: 265,
    exitCode: "EXIT 03",
    biome: "TERRACOTTA CANYON PASS",
    shortTitle: "Experience & Edu",
    badge: "STOP 03 · JOURNEY",
    subtitle: "CodeAlpha, AlphaStore, IBM, MyGov & Unstop",
    highlights: ["Internships", "Campus Crew", "Academic Track"],
    progress: 0.625,
    labelSide: "top",
    alignEdge: "center",
    color: "#E07A5F",
    glowRgba: "rgba(224, 122, 95, 0.34)",
    skyTop: "#201113",
    skyHorizon: "#46231d",
    toneClass: "stop-terracotta",
    Icon: Briefcase,
  },
  {
    id: "skills",
    number: "04",
    km: 345,
    exitCode: "EXIT 04",
    biome: "AMBER SUMMIT RIDGE",
    shortTitle: "Stack & Learning",
    badge: "STOP 04 · SKILLS",
    subtitle: "Python, React, FastAPI, RAG, Certs & Honors",
    highlights: ["5 Tech Groups", "Certifications", "Honors"],
    progress: 0.815,
    labelSide: "bottom",
    alignEdge: "center",
    color: "#E5AF28",
    glowRgba: "rgba(229, 175, 40, 0.34)",
    skyTop: "#1c160b",
    skyHorizon: "#403112",
    toneClass: "stop-gold",
    Icon: Code2,
  },
  {
    id: "contact",
    number: "05",
    km: 420,
    exitCode: "TERMINUS",
    biome: "TWILIGHT HORIZON POINT",
    shortTitle: "Let's Connect",
    badge: "STOP 05 · FINALE",
    subtitle: "Message Composer, Socials & Resume Deck",
    highlights: ["Direct Inquiry", "GitHub · LinkedIn", "Resume PDF"],
    progress: 0.945,
    labelSide: "top",
    alignEdge: "end",
    color: "#FB7185",
    glowRgba: "rgba(251, 113, 133, 0.34)",
    skyTop: "#1f0e1a",
    skyHorizon: "#461a32",
    toneClass: "stop-rose",
    Icon: Mail,
  },
];

export const MILEPOST_MARKERS = [
  { progress: 0.06, km: "KM 000", tag: "ORIGIN" },
  { progress: 0.32, km: "KM 130", tag: "ROUTE I-28" },
  { progress: 0.525, km: "KM 220", tag: "PASS" },
  { progress: 0.72, km: "KM 305", tag: "OVERLOOK" },
  { progress: 0.885, km: "KM 385", tag: "APPROACH" },
];

export const LAMP_PROGRESS_POINTS = [
  0.09, 0.16, 0.27, 0.36, 0.48, 0.57, 0.68, 0.76, 0.86, 0.97,
];

export const ROAD_CHEVRON_POINTS = [0.12, 0.31, 0.51, 0.71, 0.89];

export function samplePointTangent(pathEl, progress, offsetDistance = 0, side = "top") {
  if (!pathEl) {
    return { x: 80, y: 375, angleDeg: 0, nx: 0, ny: -1 };
  }
  const len = pathEl.getTotalLength();
  const clamped = Math.max(0, Math.min(1, progress));
  const targetLen = clamped * len;
  const pt = pathEl.getPointAtLength(targetLen);
  const aheadLen = Math.min(len, targetLen + 6);
  const behindLen = Math.max(0, targetLen - 6);
  const pA = pathEl.getPointAtLength(aheadLen);
  const pB = pathEl.getPointAtLength(behindLen);

  const dx = pA.x - pB.x || 1;
  const dy = pA.y - pB.y;
  const mag = Math.hypot(dx, dy) || 1;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  // Screen-space upward normal (~ -y) vs downward normal (~ +y)
  const rawNx = dy / mag;
  const rawNy = -dx / mag;
  const wantUp = side === "top";
  const flip = (wantUp && rawNy > 0) || (!wantUp && rawNy < 0) ? -1 : 1;
  const nx = rawNx * flip;
  const ny = rawNy * flip;

  return {
    x: pt.x + nx * offsetDistance,
    y: pt.y + ny * offsetDistance,
    roadX: pt.x,
    roadY: pt.y,
    angleDeg,
    nx,
    ny,
  };
}
