import {
  EXPERIENCE_TIMELINE,
  INTERACTIVE_KITS,
  MOTION_VIDEOS,
  OWNER,
  TECH_STACK_TOOLS,
  TEMOSOUND_CHAPTERS,
  WHAT_I_DO,
} from "../data/portfolioData";

export interface AvatarReply {
  answer: string;
  followUpChips?: string[];
  topicId: string;
}

export const AVATAR_QUICK_CHIPS = [
  "Who is Kamlesh?",
  "Tell me about TemoSound",
  "Rangoza & Vezora Branding",
  "Skills & AI Workflow",
  "Why the 3D Games?",
  "Education, CV & Contact",
] as const;

interface KnowledgeEntry {
  id: string;
  keywords: string[];
  phrases: string[];
  buildAnswer: () => string;
  followUpChips: string[];
}

const TEMOSOUND_HIGHLIGHT_TITLES = TEMOSOUND_CHAPTERS.slice(0, 6)
  .map((c) => c.title.replace("TEMOSOUND — ", ""))
  .join(", ");

const KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    id: "identity",
    keywords: [
      "who",
      "kamlesh",
      "about",
      "intro",
      "introduce",
      "yourself",
      "profile",
      "bio",
      "background",
      "kaun",
      "designer",
      "role",
      "space",
    ],
    phrases: ["who is kamlesh", "tell me about kamlesh", "about kamlesh", "kamlesh kumar"],
    buildAnswer: () =>
      `${OWNER.name} (${OWNER.brandName}) is a ${OWNER.role} from ${OWNER.location}. He is a final-year BCA student blending structured AI prompting, Graphic & Brand Design, Motion Media, and UI/UX Mockups to turn raw concepts into clean, user-focused digital experiences.\n\nPortfolio Note: Earlier his focus was purely on hands-on building and learning rather than formal documentation—this newly launched portfolio actively showcases his flagship builds, brand kits, motion videos, and interactive 3D experiments.`,
    followUpChips: ["Tell me about TemoSound", "Skills & AI Workflow", "Education, CV & Contact"],
  },
  {
    id: "temosound",
    keywords: [
      "temosound",
      "demosound",
      "demo",
      "sound",
      "temperature",
      "humidity",
      "siren",
      "sirens",
      "1000",
      "hardware",
      "flagship",
      "lcd",
      "bluetooth",
      "announce",
      "announcement",
      "speaker",
      "mic",
      "wireless",
      "freesound",
      "server",
      "use case",
      "2027",
      "vision",
    ],
    phrases: [
      "tell me about temosound",
      "what is temosound",
      "temosound features",
      "demo sound",
      "flagship project",
    ],
    buildAnswer: () =>
      `TEMOSOUND is Kamlesh's flagship independent build—a portable Smart Temperature Display & Wireless Announcement System engineered from concept and physical hardware prototype to mobile app UI and a 16-slide product deck.\n\n• Hardware & Telemetry: White portable unit with backlit LCD (29°C / 92% RH), DHT sensor, dual Speaker & Temp rocker switches, plus live server-room threshold alerts (78°C / 96% RH scenarios).\n• Wireless Audio & App: Smartphone Bluetooth app acts as a Wireless Mic (no extra mic needed), standard YouTube/music speaker, Text-to-Announce live broadcast (English & Hindi), built-in sound library, and 1000+ emergency sirens.\n• Critical Sectors: Built for Laboratories, Server Rooms, Clean Rooms, Greenhouses, Warehouses, Seed Storage, Pharmaceuticals, and Blood Banks.\n• Deck Highlights: ${TEMOSOUND_HIGHLIGHT_TITLES}, leading up to "Beyond Sound Into Intelligence — TEMOSOUND Ai Vision 2027".`,
    followUpChips: ["Temosound UI/UX & 3D Web Kits", "Rangoza & Vezora Branding", "Skills & AI Workflow"],
  },
  {
    id: "branding-kits",
    keywords: [
      "rangoza",
      "vezora",
      "brand",
      "branding",
      "logo",
      "logos",
      "packaging",
      "beverage",
      "streetwear",
      "mockup",
      "mockups",
      "tshirt",
      "can",
      "bottle",
      "kit",
      "kits",
    ],
    phrases: [
      "rangoza & vezora branding",
      "logo and branding",
      "brand kits",
      "tell me about rangoza",
      "tell me about vezora",
    ],
    buildAnswer: () => {
      const rangoza = INTERACTIVE_KITS.find((k) => k.id === "rangoza-kit");
      const vezora = INTERACTIVE_KITS.find((k) => k.id === "vezora-kit");
      return `Kamlesh built two full interactive HTML Brand & Packaging Kits inside "Work & Creative Builds":\n\n1. ${rangoza?.title}: ${rangoza?.tagline} Features an animated continuous-thread paisley (buta) SVG mark, Devanagari + Latin typography (Rozha One + Hind), Indigo/Turmeric/Sindoor palettes, interactive 3D flip T-shirt mockups, hang tags, mailer box & neon shopfront. Tools: ${rangoza?.tools.join(", ")}.\n\n2. ${vezora?.title}: ${vezora?.tagline} Covers mocktail, sparkling & energy drink lines with dark/light theme support, Anton & Outfit typography, 15+ flavor can/bottle renders, 24-pack carton, business cards, hoarding & visi-cooler. Tools: ${vezora?.tools.join(", ")}.`;
    },
    followUpChips: ["Motion Videos & News Reels", "Temosound UI/UX & 3D Web Kits", "Experience & Certificate"],
  },
  {
    id: "uiux-kits",
    keywords: [
      "ui",
      "ux",
      "ui/ux",
      "interface",
      "app ui",
      "web ui",
      "3d web",
      "12 screens",
      "dark cards",
      "light glass",
      "app",
      "screen",
      "screens",
    ],
    phrases: ["temosound ui/ux", "app ui", "3d web ui", "mobile app ui"],
    buildAnswer: () => {
      const appKit = INTERACTIVE_KITS.find((k) => k.id === "temosound-app-ui");
      const webKit = INTERACTIVE_KITS.find((k) => k.id === "temosound-web-3d");
      return `Under App UI & 3D Web UI Kits, Kamlesh designed two interactive interface prototypes:\n\n1. ${appKit?.title}: ${appKit?.tagline} Covers Bluetooth pairing, live temp/humidity dashboard, daily analytics bars, wireless mic, Text-to-Announce, 1000+ sirens, YouTube playback, settings & alerts on an 8-pt grid with Plus Jakarta Sans. Tools: ${appKit?.tools.join(", ")}.\n\n2. ${webKit?.title}: ${webKit?.tagline} Features a custom canvas-textured 3D hardware unit, 3D robot mascot, live telemetry bar simulation & tilt cards built with Orbitron, Fredoka & Poppins. Tools: ${webKit?.tools.join(", ")}.`;
    },
    followUpChips: ["Tell me about TemoSound", "Motion Videos & News Reels", "Skills & AI Workflow"],
  },
  {
    id: "motion-videos",
    keywords: [
      "motion",
      "video",
      "videos",
      "reel",
      "reels",
      "news",
      "cgi",
      "animation",
      "animations",
      "editing",
      "storyboard",
      "storyboarding",
    ],
    phrases: ["motion videos", "motion & videos", "video projects", "news media"],
    buildAnswer: () =>
      `Kamlesh's portfolio showcases ${MOTION_VIDEOS.length} News Media Brand Motion Videos plus ${TEMOSOUND_CHAPTERS.filter((c) => c.mediaType === "video").length} TemoSound hardware/AI motion videos:\n\n• News Brand Collection: ${MOTION_VIDEOS.map((v) => v.title.replace("News Brand — ", "")).join(", ")}.\n• Core Workflow: Visual scripting, storyboarding, structured AI video direction, pacing, trimming, and rhythm-synced editing for social and broadcast creatives.`,
    followUpChips: ["Rangoza & Vezora Branding", "Skills & AI Workflow", "Why the 3D Games?"],
  },
  {
    id: "skills",
    keywords: [
      "skill",
      "skills",
      "tool",
      "tools",
      "canva",
      "pixellab",
      "prompt",
      "prompting",
      "ai",
      "capability",
      "capabilities",
      "learn",
      "learning",
      "vfx",
      "aqua",
      "strength",
      "strengths",
    ],
    phrases: [
      "skills & ai workflow",
      "what are kamlesh skills",
      "core creative capabilities",
      "ai prompting",
      "always learning",
    ],
    buildAnswer: () => {
      const capSummary = WHAT_I_DO.map((w) => `${w.number}. ${w.title}`).join("\n• ");
      const stack = TECH_STACK_TOOLS.map((t) => t.name).join(", ");
      return `Kamlesh's Key Skills (featured across his CV & the Key Skills Aqua Playground) span 4 core pillars:\n• ${capSummary}\n\n• Key Skill Areas: ${stack}.\n• Daily Tools & Craft: Canva, PixelLab, structured AI prompt direction (controlling tone, composition, lighting & visual consistency), visual scripting, storyboarding, page layout, alignment & typography.\n• Always Learning: Continuously exploring fresh creative domains such as VFX and dynamic animations. Core strengths: innovative, flexible, visually discerning, and self-initiated.`;
    },
    followUpChips: ["Why the 3D Games?", "Experience & Certificate", "Education, CV & Contact"],
  },
  {
    id: "games",
    keywords: [
      "game",
      "games",
      "taash",
      "peepal",
      "gatta",
      "kanche",
      "kancha",
      "marble",
      "marbles",
      "playground",
      "puzzle",
      "interactive",
      "3d room",
      "studio",
      "why",
    ],
    phrases: [
      "why the 3d games",
      "peepal gatta",
      "gaon ki mitti",
      "aqua playground",
      "interactive design",
    ],
    buildAnswer: () =>
      `The interactive 3D games and playgrounds—Peepal Gatta Taash Deck (3D card symbol-matching set under a sunlit village Peepal tree), Gaon Ki Mitti Kanche (3D courtyard glass-marble aim & skill quiz), and the Key Skills Aqua Playground—were created to turn a static resume into a memorable, tactile experience.\n\nInstead of passive scrolling, they blend modern 3D motion, responsive touch/mouse UI, and nostalgic Indian village culture—letting recruiters and creative leads test their design, branding, UI, and AI instincts while experiencing Kamlesh's interactive creativity firsthand.\n\nYou'll also spot 3 interactive character scenes across the page: his seated Hero workspace, Studio K.S. portrait room, and the Experience wireframe transformation loop.`,
    followUpChips: ["Tell me about TemoSound", "Skills & AI Workflow", "Education, CV & Contact"],
  },
  {
    id: "experience",
    keywords: [
      "experience",
      "work",
      "freelance",
      "client",
      "clients",
      "job",
      "career",
      "internship",
      "recognition",
      "certificate",
      "award",
      "history",
    ],
    phrases: ["experience & certificate", "work experience", "freelance work", "recognition"],
    buildAnswer: () => {
      const lines = EXPERIENCE_TIMELINE.map(
        (e) => `• ${e.role} (${e.organization}): ${e.summary}`
      ).join("\n\n");
      return `Here is Kamlesh's practical experience & recognition from his CV and Experience section:\n\n${lines}`;
    },
    followUpChips: ["Education, CV & Contact", "Rangoza & Vezora Branding", "Skills & AI Workflow"],
  },
  {
    id: "education-cv-contact",
    keywords: [
      "education",
      "college",
      "bca",
      "university",
      "pdusu",
      "shekhawati",
      "sgpa",
      "marks",
      "score",
      "12th",
      "10th",
      "cbse",
      "rbse",
      "rkcl",
      "rscit",
      "rs-cit",
      "resume",
      "cv",
      "pdf",
      "download",
      "contact",
      "email",
      "mail",
      "phone",
      "number",
      "call",
      "location",
      "address",
      "fatehpur",
      "sikar",
      "rajasthan",
      "hire",
      "available",
      "availability",
    ],
    phrases: [
      "education, cv & contact",
      "how to contact",
      "contact details",
      "resume details",
      "cv details",
      "education details",
    ],
    buildAnswer: () =>
      `Education & Credentials (from Kamlesh's 2026 CV & Resume):\n• BCA (Bachelor of Computer Applications) — Pandit Deendayal Upadhyaya Shekhawati University (PDUSU), Final Year / Sem 5 ongoing (Sem 1: 8.17 SGPA → Sem 2: 8.24 → Sem 3: 8.40 → Sem 4: 8.50 SGPA).\n• Senior Secondary (Class XII, Arts) — CBSE Board (85%) | Secondary (Class X) — RBSE Board (75%).\n• Certifications: RKCL RS-CIT & Computer Fundamentals, plus Certificate of Work in Graphic Design.\n\nDirect Contact & Availability:\n• Email: ${OWNER.email}\n• Phone: ${OWNER.phone}\n• Location: ${OWNER.location}\n• Status: Open to Creative Designer roles, AI Prompt Associate positions/internships, brand kits, motion reels & UI/UX builds.\n\nYou can open or download both his Full 3-Page CV (PDF) and 1-Page Resume (PDF) anytime from the Hero or Contact section.`,
    followUpChips: ["Who is Kamlesh?", "Tell me about TemoSound", "Experience & Certificate"],
  },
];

const GREETING_WORDS = new Set([
  "hi",
  "hello",
  "hey",
  "hii",
  "helo",
  "namaste",
  "hola",
  "greetings",
  "sup",
  "good",
  "morning",
  "afternoon",
  "evening",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+/.-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function answerPortfolioQuestion(rawQuery: string): AvatarReply {
  const query = rawQuery.trim();
  if (!query) {
    return {
      topicId: "prompt",
      answer:
        "Type any question about Kamlesh's projects (TemoSound, Rangoza, Vezora, Motion Reels, UI Kits), skills, 3D games, education, resume/CV, or contact details.",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  const lower = query.toLowerCase();
  const tokens = tokenize(query);

  // Score every knowledge domain
  const scored = KNOWLEDGE_ENTRIES.map((entry) => {
    let score = 0;
    for (const phrase of entry.phrases) {
      if (lower.includes(phrase)) score += 6;
    }
    for (const kw of entry.keywords) {
      if (tokens.includes(kw)) {
        score += 3;
      } else if (kw.length >= 4 && lower.includes(kw)) {
        score += 2;
      }
    }
    return { entry, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const primary = scored[0].entry;
    // Check if user asked a compound question combining 2 strong distinct domains
    const secondary =
      scored.length > 1 && scored[1].score >= 4 && scored[1].entry.id !== primary.id
        ? scored[1].entry
        : null;

    if (secondary && scored[0].score < 10) {
      return {
        topicId: `${primary.id}+${secondary.id}`,
        answer: `${primary.buildAnswer()}\n\n---\n\n${secondary.buildAnswer()}`,
        followUpChips: primary.followUpChips,
      };
    }

    return {
      topicId: primary.id,
      answer: primary.buildAnswer(),
      followUpChips: primary.followUpChips,
    };
  }

  // Handle simple greetings politely
  const isGreeting =
    tokens.length <= 4 && tokens.some((t) => GREETING_WORDS.has(t));
  if (isGreeting) {
    return {
      topicId: "greeting",
      answer:
        "Hello! I'm Kamlesh Avatar. Ask me anything about Kamlesh Kumar's portfolio—such as his flagship TemoSound build, Rangoza & Vezora brand kits, AI prompting workflow, interactive 3D games, BCA education, resume/CV, or contact info!",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  // Off-topic polite guardrail (never hallucinate external trivia)
  return {
    topicId: "off-topic",
    answer:
      "I'm Kamlesh's AI Avatar, trained specifically on his portfolio, resume, and CV—so I can't answer unrelated outside topics. Try asking me about Kamlesh's projects (TemoSound, Rangoza, Vezora, Motion Videos, UI/UX Kits), key skills, why he built the 3D games, his BCA & certifications, or how to contact him!",
    followUpChips: [...AVATAR_QUICK_CHIPS],
  };
}
