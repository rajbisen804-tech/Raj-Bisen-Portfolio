export type StopId =
  | "about"
  | "education"
  | "skills"
  | "internships"
  | "projects"
  | "certifications"
  | "achievements"
  | "contact";

export interface DynamicSemesterInfo {
  completedSemesters: number;
  currentSemesterNumber: number;
  totalSemesters: number;
  currentPhaseLabel: string;
  batch: string;
}

export function getDynamicSemesterStatus(referenceDate = new Date()): DynamicSemesterInfo {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1;

  let completedSemesters = 5;
  let currentSemesterNumber = 6;
  let currentPhaseLabel = "5th Semester Completed · 6th Semester Upcoming";

  if (year < 2026 || (year === 2026 && month < 7)) {
    completedSemesters = 4;
    currentSemesterNumber = 5;
    currentPhaseLabel = "4th Semester Completed · 5th Semester Track";
  } else if (year === 2026 && month >= 7 && month <= 11) {
    completedSemesters = 4;
    currentSemesterNumber = 5;
    currentPhaseLabel = "5th Semester Ongoing";
  } else if ((year === 2026 && month === 12) || (year === 2027 && month <= 1)) {
    completedSemesters = 5;
    currentSemesterNumber = 6;
    currentPhaseLabel = "5th Semester Completed · 6th Semester Upcoming";
  } else if (year === 2027 && month >= 2 && month <= 6) {
    completedSemesters = 5;
    currentSemesterNumber = 6;
    currentPhaseLabel = "5th Semester Completed · 6th Semester Track";
  } else if (year === 2027 && month >= 7) {
    completedSemesters = 6;
    currentSemesterNumber = 7;
    currentPhaseLabel = "6th Semester Completed · 7th Semester Track";
  } else if (year >= 2028 && month <= 6) {
    completedSemesters = 7;
    currentSemesterNumber = 8;
    currentPhaseLabel = "7th Semester Completed · Final Semester (2028)";
  } else if (year >= 2028) {
    completedSemesters = 8;
    currentSemesterNumber = 8;
    currentPhaseLabel = "Graduating Batch of 2028";
  }

  return {
    completedSemesters,
    currentSemesterNumber,
    totalSemesters: 8,
    currentPhaseLabel,
    batch: "2024 – 2028",
  };
}

export interface HighwayStopConfig {
  id: StopId;
  stopNum: string;
  label: string;
  landmarkType: string;
  title: string;
  subtitle: string;
  accent: string;
}

export interface ProjectModuleItem {
  id: string;
  label: string;
  summary: string;
}

export interface ProjectItem {
  number: string;
  id: string;
  title: string;
  category: string;
  status: string;
  featured?: boolean;
  color: string;
  description: string;
  technologies: string[];
  features: string[];
  wipFeatures?: string[];
  modules?: ProjectModuleItem[];
  repoUrl: string | null;
  liveUrl: string | null;
  note: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  status: string;
  tone: "offer" | "completed" | "active";
  duration: string;
  responsibilities: string[];
  skills: string[];
  verificationNote: string;
}

export interface LeadershipItem {
  id: string;
  organization: string;
  role: string;
  status: string;
  description: string;
  note: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface VisionGoal {
  id: string;
  horizon: string;
  title: string;
  description: string;
}

export const HIGHWAY_STOPS: HighwayStopConfig[] = [
  {
    id: "about",
    stopNum: "01",
    label: "ABOUT ME",
    landmarkType: "Career Origin Pavilion",
    title: "Hi, I'm Raj Bisen.",
    subtitle: "AI/ML Student | Developer | Technology Enthusiast",
    accent: "#f59e0b",
  },
  {
    id: "education",
    stopNum: "02",
    label: "EDUCATION",
    landmarkType: "SISTec-R Campus Arch",
    title: "B.Tech in AI & Machine Learning",
    subtitle: "Sagar Institute of Science Technology and Research, Bhopal",
    accent: "#38bdf8",
  },
  {
    id: "skills",
    stopNum: "03",
    label: "TECHNICAL SKILLS",
    landmarkType: "Engineering & AI Station",
    title: "AI/ML & Full-Stack Tech Stack",
    subtitle: "Python · ML · DL · GenAI · RAG · React · React Native · FastAPI",
    accent: "#2dd4bf",
  },
  {
    id: "projects",
    stopNum: "04",
    label: "PROJECTS",
    landmarkType: "Flagship Innovation Plaza",
    title: "Drishti, Agri-Smart AI, Gramyashri & Dincharya",
    subtitle: "AI Accessibility, Precision Farming, RAG & Mobile Product Builds",
    accent: "#facc15",
  },
  {
    id: "internships",
    stopNum: "05",
    label: "INTERNSHIPS & EXPERIENCE",
    landmarkType: "Industry & Experience Hub",
    title: "Industry Experience & Practical Training",
    subtitle: "IBM BharatCares Offer · CodeAlpha · AlphaStore Engineering",
    accent: "#fb923c",
  },
  {
    id: "certifications",
    stopNum: "06",
    label: "CERTIFICATIONS & LEARNING",
    landmarkType: "Credentials Institute Hub",
    title: "Certifications & Learning Courses",
    subtitle: "IBM SkillsBuild · NPTEL · Kaggle · Google Skills",
    accent: "#a78bfa",
  },
  {
    id: "achievements",
    stopNum: "07",
    label: "ACHIEVEMENTS & LEADERSHIP",
    landmarkType: "Leadership & Milestones Plaza",
    title: "Campus Leadership & Verified Milestones",
    subtitle: "MyGov · Unstop Campus Crew · Dincharya & Applied AI Prototypes",
    accent: "#34d399",
  },
  {
    id: "contact",
    stopNum: "08",
    label: "CONTACT & CONNECT",
    landmarkType: "Career Overlook Terminus",
    title: "Let's Connect & Collaborate",
    subtitle: "LinkedIn · GitHub · Direct Composer · Resume PDF",
    accent: "#fb7185",
  },
];

export const PORTFOLIO = {
  profile: {
    name: "Raj Bisen",
    monogram: "RB",
    role: "AI/ML Student | Developer | Technology Enthusiast",
    headline: "Hello, I'm Raj Bisen.",
    tagline:
      "Building practical AI/ML pipelines, Generative AI & RAG workflows, accessible platforms, and React / React Native products.",
    photo: "/raj-profile.jpg",
    location: "Bhopal, India",
    github: "https://github.com/rajbisen804-tech",
    linkedin: "https://www.linkedin.com/in/raj-bisen6266",
    emailPlaceholder: "rajbisen.contact@example.com",
    emailConfirmed: false,
    paragraphs: [
      "I am Raj Bisen, a B.Tech Artificial Intelligence and Machine Learning student at Sagar Institute of Science Technology and Research (SISTec-R), Bhopal.",
      "My work bridges Machine Learning, Deep Learning, Generative AI, and Retrieval-Augmented Generation (RAG) with clean React, React Native, Flask, FastAPI, and SQL software engineering.",
      "From accessible online examinations (DRISHTI) and farmer crop diagnostics (Agri-Smart AI, Gramyashri) to my personal React Native productivity suite (Dincharya), I focus on turning real problems into dependable tools.",
    ],
  },
  education: {
    degree: "Bachelor of Technology (B.Tech)",
    specialization: "Artificial Intelligence and Machine Learning",
    institution: "Sagar Institute of Science Technology and Research, Bhopal",
    shortInstitution: "SISTec-R, Bhopal",
    expectedGraduation: "Expected Graduation: 2028",
    cohort: "2024 – 2028",
    highlights: [
      "Academic core spanning Machine Learning, Deep Learning, Generative AI, Data Structures, SQL Databases, and Software Architecture.",
      "Applied engineering coursework into assistive web technology, precision farming systems, and React Native personal software.",
    ],
  },
  vision: [
    {
      id: "vision-ai",
      horizon: "Near-Term Focus",
      title: "Production AI/ML & RAG Pipelines",
      description:
        "Deepen engineering proficiency across Generative AI, retrieval pipelines, and FastAPI/Flask inference architectures.",
    },
    {
      id: "vision-mobile",
      horizon: "Product Engineering",
      title: "React Native & Interactive 3D Web",
      description:
        "Combine mobile utility craftsmanship with responsive full-stack web experiences.",
    },
    {
      id: "vision-career",
      horizon: "2026 – 2028 Trajectory",
      title: "AI/ML Internships & Graduation Readiness",
      description:
        "Complete semesters 6–8 at SISTec-R Bhopal while contributing through internships, hackathons, and student leadership.",
    },
  ] as VisionGoal[],
  skills: [
    {
      id: "ai-ml",
      title: "AI / Machine Learning & GenAI",
      items: [
        "Machine Learning",
        "Deep Learning",
        "Generative AI",
        "RAG",
        "NLP",
        "Prompt Engineering",
      ],
    },
    {
      id: "web-mobile",
      title: "Web, Mobile & APIs",
      items: [
        "React",
        "React Native",
        "JavaScript",
        "Flask",
        "FastAPI",
        "API Integration",
        "HTML",
        "CSS",
        "Vite",
        "Node.js",
      ],
    },
    {
      id: "languages-db",
      title: "Core Languages & Databases",
      items: ["Python", "SQL", "PostgreSQL", "SQLite", "MongoDB"],
    },
    {
      id: "tools",
      title: "Developer Tools & Platforms",
      items: ["GitHub", "Git", "VS Code", "Google Cloud", "Gemini AI Studio", "Antigravity IDE"],
    },
  ] as SkillGroup[],
  projects: [
    {
      number: "01",
      id: "drishti",
      title: "DRISHTI",
      category: "Accessible Examination Platform",
      status: "Core Project",
      color: "#8b5cf6",
      description:
        "Accessible online examination platform with AI and screen-reader capabilities designed to make digital assessments effortless for visually impaired learners.",
      technologies: ["React", "Python", "FastAPI", "AI/ML", "Accessibility Technologies"],
      features: [
        "Screen reader support",
        "Voice-based interaction",
        "Accessible examination interface",
        "Keyboard navigation",
        "Accessibility settings & analytics",
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Repository link pending confirmation.",
    },
    {
      number: "02",
      id: "agri-smart-ai",
      title: "AGRI-SMART AI",
      category: "AI-Powered Precision Farming",
      status: "Core Project",
      color: "#14b8a6",
      description:
        "Intelligent agriculture assistant helping farmers make data-backed crop, soil nutrition, and disease diagnosis decisions.",
      technologies: ["Python", "Machine Learning", "Generative AI", "NLP"],
      features: [
        "Crop recommendation",
        "Fertilizer optimization",
        "Plant disease detection",
        "Multilingual AI advisory assistant",
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Repository link pending confirmation.",
    },
    {
      number: "03",
      id: "gramyashri",
      title: "GRAMYASHRI",
      category: "AI Crop Doctor & RAG Assistance",
      status: "Core Project",
      color: "#e07a5f",
      description:
        "Retrieval-Augmented agricultural AI platform delivering Crop Doctor diagnostics and practical farming insights.",
      technologies: ["Python", "RAG", "Generative AI", "API Integration"],
      features: [
        "AI Crop Doctor advisory",
        "RAG-grounded knowledge lookup",
        "Crop-related recommendations",
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Repository link pending confirmation.",
    },
    {
      number: "04",
      id: "dincharya",
      title: "DINCHARYA",
      category: "Special Project · React Native Mobile App",
      status: "Personal Flagship · React Native + Gemini AI Studio",
      featured: true,
      color: "#f59e0b",
      description:
        "My personally developed React Native application built using Gemini AI Studio — unifying daily productivity, budgeting, journaling, and personal collections.",
      technologies: ["React Native", "Gemini AI Studio", "JavaScript", "SQLite", "Mobile UI"],
      features: [
        "Daily task management",
        "Monthly budget tracking",
        "Personal diary",
        "Favourite collections",
        "Personal management system",
      ],
      modules: [
        { id: "tasks", label: "Daily Tasks", summary: "Clean daily task management and structured routine checklists." },
        { id: "budget", label: "Monthly Budget", summary: "Monthly budget tracking for expenses and financial clarity." },
        { id: "diary", label: "Personal Diary", summary: "Private personal diary to log daily notes and reflections." },
        { id: "collections", label: "Favourite Collections", summary: "Organized favourite collections inside a single personal management system." },
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Personally built React Native application developed using Gemini AI Studio.",
    },
    {
      number: "05",
      id: "alphastore",
      title: "ALPHASTORE",
      category: "E-Commerce Web Storefront",
      status: "Built with React & Vite",
      color: "#38bdf8",
      description:
        "Responsive e-commerce web storefront built with React and Vite, structured around modular product components.",
      technologies: ["React", "Vite", "JavaScript", "HTML", "CSS"],
      features: [
        "Responsive storefront UI & product browsing",
        "Reusable component architecture",
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Repository link pending confirmation.",
    },
    {
      number: "06",
      id: "safeher-safeloop",
      title: "SAFEHER / SAFELOOP",
      category: "Personal Safety Concept",
      status: "Concept · Work in Progress",
      color: "#fb7185",
      description:
        "Personal safety concept exploring trusted contacts, rapid emergency flows, and monitoring awareness.",
      technologies: ["React", "Safety UX", "Concept Architecture"],
      features: ["Trusted contacts & SOS alert interface concept"],
      wipFeatures: [
        "Live safety monitoring integration (Work in Progress)",
        "Real-time emergency assistance dispatch backend (Work in Progress)",
      ],
      repoUrl: null,
      liveUrl: null,
      note: "Unfinished backend modules are transparently labeled work in progress.",
    },
  ] as ProjectItem[],
  experiences: [
    {
      id: "ibm-bharatcares",
      organization: "IBM BharatCares",
      role: "Internship Offer / Ecosystem Association",
      status: "Offer Letter Status · Completion Pending Verification",
      tone: "offer",
      duration: "Offer Status Only",
      responsibilities: [
        "Received internship offer letter under the IBM / BharatCares ecosystem.",
        "Displayed transparently as offer status only — completion certificate is not claimed until verified documents are bundled.",
      ],
      skills: ["IBM SkillsBuild Ecosystem", "Offer Verified Only"],
      verificationNote: "Attach verified completion certificate/dates once confirmed.",
    },
    {
      id: "codealpha",
      organization: "CodeAlpha",
      role: "Internship Task Contributor",
      status: "Completed Tasks",
      tone: "completed",
      duration: "Duration pending verification",
      responsibilities: [
        "Completed assigned development tasks and project submissions.",
        "Applied GitHub version control and clean structured code.",
      ],
      skills: ["Python / Web Tasks", "Git", "GitHub", "Problem Solving"],
      verificationNote: "Exact dates and certificate link editable when uploaded.",
    },
    {
      id: "alpha",
      organization: "Alpha (AlphaStore)",
      role: "Web Application Developer",
      status: "Project Experience",
      tone: "active",
      duration: "Duration pending verification",
      responsibilities: [
        "Developed AlphaStore frontend interfaces using React and Vite.",
        "Built responsive product grids and modular client navigation.",
      ],
      skills: ["React", "Vite", "JavaScript", "HTML", "CSS"],
      verificationNote: "Repository and timeline editable upon confirmation.",
    },
  ] as ExperienceItem[],
  leadership: [
    {
      id: "mygov",
      organization: "MyGov India",
      role: "MyGov Campus Ambassador",
      status: "Selected",
      description:
        "Selected for the MyGov Campus Ambassador program to support civic digital awareness on campus.",
      note: "Verified selection — completed campus event logs can be expanded upon confirmation.",
    },
    {
      id: "unstop",
      organization: "Unstop",
      role: "Unstop Campus Crew Ambassador",
      status: "Selected",
      description:
        "Selected as Unstop Campus Crew Ambassador engaging students in hackathons and technical competitions.",
      note: "Verified selection — student outreach summary without fabricated metrics.",
    },
  ] as LeadershipItem[],
  certifications: {
    completed: [] as Array<{ course: string; issuer: string; date: string; url?: string }>,
    ongoing: [
      { id: "ibm-sb", course: "AI & Cloud Fundamentals Learning Track", issuer: "IBM SkillsBuild", status: "Ongoing Track", date: "In Progress" },
      { id: "nptel", course: "NPTEL Technical Coursework", issuer: "NPTEL", status: "Ongoing Track", date: "In Progress" },
    ],
    platforms: [
      { id: "p-ibm", name: "IBM SkillsBuild", focus: "AI, Cloud & Career Readiness" },
      { id: "p-kaggle", name: "Kaggle", focus: "Machine Learning Practice & Datasets" },
      { id: "p-nptel", name: "NPTEL", focus: "Engineering & CS Fundamentals" },
      { id: "p-google", name: "Google Skills", focus: "Cloud & Generative AI Labs" },
    ],
  },
  achievements: [
    {
      id: "ach-mygov",
      category: "Campus Leadership",
      title: "Selected — MyGov Campus Ambassador",
      description: "Selected to represent civic-tech initiatives and student outreach on campus.",
    },
    {
      id: "ach-unstop",
      category: "Student Community",
      title: "Selected — Unstop Campus Crew Ambassador",
      description: "Selected to engage peers across hackathons, coding events, and skill challenges.",
    },
    {
      id: "ach-dincharya",
      category: "Independent Build",
      title: "Built Dincharya — React Native + Gemini AI Studio",
      description: "Independently designed and built a personal daily productivity mobile application.",
    },
    {
      id: "ach-proto",
      category: "Applied AI Prototypes",
      title: "Accessibility & Precision Farming AI Solutions",
      description: "Developed domain prototypes spanning DRISHTI, Agri-Smart AI, and Gramyashri.",
    },
  ],
};
