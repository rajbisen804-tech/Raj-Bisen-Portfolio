export function getDynamicSemesterStatus(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1; // 1-12

  // B.Tech Cohort 2024 - 2028 (Odd sem: Jul-Dec, Even sem: Jan-May)
  let completedSemesters = 5;
  let currentPhaseLabel = "5th Semester Completed · 6th Semester Preparation";
  let currentSemesterNumber = 6;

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

export const PROFILE = {
  name: "Raj Bisen",
  monogram: "RB",
  role: "AI/ML Student | Developer | Technology Enthusiast",
  eyebrow: "STOP 01 · STARTING POINT",
  headlineTop: "Hello, I'm",
  headlineBottom: "Raj Bisen.",
  subtitle: "AI/ML Student | Developer | Technology Enthusiast",
  heroDescription:
    "Driving ideas from Machine Learning research and Generative AI into practical mobile and web products.",
  photo: "/raj-profile.jpg",
  location: "Bhopal, India",
  github: "https://github.com/rajbisen804-tech",
  linkedin: "https://www.linkedin.com/in/raj-bisen6266",
  emailPlaceholder: "rajbisen.contact@example.com",
  emailConfirmed: false,
  year: "2026",
};

export const ABOUT_INFO = {
  titlePlain: "Hello, I'm",
  titleAccent: "Raj Bisen.",
  paragraphs: [
    "I am Raj Bisen, a B.Tech Artificial Intelligence and Machine Learning student at Sagar Institute of Science Technology and Research (SISTec-R), Bhopal.",
    "I am deeply interested in Artificial Intelligence, Machine Learning, Deep Learning, Generative AI, RAG architectures, and building full-stack web & React Native applications.",
    "I focus on transforming real problem statements—like accessible examinations, farmer crop diagnostics, and daily personal organization—into clean, working software products.",
    "Through campus ambassador roles, technical learning platforms, and hands-on product engineering, I continuously push my technical and creative craft forward.",
  ],
  educationSummary:
    "B.Tech AI & ML · Sagar Institute of Science Technology and Research, Bhopal · Batch 2024–2028",
  experienceSummary:
    "CodeAlpha (Completed Tasks) · AlphaStore (React & Vite) · IBM / BharatCares (Offer Letter Received)",
  ambassadorSummary:
    "Selected: MyGov Campus Ambassador · Unstop Campus Crew Ambassador",
  interests:
    "Artificial Intelligence, Machine Learning, Generative AI, RAG Systems, React & React Native Apps",
};

export const EDUCATION = [
  {
    id: "btech-aiml",
    degree: "Bachelor of Technology (B.Tech)",
    specialization: "Artificial Intelligence and Machine Learning",
    institution: "Sagar Institute of Science Technology and Research, Bhopal",
    shortInstitution: "SISTec-R, Bhopal",
    status: "5th Semester Completed · 6th Semester Preparation / Upcoming",
    expectedGraduation: "Expected Graduation: 2028",
    cohort: "2024 – 2028",
    highlights: [
      "Core focus across Machine Learning, Deep Learning, Generative AI, Data Structures, Database Management, and Full-Stack Development.",
      "Applied classroom AI/ML theory into domain prototypes spanning accessibility (DRISHTI), agriculture AI (Agri-Smart AI, Gramyashri), and React Native mobility (Dincharya).",
    ],
  },
];

export const PROJECTS = [
  {
    number: "01",
    id: "drishti",
    title: "DRISHTI",
    category: "Accessible Examination Platform",
    status: "Core Project",
    formation: "neural",
    buildingColor: "#8b5cf6",
    description:
      "An accessible online examination platform with AI and screen-reader capabilities designed to make digital assessments seamless for visually impaired learners.",
    technologies: [
      "React",
      "Python",
      "FastAPI",
      "AI/ML",
      "Accessibility Technologies",
    ],
    features: [
      "Screen reader support",
      "Voice-based interaction & audio prompts",
      "Accessible examination interface",
      "Full keyboard navigation workflow",
      "Custom accessibility & speech rate settings",
      "Structured assessment analytics",
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Repository link pending confirmation.",
    theme: "drishti",
  },
  {
    number: "02",
    id: "agri-smart-ai",
    title: "AGRI-SMART AI",
    category: "AI-Powered Precision Agriculture",
    status: "Core Project",
    formation: "dna",
    buildingColor: "#14b8a6",
    description:
      "An AI-powered precision farming assistant designed to empower farmers with crop, soil, and disease intelligence.",
    technologies: ["Python", "Machine Learning", "Generative AI", "NLP"],
    features: [
      "Data-driven crop recommendation",
      "Fertilizer dosage optimization",
      "AI plant disease detection support",
      "Interactive AI advisory assistant",
      "Multilingual agricultural assistance",
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Repository link pending confirmation.",
    theme: "agri",
  },
  {
    number: "03",
    id: "gramyashri",
    title: "GRAMYASHRI",
    category: "AI Crop Doctor & RAG Assistance",
    status: "Core Project",
    formation: "galaxy",
    buildingColor: "#e07a5f",
    description:
      "An AI-based Crop Doctor and agriculture assistance platform providing retrieval-grounded crop diagnostics and advisory guidance.",
    technologies: ["Python", "RAG", "Generative AI", "API Integration"],
    features: [
      "AI Crop Doctor query resolution",
      "Retrieval-Augmented agricultural guidance",
      "Structured crop-health knowledge lookup",
      "Actionable farming recommendations",
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Repository link pending confirmation.",
    theme: "gramyashri",
  },
  {
    number: "04",
    id: "dincharya",
    title: "DINCHARYA",
    category: "Special Destination · React Native App",
    status: "Personal Flagship · React Native + Gemini AI Studio",
    featured: true,
    formation: "constellation",
    buildingColor: "#e5af28",
    description:
      "My personally developed React Native mobile application built using Gemini AI Studio — unifying everyday planning, personal finance, journaling, and collections in one offline-first life hub.",
    technologies: [
      "React Native",
      "Gemini AI Studio",
      "JavaScript",
      "SQLite",
      "Mobile UI",
    ],
    features: [
      "Daily task management & routine checklists",
      "Monthly budget tracking & expense ledger",
      "Personal diary for daily reflections & logs",
      "Favourite collections & curated bookmarks",
      "Unified personal management system",
    ],
    modules: [
      {
        id: "tasks",
        label: "Daily Tasks",
        summary: "Structured daily task management, checklists, and priority tracking.",
      },
      {
        id: "budget",
        label: "Monthly Budget",
        summary: "Clean monthly budget tracking for income, expenses, and savings clarity.",
      },
      {
        id: "diary",
        label: "Personal Diary",
        summary: "Dedicated personal diary to capture thoughts, milestones, and daily reflections.",
      },
      {
        id: "collections",
        label: "Favourite Collections",
        summary: "Organize favourite items, links, references, and personal management records.",
      },
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Personally built React Native application developed using Gemini AI Studio.",
    theme: "dincharya",
  },
  {
    number: "05",
    id: "alphastore",
    title: "ALPHASTORE",
    category: "E-Commerce Web Storefront",
    status: "Built with React & Vite",
    formation: "prism",
    buildingColor: "#38bdf8",
    description:
      "A responsive web storefront developed using React and Vite, structured around fast product browsing and modular UI engineering.",
    technologies: ["React", "Vite", "JavaScript", "HTML", "CSS"],
    features: [
      "Responsive storefront layout & catalog cards",
      "Reusable component architecture",
      "Fast Vite bundling and smooth UI navigation",
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Repository link pending confirmation.",
    theme: "alphastore",
  },
  {
    number: "06",
    id: "safeher-safeloop",
    title: "SAFEHER / SAFELOOP",
    category: "Personal Safety Technology",
    status: "Concept · Work in Progress",
    formation: "profile",
    buildingColor: "#fb7185",
    description:
      "A personal safety technology concept focused on trusted contacts, rapid emergency assistance flows, and safety awareness.",
    technologies: ["React", "Concept Architecture", "Safety UX"],
    features: [
      "Designed interface concept for trusted contacts and emergency flow",
      "Defined safety alert user journey and UI structure",
    ],
    wipFeatures: [
      "Live safety monitoring integration (Work in Progress)",
      "Real-time emergency dispatch backend (Work in Progress)",
    ],
    repoUrl: null,
    liveUrl: null,
    note: "Concept & ongoing build — incomplete backend monitoring modules are transparently flagged as work in progress.",
    theme: "safeher",
  },
];

export const EXPERIENCES = [
  {
    id: "ibm-bharatcares",
    organization: "IBM BharatCares",
    role: "Internship Offer / Track Association",
    status: "Offer Letter Status · Certificate / Completion Pending Verification",
    statusTone: "offer",
    duration: "Offer Status Only",
    responsibilities: [
      "Received official internship offer / association under the IBM / BharatCares ecosystem.",
      "Presented transparently as offer-letter status only — completed internship claim or certificate file is not added until verified documents are bundled.",
    ],
    skills: ["IBM SkillsBuild Ecosystem", "Offer Verified Only"],
    verificationNote:
      "Update dates and attach completion certificate once verified documents are added to project assets.",
  },
  {
    id: "codealpha",
    organization: "CodeAlpha",
    role: "Internship Task Contributor",
    status: "Completed Tasks",
    statusTone: "completed",
    duration: "Duration pending verification",
    responsibilities: [
      "Completed assigned practical development tasks and project submissions.",
      "Applied structured problem solving and GitHub version control across deliverables.",
    ],
    skills: ["Python / Web Tasks", "Git", "GitHub", "Problem Solving"],
    verificationNote:
      "Exact internship period and certificate link can be attached once uploaded.",
  },
  {
    id: "alpha",
    organization: "Alpha (AlphaStore)",
    role: "Web Application Developer",
    status: "Project Experience",
    statusTone: "active",
    duration: "Duration pending verification",
    responsibilities: [
      "Built modular storefront interfaces for AlphaStore using React and Vite.",
      "Engineered responsive layouts, product discovery components, and clean client-side interactions.",
    ],
    skills: ["React", "Vite", "JavaScript", "HTML", "CSS"],
    verificationNote:
      "Duration and live repository link editable upon confirmation.",
  },
];

export const LEADERSHIP_PROGRAMS = [
  {
    id: "mygov",
    organization: "MyGov India",
    role: "MyGov Campus Ambassador",
    status: "Selected",
    description:
      "Selected for the MyGov Campus Ambassador program to represent civic digital initiatives and student outreach on campus.",
    note: "Verified selection — specific completed campus event logs can be expanded upon confirmation.",
  },
  {
    id: "unstop",
    organization: "Unstop",
    role: "Unstop Campus Crew Ambassador",
    status: "Selected",
    description:
      "Selected as Unstop Campus Crew Ambassador supporting student community engagement in hackathons, competitions, and skill programs.",
    note: "Verified selection — specific campus campaign metrics remain un-exaggerated.",
  },
];

export const SKILL_CATEGORIES = [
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
    title: "Web, Mobile & Backend APIs",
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
    id: "programming-db",
    title: "Core Languages & Databases",
    items: ["Python", "SQL", "PostgreSQL", "SQLite", "MongoDB"],
  },
  {
    id: "tools",
    title: "Dev Platforms & Collaboration",
    items: ["GitHub", "Git", "VS Code", "Google Cloud", "Gemini AI Studio", "Antigravity IDE"],
  },
];

export const CERTIFICATIONS = {
  completed: [],
  ongoing: [
    {
      id: "ibm-skillsbuild-track",
      course: "AI & Cloud Fundamentals Learning Track",
      issuer: "IBM SkillsBuild",
      status: "Ongoing Track",
      date: "In Progress",
      credentialUrl: null,
    },
    {
      id: "nptel-track",
      course: "NPTEL Technical Coursework",
      issuer: "NPTEL",
      status: "Ongoing Track",
      date: "In Progress",
      credentialUrl: null,
    },
  ],
  platforms: [
    {
      id: "plat-ibm",
      name: "IBM SkillsBuild",
      focus: "AI, Cloud & Career Readiness Modules",
    },
    {
      id: "plat-kaggle",
      name: "Kaggle",
      focus: "Machine Learning Notebooks & Datasets",
    },
    {
      id: "plat-nptel",
      name: "NPTEL",
      focus: "Core Computer Science & AI Coursework",
    },
    {
      id: "plat-google",
      name: "Google Skills",
      focus: "Cloud & Generative AI Hands-On Labs",
    },
  ],
};

export const ACHIEVEMENTS = [
  {
    id: "ach-mygov",
    category: "Campus Leadership · Selected",
    title: "MyGov Campus Ambassador",
    description:
      "Selected to represent MyGov civic-tech initiatives and digital awareness within the campus student community.",
  },
  {
    id: "ach-unstop",
    category: "Student Community · Selected",
    title: "Unstop Campus Crew Ambassador",
    description:
      "Selected to champion hackathons, coding competitions, and peer career readiness through Unstop Campus Crew.",
  },
  {
    id: "ach-dincharya",
    category: "Independent Product Build",
    title: "Dincharya — Personal React Native App via Gemini AI Studio",
    description:
      "Independently architected and developed a full personal management mobile app combining daily tasks, monthly budgets, personal diary, and collections.",
  },
  {
    id: "ach-hackathons",
    category: "Applied AI Prototypes & Events",
    title: "Accessibility & Agri-Tech Prototype Development",
    description:
      "Built working AI/ML & RAG solutions targeting real societal problem statements (DRISHTI, Agri-Smart AI, Gramyashri). Specific hackathon dates/rankings editable upon verification.",
  },
];

export const VISION_GOALS = [
  {
    id: "vision-ai",
    horizon: "Near-Term Focus",
    title: "Production AI/ML & RAG Systems",
    description:
      "Deepen engineering expertise across Retrieval-Augmented Generation, efficient LLM orchestration, and FastAPI/Flask inference pipelines that solve accessible and agricultural problems.",
  },
  {
    id: "vision-mobile",
    horizon: "Product Engineering",
    title: "Cross-Platform Mobile & Creative Web",
    description:
      "Combine React, React Native, Gemini AI Studio workflows, and interactive 3D/motion UI systems to ship software people enjoy using daily.",
  },
  {
    id: "vision-career",
    horizon: "2026 – 2028 Trajectory",
    title: "High-Impact Internships & AI Engineering",
    description:
      "Complete 6th–8th semesters in B.Tech AI & ML at SISTec-R, Bhopal with strong industry internships, open-source contributions, and full-time AI/Software Engineer readiness by 2028.",
  },
];
