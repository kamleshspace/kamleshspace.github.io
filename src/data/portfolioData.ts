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
  slideLayout?:
    | "cover"
    | "what-is"
    | "apps-features"
    | "smart-temp"
    | "wireless-mic"
    | "sound-library"
    | "use-cases"
    | "text-announce"
    | "earlier-ui"
    | "ai-update"
    | "vision-2027";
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
    tags: ["AI Motion", "Storyboarding", "Video Editing", "Visual Pacing"],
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
    tags: ["UI/UX Mockups", "3D Web UI", "Campaigns"],
  },
];

export const TEMOSOUND_CHAPTERS: TemoSoundChapter[] = [
  {
    id: "deck-01-cover",
    slideRange: "01 / 16",
    badge: "Flagship Product Deck · Slide 01",
    title: "TEMOSOUND — Smart Temp & Wireless Audio",
    subtitle: "Product Presentation Cover",
    description:
      "An advanced temperature monitoring unit engineered with wireless voice announcement capabilities—built independently from physical hardware prototype to companion mobile application.",
    bullets: [
      "Real-time LCD temperature (29°C) and humidity (92%) display module",
      "Integrated wireless voice announcement & emergency siren speaker system",
      "Unified hardware enclosure, custom branding, and mobile UI ecosystem",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image1.png",
    slideLayout: "cover",
  },
  {
    id: "deck-02-lcd-video",
    slideRange: "02 / 16",
    badge: "Hardware Diagnostics · Video 01",
    title: "Onboard Sensor & LCD Telemetry Pulse",
    subtitle: "Live Unit Demonstration",
    description:
      "Close-up product sequence showcasing the physical Temosound faceplate, backlit green LCD sensor readout, tactile Speaker/Temp rocker switches, and onboard speaker grille.",
    bullets: [
      "Direct standalone readout even without a smartphone connected",
      "Dual hardware switches for independent Speaker and Temperature modes",
      "Portable white cabinet tailored for labs, classrooms, and storage rooms",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEaxhV0jg.mp4",
    posterSrc: "./assets/temosound-deck/image4.jpeg",
  },
  {
    id: "deck-03-what-is",
    slideRange: "03 / 16",
    badge: "System Architecture · Slide 03",
    title: "What is TEMOSOUND?",
    subtitle: "All-in-One Temp Monitor + Wireless Mic",
    description:
      "TEMOSOUND is a connected temperature device with companion mobile app support, a built-in wireless microphone mode (no extra mic needed), standard speaker playback, and 1000+ emergency siren alerts.",
    bullets: [
      "Speak directly through the mobile app using the built-in wireless mic feature",
      "Operates seamlessly as both a regular speaker and emergency announcer",
      "Instant access to 1000+ emergency siren sounds during urgent alerts",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image7.png",
    slideLayout: "what-is",
  },
  {
    id: "deck-04-wave-video",
    slideRange: "04 / 16",
    badge: "3D Motion Reveal · Video 02",
    title: "Acoustic Wave & Hardware Reveal",
    subtitle: "AI-Assisted Product Showcase",
    description:
      "Animated acoustic wave motion sequence highlighting the Temosound hardware enclosure, branded badge seal, and sound-projection speaker array.",
    bullets: [
      "Combines physical prototype photography with dynamic soundwave motion",
      "Highlights real-time sensor placement and ventilated acoustic grille",
      "Designed for high-impact flagship product storytelling",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa77T8Ho.mp4",
    posterSrc: "./assets/temosound-deck/image8.jpeg",
  },
  {
    id: "deck-05-app-features",
    slideRange: "05 / 16",
    badge: "Companion Mobile App · Slide 05",
    title: "Apps & Remote Control Features",
    subtitle: "Smart App Ecosystem Overview",
    description:
      "Temosound unites temperature sensing, companion app telemetry, and wireless announcements—helping users monitor live readings, get alerts, and broadcast communications remotely.",
    bullets: [
      "Branded dark splash experience introducing Temosound mobile controls",
      "Unified wireless gateway linking hardware switches with Android screens",
      "Fast remote monitoring and multi-mode audio triggering from one place",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image9.jpeg",
    slideLayout: "apps-features",
  },
  {
    id: "deck-06-alert-video",
    slideRange: "06 / 16",
    badge: "Server-Room Telemetry · Video 03",
    title: "Live Thermal Alert & App Sync Demo",
    subtitle: "Critical Threshold Scenario",
    description:
      "Motion demonstration showing the Temosound app catching sudden high-temperature (78°C) and humidity (96%) spikes in a server room for immediate operator response.",
    bullets: [
      "Live Bluetooth connection indicator paired with color-coded telemetry cards",
      "High-contrast typographic readout built for quick emergency scanning",
      "Protects critical server racks and sensitive storage zones continuously",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEaz7e_ac.mp4",
    posterSrc: "./assets/temosound-deck/image10.jpeg",
  },
  {
    id: "deck-07-temp-monitoring",
    slideRange: "07 / 16",
    badge: "Core Feature 01–04 · Slide 07",
    title: "Smart Temperature Monitoring",
    subtitle: "Disconnected & Connected Live UI",
    description:
      "Four coordinated monitoring capabilities—Real-Time Tracking, Smart App Integration, Instant Alerts, and Live Status Indicators—shown across Disconnected (00) and Connected (29°C / 84%) app states.",
    bullets: [
      "01 · Real-Time Temperature Tracking with continuous sensor refresh",
      "02 · Smart App Integration for wireless monitoring & timestamped logs",
      "03 · Instant Alerts & Notifications on sudden temperature changes",
      "04 · Clear Connected (29°C / 84% RH) vs Disconnected visual states",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image14.png",
    galleryImages: [
      "./assets/temosound-deck/image13.jpeg",
      "./assets/temosound-deck/image14.png",
    ],
    slideLayout: "smart-temp",
  },
  {
    id: "deck-08-mic-video",
    slideRange: "08 / 16",
    badge: "Wireless Broadcast · Video 04",
    title: "Office Wireless Voice & Speaker Demo",
    subtitle: "Live Communication Workflow",
    description:
      "Workplace scenario illustrating seamless smartphone-to-speaker voice broadcasting without external wired microphone setup.",
    bullets: [
      "Instant wireless announcement workflow right from a manager's phone",
      "Clean, reliable audio routing for halls, offices, and institutions",
      "Demonstrates practical day-to-day usefulness beyond lab monitoring",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa6V4JoQ.mp4",
    posterSrc: "./assets/temosound-deck/image15.jpeg",
  },
  {
    id: "deck-09-wireless-mic",
    slideRange: "09 / 16",
    badge: "Wireless Audio · Slide 09",
    title: "Wireless Mic, Music & 1000+ Emergency Sirens",
    subtitle: "Multi-Mode Acoustic System",
    description:
      "Turn any smartphone into a live microphone routed directly through the Temosound speaker, stream YouTube music like a full wireless speaker, or fire 1000+ emergency siren tones on demand.",
    bullets: [
      "Dedicated mobile mic interface with one-tap live ON/OFF toggle control",
      "Dual capability: direct voice broadcast or regular wireless music speaker",
      "Massive 1000+ emergency siren library for rapid crisis preparedness",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image16.jpeg",
    slideLayout: "wireless-mic",
  },
  {
    id: "deck-10-sound-library",
    slideRange: "10 / 16",
    badge: "More Features · Slide 10",
    title: "Application Features — Sound Library",
    subtitle: "Searchable Audio & Feature Hub",
    description:
      "Temosound includes a built-in sound library integration alongside quick access to Text-to-Announce, YouTube playback, and developer project modules so teams can pick and trigger clean audio fast.",
    bullets: [
      "01 · Built-in Freesound-powered library to preview and trigger sound clips",
      "Dedicated hub linking Sound Library, Text-to-Announce, and YouTube tools",
      "Quick access cards for Developer Profile, Project Details, and Galleries",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image18.jpeg",
    galleryImages: [
      "./assets/temosound-deck/image17.jpeg",
      "./assets/temosound-deck/image18.jpeg",
      "./assets/temosound-deck/image19.jpeg",
    ],
    slideLayout: "sound-library",
  },
  {
    id: "deck-11-use-cases",
    slideRange: "11 / 16",
    badge: "Industry Applications · Slide 11",
    title: "Critical Environments & Use Cases",
    subtitle: "8 High-Sensitivity Sectors",
    description:
      "Engineered for mission-critical spaces—Laboratories, Server Rooms, Clean Rooms, Greenhouses, Warehouses, Seed Storage, Pharmaceuticals, and Blood Banks—combining thermal safety with instant audio alerts.",
    bullets: [
      "Laboratories, Clean Rooms, & Pharmaceuticals needing tight thermal stability",
      "Server Rooms, Blood Banks, & Seed Storage requiring immediate spike alerts",
      "Warehouses & Greenhouses combining environment tracking with PA voice",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image20.png",
    slideLayout: "use-cases",
  },
  {
    id: "deck-12-text-announce",
    slideRange: "12 / 16",
    badge: "Speech Synthesis · Slide 12",
    title: "Text-to-Announcement Feature",
    subtitle: "Type Message, Broadcast Wirelessly",
    description:
      "Converts typed or pre-saved messages into crisp wireless voice announcements in real time—complete with Bluetooth safety checks and English + Hindi announcement support.",
    bullets: [
      "Instant ANNOUNCE trigger button with live typed message composer",
      "Supports bilingual messaging (English & Hindi scripts) cleanly",
      "Built-in Bluetooth connection notice prevents disconnected playback errors",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image21.jpeg",
    slideLayout: "text-announce",
  },
  {
    id: "deck-13-earlier-ui",
    slideRange: "13 / 16",
    badge: "UI Evolution · Slide 13",
    title: "Earlier App Interface Portfolio",
    subtitle: "6-Screen Mobile Design Breakdown",
    description:
      "A complete look at the earlier Temosound Android interface family—crafted with clear color hierarchy and direct action buttons for thermal cards, wireless mic control, and developer attribution.",
    bullets: [
      "Digital Temperature Monitor & Speaker quick-launch color cards",
      "Integrated Voice Mic, Sound Library, Text-to-Announce & About screens",
      "Functional, user-first layout built for reliable daily hardware control",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image24.jpeg",
    galleryImages: [
      "./assets/temosound-deck/image17.jpeg",
      "./assets/temosound-deck/image16.jpeg",
      "./assets/temosound-deck/image24.jpeg",
      "./assets/temosound-deck/image9.jpeg",
      "./assets/temosound-deck/image25.jpeg",
      "./assets/temosound-deck/image19.jpeg",
    ],
    slideLayout: "earlier-ui",
  },
  {
    id: "deck-14-new-update",
    slideRange: "14 / 16",
    badge: "Next Generation · Slide 14",
    title: "New Update — Beyond Sound Into Intelligence",
    subtitle: "AI Upgrade Announcement",
    description:
      "Introducing the next evolution of Temosound: moving from manual monitoring and broadcast into proactive AI-assisted environmental & acoustic intelligence.",
    bullets: [
      "Bridges physical Temosound hardware with smart AI diagnostic workflows",
      "Refreshed futuristic brand badge combining Acoustic Core & Ai mark",
      "Foundation for automated thermal warnings & smart announcement routing",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image26.jpg",
    slideLayout: "ai-update",
  },
  {
    id: "deck-15-ai-video",
    slideRange: "15 / 16",
    badge: "Future Motion · Video 05",
    title: "Temosound AI Intelligence Motion",
    subtitle: "Generative Futuristic Sequence",
    description:
      "Futuristic AI motion sequence visualizing soundwaves merging into intelligent neural telemetry streams for next-gen Temosound connected ecosystems.",
    bullets: [
      "High-contrast cyber-acoustic wave visualization & particle tunnel",
      "Represents predictive anomaly detection before hardware thresholds trip",
      "Synchronized with upcoming Temosound AI web & mobile kits",
    ],
    mediaType: "video",
    mediaSrc: "./assets/temosound-ppt/VAHEa6OfFjs.mp4",
    posterSrc: "./assets/temosound-deck/image28.jpeg",
  },
  {
    id: "deck-16-vision-2027",
    slideRange: "16 / 16",
    badge: "Closing Roadmap · Slide 16",
    title: "TEMOSOUND Ai Vision 2027",
    subtitle: "Product Roadmap Finale",
    description:
      "The 2027 vision card bringing together Temosound hardware, AI intelligence, mobile UI/UX kits, and interactive 3D web experiences under one unified brand identity.",
    bullets: [
      "Cohesive product ecosystem spanning Hardware, Android App, and 3D Web",
      "Ready to expand with modular smart sensors and AI voice features",
      "Explorable live inside my Work & Creative Builds UI/UX Showcase below",
    ],
    mediaType: "image",
    mediaSrc: "./assets/temosound-deck/image29.jpg",
    slideLayout: "vision-2027",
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
    tools: ["Mobile UI/UX", "Design System", "Dual Theme"],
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
    tools: ["Web UI/UX", "Glassmorphism", "Motion Web"],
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
