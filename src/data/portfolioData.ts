export interface SocialLink {
  label: string;
  url: string;
  icon: "github" | "linkedin" | "instagram" | "twitter" | "youtube" | "behance";
}

export interface WhatIDoItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  tags: string[];
}

export interface TemoSoundChapter {
  id: string;
  slideRange: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  mediaType: "image" | "video";
  mediaSrc: string;
  posterSrc?: string;
  galleryImages?: string[];
}

export interface MotionVideoProject {
  id: string;
  title: string;
  category: string;
  client: string;
  description: string;
  src: string;
  tools: string[];
}

export interface InteractiveKitProject {
  id: string;
  title: string;
  category: "branding" | "uiux";
  categoryLabel: string;
  clientOrType: string;
  tagline: string;
  description: string;
  highlights: string[];
  tools: string[];
  htmlSrc: string;
  accentGradient: string;
  previewBadge: string;
}

export interface TimelineEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  type: "experience" | "recognition";
  summary: string;
  points: string[];
}

export const OWNER = {
  name: "Kamlesh Kumar",
  firstName: "Kamlesh",
  lastName: "Kumar",
  brandName: "Kamlesh Space",
  monogram: "KS",
  role: "Creative Designer & AI Prompt Associate",
  heroRoles: [
    "Creative Designer",
    "AI Prompt Associate",
    "Brand & Visual Builder",
    "UI/UX & Motion Creator",
  ],
  tagline:
    "Combining AI Prompt Engineering, Graphic Design, and Motion Media to direct smart generative workflows, cohesive brand identities, and interactive digital experiences.",
  location: "Fatehpur, Sikar, Rajasthan, India",
  phone: "+91-9694182906",
  phoneHref: "tel:+919694182906",
  email: "kamlesh3100kumar@gmail.com",
  emailHref: "mailto:kamlesh3100kumar@gmail.com",
  composeEmailHref:
    "mailto:kamlesh3100kumar@gmail.com?subject=Creative%20Collaboration%20%E2%80%94%20Kamlesh%20Kumar%20Portfolio&body=Hi%20Kamlesh%2C%0A%0AI%20explored%20your%20portfolio%20and%20would%20love%20to%20connect%20regarding%20a%20project%20%2F%20opportunity.%0A%0ARegards%2C",
  portrait: "./assets/temosound-ppt/image3.jpeg",
  logo: "./assets/ks-logo.png",
  cvPdf: "./assets/resume/Kamlesh-Kumar-CV-2026.pdf",
  resumePdf: "./assets/resume/Kamlesh-Kumar-Resume-2026.pdf",
  profileBio:
    "I combine AI Prompt Engineering, Graphic & Brand Design, and AI Motion Video workflows to craft practical, visually clean digital solutions. Through independent builds and freelance creative work, I connect modern generative technology with clear visual hierarchy and reliable execution.",
  portfolioNote:
    "Portfolio Note: Earlier, my focus was purely on building projects and learning through direct hands-on practice rather than formal documentation. This portfolio is newly launched and actively growing—more branding, motion media, UI/UX, and AI creative builds will continue to be added here.",
  // Ready for future social handles — add entries here anytime to display them in Navbar & Footer.
  socialLinks: [] as SocialLink[],
};

export const WHAT_I_DO: WhatIDoItem[] = [
  {
    id: "ai-prompting",
    number: "01",
    title: "AI Prompt Engineering & Generative Workflows",
    subtitle: "INTELLIGENT AI DIRECTION",
    description:
      "Deep understanding of how AI models interpret intent—structuring precise prompts, style controls, and multi-tool generative workflows to produce consistent, production-ready creative output.",
    highlights: [
      "Structured prompt engineering—controlling tone, composition, lighting, and visual consistency",
      "Directing AI-powered image generation, motion clips, and concept storyboards",
      "Combining multiple AI tools intelligently for reliable, high-clarity creative workflows",
    ],
    tags: ["Prompt Architecture", "AI Direction", "Generative Media", "Creative Workflows"],
  },
  {
    id: "graphic-brand",
    number: "02",
    title: "Graphic & Brand Design",
    subtitle: "VISUAL IDENTITY",
    description:
      "Crafting cohesive brand kits, promotional posters, packaging mockups, and social media creatives built on clean typography and hierarchy.",
    highlights: [
      "Promotional posters, banners, social creatives, and brand pitch visuals",
      "Brand identity systems, logo framing, color palettes, and style guides",
      "Strong command over page layout, alignment, typography, and visual balance",
    ],
    tags: ["Canva", "PixelLab", "Brand Kits", "Typography", "Packaging"],
  },
  {
    id: "motion-video",
    number: "03",
    title: "AI Motion Videos & Light Video Editing",
    subtitle: "STORY & MOTION",
    description:
      "Producing engaging AI-assisted motion reels, news/brand promos, and concept sequences from visual scripting to final cut.",
    highlights: [
      "AI-assisted motion videos, CGI-style logo reveals, and promotional reels",
      "Visual scripting, storyboarding, and structured motion pacing",
      "Clean editing—trimming, sequencing, and syncing visuals for digital platforms",
    ],
    tags: ["AI Motion", "Storyboarding", "Video Editing", "CGI Reels"],
  },
  {
    id: "ui-mockups",
    number: "04",
    title: "Interface Mockups & Creative Campaign Support",
    subtitle: "APP & WEB UI/UX",
    description:
      "Translating product ideas into clean, user-friendly mobile app and interactive web interface mockups backed by real visual clarity.",
    highlights: [
      "User-friendly mobile app UI kits and 3D-styled web interface mockups",
      "Multi-theme design systems (Dark Cards, Light Glass, Interactive Prototypes)",
      "Campaign mockups and early-stage creative content for product launches",
    ],
    tags: ["UI/UX Mockups", "HTML/CSS Kits", "3D Web UI", "Campaigns"],
  },
];

export const TEMOSOUND_CHAPTERS: TemoSoundChapter[] = [
  {
    id: "intro",
    slideRange: "01 / 08",
    badge: "Flagship Multi-Skill Build",
    title: "TEMOSOUND — Smart Hardware & Wireless Audio",
    subtitle: "Concept to Working Prototype",
    description:
      "My biggest independent build so far—combining hardware prototype fabrication, mobile UI/UX design, brand visuals, and AI-assisted motion storytelling into one complete product ecosystem.",
    bullets: [
      "Portable digital temperature & humidity monitoring unit with live LCD readout",
      "Wireless voice & text announcement system controlled via companion mobile app",
      "Built independently from concept & graphic branding to working prototype",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-ppt/image22.png",
    galleryImages: [
      "./assets/temosound-ppt/image22.png",
      "./assets/temosound-ppt/image23.png",
      "./assets/temosound-ppt/image30.png",
      "./assets/temosound-ppt/image33.jpeg",
      "./assets/temosound-ppt/image35.jpeg",
    ],
  },
  {
    id: "hardware-reveal",
    slideRange: "02 / 08",
    badge: "3D Motion Showcase · Video 01",
    title: "Acoustic Wave & Hardware Reveal",
    subtitle: "Visual Motion Presentation",
    description:
      "An AI-assisted product reveal sequence highlighting the physical Temosound enclosure, onboard speaker grille, dual control switches, and acoustic wave identity.",
    bullets: [
      "Real-time Humidity (92%) and Temperature (29°C) display on backlit LCD",
      "Custom branded faceplate & protective dual-switch hardware layout",
      "Animated acoustic wave visualization for presentation storytelling",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa77T8Ho.mp4",
    posterSrc: "./assets/temosound-ppt/image26.jpeg",
  },
  {
    id: "smart-monitoring",
    slideRange: "03 / 08",
    badge: "Telemetry & App Sync",
    title: "Smart Temperature Monitoring",
    subtitle: "Real-Time Tracking & Instant Alerts",
    description:
      "Continuous environmental tracking paired with a distraction-free Bluetooth companion app for instant readings and threshold notifications.",
    bullets: [
      "01 · Real-Time Temperature Tracking with accurate live sensor updates",
      "02 · Smart App Integration for wireless monitoring & control",
      "03 · Live Status Indicators directly on device & mobile interface",
      "04 · Instant Alerts & Notifications for sudden temperature spikes",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-ppt/image30.png",
    galleryImages: [
      "./assets/temosound-ppt/image30.png",
      "./assets/temosound-ppt/image29.jpeg",
    ],
  },
  {
    id: "live-alert-video",
    slideRange: "04 / 08",
    badge: "App Telemetry · Video 02",
    title: "Mobile App & Server-Room Alert Demo",
    subtitle: "Live Wireless Monitoring Scenario",
    description:
      "Demonstrating how the Temosound app catches high-temperature spikes (78°C / 96% humidity) remotely so teams can respond immediately.",
    bullets: [
      "Instant Bluetooth pairing state and color-coded status cards",
      "Clear high-contrast typography designed for rapid readability",
      "Supports continuous indoor & critical-zone monitoring",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEaz7e_ac.mp4",
    posterSrc: "./assets/temosound-ppt/image31.jpeg",
  },
  {
    id: "lcd-diagnostics",
    slideRange: "05 / 08",
    badge: "Hardware Diagnostics · Video 03",
    title: "Onboard Sensor & LCD Core Pulse",
    subtitle: "Precision Sensor Feedback",
    description:
      "Close-up motion sequence showcasing the microcontroller-driven LCD telemetry module and DHT sensor array.",
    bullets: [
      "Direct hardware readout even without a phone nearby",
      "Dedicated toggle switches for independent Speaker and Temp modes",
      "Compact, portable white chassis designed for classrooms, labs & halls",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEaxhV0jg.mp4",
    posterSrc: "./assets/temosound-ppt/image32.jpeg",
  },
  {
    id: "wireless-mic",
    slideRange: "06 / 08",
    badge: "Wireless Audio & Sirens · Video 04",
    title: "Wireless Mic, Music & 1000+ Emergency Sirens",
    subtitle: "All-in-One Announcement System",
    description:
      "Turn any smartphone into a wireless microphone through the Temosound speaker—plus stream YouTube audio or trigger 1000+ emergency siren tones on demand.",
    bullets: [
      "Zero external microphone hardware needed—speak directly via the app",
      "Functions as a full wireless speaker with YouTube music playback",
      "Built-in library of 1000+ emergency siren tones for instant alerts",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa6V4JoQ.mp4",
    posterSrc: "./assets/temosound-ppt/image34.jpeg",
    galleryImages: ["./assets/temosound-ppt/image33.jpeg"],
  },
  {
    id: "text-to-announce",
    slideRange: "07 / 08",
    badge: "Real-Time Speech Broadcast",
    title: "Text-to-Announce Smart Interface",
    subtitle: "Type Once, Broadcast Instantly",
    description:
      "Convert typed or preset text messages into clear, real-time spoken announcements wirelessly through the Temosound speaker unit.",
    bullets: [
      "Quick-select announcement presets for offices, schools & events",
      "Supports multilingual messaging including English & Hindi prompts",
      "Bluetooth safety guardrails ensure reliable connected playback",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-ppt/image35.jpeg",
    galleryImages: [
      "./assets/temosound-ppt/image35.jpeg",
      "./assets/temosound-ppt/image36.png",
    ],
  },
  {
    id: "ai-vision",
    slideRange: "08 / 08",
    badge: "Future Vision · Video 05",
    title: "Beyond Sound Into Intelligence",
    subtitle: "Temosound AI Roadmap",
    description:
      "Expanding Temosound from smart hardware into an AI-assisted ambient intelligence platform with predictive thermal alerts and unified 3D web/app experiences.",
    bullets: [
      "Next-gen AI insight layer for proactive heat & environment alerts",
      "Paired with the custom 12-screen App UI/UX Kit & 3D Web Concept",
      "Cohesive visual identity spanning hardware, mobile app, and web",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa6OfFjs.mp4",
    posterSrc: "./assets/temosound-ppt/image40.jpeg",
    galleryImages: [
      "./assets/temosound-ppt/image38.png",
      "./assets/temosound-ppt/image39.png",
    ],
  },
];

export const MOTION_VIDEOS: MotionVideoProject[] = [
  {
    id: "cgi-logo-anim",
    title: "News Brand — CGI Logo Reveal Continuation",
    category: "CGI & Brand Motion",
    client: "News Media Brand Concept",
    description:
      "Dynamic 3D/CGI-inspired logo continuation and broadcast motion bumper crafted for a modern digital news identity.",
    src: "./assets/videos/CGI_Logo_Animation_Continuation.mp4",
    tools: ["AI Motion Workflow", "Visual Scripting", "Color Grading"],
  },
  {
    id: "news-broadcast-reel",
    title: "News Brand — Broadcast Promo Sequence",
    category: "Promotional Motion",
    client: "News Media Brand Concept",
    description:
      "High-energy short-form broadcast motion clip blending clean visual pacing with crisp editorial framing.",
    src: "./assets/videos/1764093749877.mp4",
    tools: ["AI Video Gen", "Pacing & Sync", "Motion Concept"],
  },
  {
    id: "news-motion-01",
    title: "News Brand — Headline Visual Teaser I",
    category: "Social & Broadcast Clip",
    client: "News Media Brand Concept",
    description:
      "Structured storyboarding and generative motion pass designed for social-first news storytelling.",
    src: "./assets/videos/video.mp4",
    tools: ["Storyboarding", "Generative Video", "Editing"],
  },
  {
    id: "news-motion-02",
    title: "News Brand — Editorial Motion Bumper II",
    category: "Broadcast Graphics",
    client: "News Media Brand Concept",
    description:
      "Rapid concept animation exploring broadcast transitions and atmospheric lighting for digital media.",
    src: "./assets/videos/video (1).mp4",
    tools: ["AI Prompting", "Motion Sequencing", "Sound Sync"],
  },
  {
    id: "news-motion-03",
    title: "News Brand — Visual Identity Motion III",
    category: "Brand Motion",
    client: "News Media Brand Concept",
    description:
      "Clean visual narrative reel built to elevate brand recall across short-form social feeds.",
    src: "./assets/videos/video (3).mp4",
    tools: ["Visual Direction", "AI Motion", "Light Editing"],
  },
  {
    id: "news-motion-04",
    title: "News Brand — Campaign Feature Spot IV",
    category: "Campaign Video",
    client: "News Media Brand Concept",
    description:
      "Extended promotional motion sequence demonstrating multi-shot AI visual continuity and clean rhythmic cuts.",
    src: "./assets/videos/video (4).mp4",
    tools: ["Prompt Refinement", "Multi-Shot AI", "Video Editing"],
  },
];

export const INTERACTIVE_KITS: InteractiveKitProject[] = [
  {
    id: "rangoza-kit",
    title: "RANGOZA — Gen Z Indian Streetwear Brand Kit",
    category: "branding",
    categoryLabel: "Logo & Brand Identity Kit",
    clientOrType: "Independent Clothing Brand Concept",
    tagline: "Desi roots, group-chat energy — block-print heritage meets loud Gen Z streetwear.",
    description:
      "A complete interactive HTML brand identity kit featuring an animated continuous-thread paisley (buta) logo, Devanagari & Latin typography (Rozha One + Hind), dye-house color swatches (Indigo, Turmeric, Sindoor), seamless textile patterns, interactive 3D flip T-shirt mockups, packaging, stickers, and neon shopfront.",
    highlights: [
      "Animated SVG paisley mark, lockups, circular stamp & arch monogram",
      "Interactive click-to-flip 3D T-shirt mockups with front & back prints",
      "Kraft hang tags, woven neck label, shopping bag, mailer box & neon sign",
    ],
    tools: ["Brand Identity", "SVG Art Direction", "Typography", "Interactive HTML"],
    htmlSrc: "./assets/kits/rangoza-brand-kit.html",
    accentGradient: "from-amber-400 via-rose-500 to-indigo-600",
    previewBadge: "Interactive Brand Kit",
  },
  {
    id: "vezora-kit",
    title: "VEZORA — Beverages Brand Kit & Packaging Mockups",
    category: "branding",
    categoryLabel: "Logo & Packaging Identity Kit",
    clientOrType: "Independent Beverage & Energy Drink Brand",
    tagline: "Bold purple-and-green visual identity with 15+ can, bottle, and retail mockups.",
    description:
      "Full packaging and brand system for VEZORA Beverages—an Indian mocktail, sparkling drink, and energy beverage label—complete with logo lockups, color palette, typography, 15 flavor can/bottle renders, 24-pack carton, business cards, hoarding banner, and visi-cooler display.",
    highlights: [
      "15 custom vector can & bottle packaging mockups across flavor lines",
      "Retail-ready merch: 24-pack carton, apparel, hoarding & visi-cooler",
      "Purple & neon-green dark/light theme support with Anton & Outfit type",
    ],
    tools: ["Packaging Design", "Logo System", "Brand Guidelines", "Interactive HTML"],
    htmlSrc: "./assets/kits/vezora-brand-kit.html",
    accentGradient: "from-violet-500 via-purple-600 to-emerald-400",
    previewBadge: "15+ Mockups Included",
  },
  {
    id: "temosound-app-ui",
    title: "TEMOSOUND App — Mobile UI/UX Kit",
    category: "uiux",
    categoryLabel: "App UI/UX Design System",
    clientOrType: "Temosound Companion Application",
    tagline: "12 complete mobile screens crafted in dual themes: Dark Cards & Light Glass.",
    description:
      "A comprehensive mobile UI/UX kit for the Temosound smart hardware companion app—covering Bluetooth pairing, live temperature & humidity dashboard, daily analytics bars, wireless microphone, Text-to-Announce, 1000+ siren library, YouTube music player, alerts, settings, and feedback.",
    highlights: [
      "12 fully detailed mobile screens across Dark Cards & Light Glass styles",
      "Complete component library: gauges, waveforms, toggles, cards & pill nav",
      "Designed with 8-pt spacing grid & Plus Jakarta Sans typography",
    ],
    tools: ["Mobile UI/UX", "Design System", "Dual Theme", "HTML/CSS Kit"],
    htmlSrc: "./assets/kits/temosound-app-ui.html",
    accentGradient: "from-teal-300 via-cyan-400 to-orange-300",
    previewBadge: "12 Screens · 2 Themes",
  },
  {
    id: "temosound-web-3d",
    title: "TEMOSOUND Ai — Interactive 3D Website UI",
    category: "uiux",
    categoryLabel: "3D Web UI Concept",
    clientOrType: "Temosound Ai Vision 2027",
    tagline: "Scroll-choreographed Three.js landing page featuring a custom 3D hardware unit & mascot.",
    description:
      "A futuristic dark-space 3D web experience built for Temosound Ai, showcasing a live canvas-textured 3D hardware unit, friendly 3D robot mascot, animated thermometer, live telemetry simulation, 3D tilt feature cards, and soundwave motion.",
    highlights: [
      "Real-time WebGL Three.js scene with animated LCD & audio wave rings",
      "Interactive 3D tilt feature cards & live temperature bar simulation",
      "Responsive layout engineered with Orbitron, Fredoka & Poppins",
    ],
    tools: ["Web UI/UX", "Three.js Concept", "Glassmorphism", "Motion Web"],
    htmlSrc: "./assets/kits/temosound-web-3d.html",
    accentGradient: "from-orange-400 via-pink-500 to-cyan-400",
    previewBadge: "Live 3D Web Concept",
  },
];

// Focused strictly on Professional Freelance Experience & Creative Recognition
export const EXPERIENCE_TIMELINE: TimelineEntry[] = [
  {
    id: "exp-ai-builder",
    period: "Ongoing",
    role: "AI Prompting & Creative Media Associate",
    organization: "Independent Builds & Self-Directed Practice",
    type: "experience",
    summary:
      "Directing generative AI workflows, visual concepts, and interface mockups through structured prompting and iterative creative refinement.",
    points: [
      "Direct visual concepts, brand assets, and clean interface mockups through structured AI prompting and step-by-step refinement.",
      "Create AI-assisted motion videos, short promotional clips, and concept visuals by combining visual scripting with modern generative workflows.",
      "Continuously evaluate new AI models and prompting techniques to maintain precision, speed, and visual consistency.",
    ],
  },
  {
    id: "exp-graphic-designer",
    period: "Ongoing",
    role: "Independent Graphic Designer & Visual Creator",
    organization: "Peer Requests, Local Contacts & Freelance Briefs",
    type: "experience",
    summary:
      "Designing client-ready posters, banners, social media creatives, and brand pitch visuals tailored directly to project goals.",
    points: [
      "Design posters, banners, social media graphics, and brand pitch visuals for peers, colleagues, and local contacts based on direct requirements.",
      "Apply core design fundamentals—page layout, alignment, spacing, and typography—using agile workflows to deliver neat, ready-to-use visuals.",
      "Handle direct feedback and practical revisions smoothly while creating brand & UI mockups to sharpen visual consistency.",
    ],
  },
  {
    id: "rec-graphic-work",
    period: "Credential",
    role: "Certificate of Work — Graphic Design & Creative Events",
    organization: "Freelance Platform & Creative/Tech Initiatives",
    type: "recognition",
    summary:
      "Recognized for delivering client-ready brand visuals, campaign creatives, and hands-on prototype presentations.",
    points: [
      "Awarded a Certificate of Work in Graphic Design for delivering client-ready visuals on a freelance platform.",
      "Recognized across creative & technical initiatives for practical visual execution and multi-skill concept builds (including TemoSound).",
    ],
  },
];

// Exact Bold Key Skills from Kamlesh Kumar's CV (Section 2: KEY SKILLS)
export const TECH_STACK_TOOLS = [
  { name: "AI Prompt Engineering", category: "Generative Workflows", color: "#c481ff" },
  { name: "Generative Workflows", category: "AI Pipelines", color: "#a855f7" },
  { name: "Graphic & Brand Design", category: "Visual Identity", color: "#f59e0b" },
  { name: "AI Motion Videos", category: "Concept Reels", color: "#ec4899" },
  { name: "Video Editing", category: "Light Post-Prod", color: "#38bdf8" },
  { name: "Interface Mockups", category: "App & Web UI", color: "#2dd4bf" },
  { name: "Campaign Support", category: "Creative Assets", color: "#fb923c" },
  { name: "Visual Scripting", category: "Storyboarding", color: "#818cf8" },
  { name: "Brand Identity", category: "Logo & Guides", color: "#facc15" },
  { name: "Typography & Layout", category: "Visual Hierarchy", color: "#34d399" },
];
