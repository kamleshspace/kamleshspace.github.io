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
  "What is KS Space?",
  "Who is Kamlesh?",
  "Tell me about TemoSound",
  "Rangoza & Vezora Branding",
  "Skills & Why Hire Kamlesh?",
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
    id: "avatar-name",
    keywords: [
      "naam",
      "name",
      "tumhara",
      "aapka",
      "tera",
      "called",
      "avatar",
      "bot",
      "assistant",
      "yourself",
      "kaun ho",
    ],
    phrases: [
      "what is your name",
      "who are you",
      "tumhara naam kya hai",
      "aapka naam",
      "your name",
      "tum kaun ho",
    ],
    buildAnswer: () =>
      `मैं KS Avatar हूँ — यानि Kamlesh Kumar (Kamlesh Space) का आधिकारिक AI अवतार! मैं खासतौर पर कमलेश के पोर्टफोलियो, उनके प्रोजेक्ट्स, तकनीकी व क्रिएटिव स्किल्स, KS Space प्रोग्राम, और Kamlesh Professional CV व Resume के बारे में HR, रिक्रूटर्स और विज़िटर्स की पूरी मदद करने के लिए ट्रेंड हूँ।`,
    followUpChips: ["What is KS Space?", "Who is Kamlesh?", "Skills & Why Hire Kamlesh?"],
  },
  {
    id: "ks-space",
    keywords: [
      "ks",
      "kk",
      "space",
      "program",
      "virtual",
      "identity",
      "symbol",
      "emblem",
      "monogram",
      "meaning",
      "kyo",
      "kyu",
      "kyon",
      "rakha",
      "reason",
    ],
    phrases: [
      "what is ks space",
      "why ks",
      "why not kk",
      "ks kyu",
      "ks kyo",
      "kamlesh space",
      "ks logo",
      "kk kyu nahi",
    ],
    buildAnswer: () =>
      `बहुत बढ़िया सवाल! आमतौर पर नाम से initials "KK" (Kamlesh Kumar) बनते हैं, लेकिन कमलेश ने जानबूझकर "KS" नाम और "KS Space" ब्रांड चुना — क्योंकि KS उनके खुद के एक डिजिटल प्रोग्राम, वर्चुअल स्पेस (Virtual Space) और डिजिटल पहचान (Digital Identity) का प्रतीक है।\n\n• KS = Kamlesh Space: यह वह आधुनिक डिजिटल प्लेटफॉर्म और वर्चुअल स्पेस है जहाँ कमलेश अपने सारे क्रिएटिव प्रोजेक्ट्स, AI प्रॉम्प्टिंग, ब्रांड डिज़ाइन, मोशन मीडिया और 3D वेब एक्सपेरिमेंट्स को एक प्रोफेशनल रूप में दुनिया के सामने लाते हैं।\n• KS Logo: गोल्डन और फ्यूचरिस्टिक KS सिंबल सिर्फ अक्षर नहीं, बल्कि कमलेश की क्रिएटिव सोच, तेज़ सीखने की क्षमता और डिजिटल युग में उनकी स्वतंत्र ब्रांड आइडेंटिटी को दर्शाता है।`,
    followUpChips: ["Who is Kamlesh?", "Tell me about TemoSound", "Skills & Why Hire Kamlesh?"],
  },
  {
    id: "identity",
    keywords: [
      "who",
      "kamlesh",
      "about",
      "intro",
      "introduce",
      "profile",
      "bio",
      "background",
      "kaun",
      "designer",
      "role",
      "achiever",
      "personality",
      "tareef",
      "biodata",
    ],
    phrases: [
      "who is kamlesh",
      "tell me about kamlesh",
      "about kamlesh",
      "kamlesh kumar",
      "biodata",
      "bio data",
    ],
    buildAnswer: () =>
      `${OWNER.name} (${OWNER.brandName}) एक बेहद प्रतिभाशाली, तेज़ सोच वाले और स्व-प्रेरित (Self-Driven) ${OWNER.role} हैं, जो ${OWNER.location} से हैं। Final-year BCA के छात्र होते हुए भी कमलेश की रचनात्मक समझ और तकनीकी पकड़ उन्हें एक सच्चा "Job Achiever" बनाती है।\n\n• क्यों कमलेश खास हैं: वे सिर्फ डिज़ाइन ही नहीं बनाते, बल्कि Structured AI Prompting, Graphic & Brand Design, Motion Media और UI/UX Prototyping को जोड़कर किसी भी आइडिया को तेज़ी से एक वास्तविक, प्रोफेशनल प्रोडक्ट में बदल देते हैं।\n• सिद्ध क्षमता (Proven Execution): उन्होंने TEMOSOUND (हार्डवेयर + ऐप UI + 16-स्लाइड प्रेजेंटेशन + 3D वेब) से लेकर Rangoza और Vezora जैसे कंप्लीट ब्रांड किट्स और इंटरैक्टिव 3D गेम्स खुद खड़े किए हैं।\n\nPortfolio Note: पहले उनका पूरा ध्यान सिर्फ प्रैक्टिकल सीखने और प्रोजेक्ट्स बनाने पर था—अब यह नया पोर्टफोलियो (Kamlesh Space) उनके पूरे काम और काबिलियत को दुनिया के सामने पेश करता है।`,
    followUpChips: ["What is KS Space?", "Skills & Why Hire Kamlesh?", "Tell me about TemoSound"],
  },
  {
    id: "why-hire",
    keywords: [
      "hire",
      "hiring",
      "hr",
      "recruiter",
      "interview",
      "select",
      "selected",
      "talent",
      "mind",
      "smart",
      "brain",
      "dimag",
      "why hire",
      "suitable",
      "fit",
      "candidate",
      "worth",
    ],
    phrases: [
      "why hire kamlesh",
      "skills & why hire kamlesh",
      "for hr",
      "should we hire",
      "strengths of kamlesh",
    ],
    buildAnswer: () =>
      `HR और Hiring Leads के लिए — कमलेश कुमार एक ऐसी Rare Talent हैं जो तेज़ी से सीखने वाले (Fast Learner), Visual-First और AI-Native क्रिएटिव प्रोफेशनल हैं:\n\n1. Sharp Creative Brain & Execution Speed: वे कच्चे (messy) विचारों को कम समय में साफ-सुथरे ब्रांड किट्स, वीडियो रील्स, UI मॉकअप्स और इंटरैक्टिव अनुभव में बदल देते हैं।\n2. Complete Product Mindset: केवल एक पोस्टर नहीं—कमलेश पूरा इकोसिस्टम सोचते हैं (जैसे TEMOSOUND में फिजिकल डिवाइस, मोबाइल ऐप की 12 स्क्रीन्स, 16-स्लाइड पिच डेक और 3D वेब अवतार)।\n3. Multi-Tool & AI Mastery: वे AI को स्मार्ट निर्देश (Prompt Engineering) देकर आउटपुट की क्वालिटी, टोन और विज़ुअल कंसिस्टेंसी को प्रोफेशनल स्तर पर कंट्रोल करते हैं।\n4. Consistent Academic & Practical Growth: BCA में लगातार बढ़ते SGPA (8.17 → 8.50) के साथ 100% प्रैक्टिकल प्रोजेक्ट पोर्टफोलियो उनकी मेहनत और लगन का पक्का प्रमाण है।`,
    followUpChips: ["Education, CV & Contact", "Tell me about TemoSound", "What is KS Space?"],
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
      `TEMOSOUND कमलेश का फ्लैगशिप इंडिपेंडेंट प्रोजेक्ट है—एक पोर्टेबल Smart Temperature Display और Wireless Announcement System, जिसे उन्होंने फिजिकल प्रोटोटाइप से लेकर मोबाइल ऐप UI और 16-स्लाइड प्रोडक्ट प्रेजेंटेशन तक खुद डिजाइन व प्रस्तुत किया है।\n\n• Hardware & Telemetry: बैकलिट LCD (29°C / 92% RH), DHT सेंसर, Speaker व Temp रॉकर स्विच, और सर्वर-रूम ओवरहीट अलर्ट (78°C / 96% RH) सिनेरियो।\n• Wireless Audio & App: स्मार्टफोन Bluetooth ऐप से बिना अलग माइक के Wireless Mic ब्रॉडकास्ट, YouTube/म्यूज़िक स्पीकर प्लेबैक, Text-to-Announce (English & Hindi), बिल्ट-इन साउंड लाइब्रेरी और 1000+ इमरजेंसी सायरन।\n• Critical Sectors: Laboratories, Server Rooms, Clean Rooms, Greenhouses, Warehouses, Seed Storage, Pharmaceuticals और Blood Banks के लिए उपयुक्त।\n• Deck Highlights: ${TEMOSOUND_HIGHLIGHT_TITLES}, और अंत में "Beyond Sound Into Intelligence — TEMOSOUND Ai Vision 2027".`,
    followUpChips: ["Temosound UI/UX & 3D Web Kits", "Rangoza & Vezora Branding", "Skills & Why Hire Kamlesh?"],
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
      return `"Work & Creative Builds" के अंतर्गत कमलेश ने दो बेहद प्रीमियम और लाइव इंटरैक्टिव ब्रांड किट्स बनाए हैं:\n\n1. ${rangoza?.title}: ${rangoza?.tagline} इसमें एनिमेटेड पैस्ले (बूटा) सिंबल, देवनागरी + लैटिन टाइपोग्राफी (Rozha One + Hind), इंडिगो/हल्दी/सिंदूर रंग पैलेट, 3D फ्लिप टी-शर्ट मॉकअप्स, हैंग-टैग और नियॉन शॉपफ्रंट शामिल हैं। Tools: ${rangoza?.tools.join(", ")}.\n\n2. ${vezora?.title}: ${vezora?.tagline} इसमें मॉकटेल व एनर्जी ड्रिंक्स की 15+ फ्लेवर कैन/बोतल रेंडर्स, डार्क/लाइट थीम, 24-पैक कार्टन और होर्डिंग पैकेजिंग डिज़ाइन दिखती है। Tools: ${vezora?.tools.join(", ")}.`;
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
      return `App UI और 3D Web UI Kits सेक्शन में कमलेश ने दो बेहतरीन इंटरैक्टिव प्रोटोटाइप बनाए हैं:\n\n1. ${appKit?.title}: ${appKit?.tagline} — 12 मोबाइल स्क्रीन्स जिनमें Bluetooth पेयरिंग, लाइव टेम्परेचर/ह्यूमिडिटी डैशबोर्ड, वायरलेस माइक, Text-to-Announce और 1000+ सायरन कंट्रोल 8-pt ग्रिड पर डिज़ाइन किए गए हैं।\n\n2. ${webKit?.title}: ${webKit?.tagline} — कस्टम 3D हार्डवेयर यूनिट, 3D रोबोट मैस्कॉट और लाइव टेलीमेट्री सिमुलेशन कार्ड्स के साथ।`;
    },
    followUpChips: ["Tell me about TemoSound", "Motion Videos & News Reels", "Skills & Why Hire Kamlesh?"],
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
      `कमलेश के पोर्टफोलियो में ${MOTION_VIDEOS.length} News Media ब्रांड मोशन वीडियोज़ और ${TEMOSOUND_CHAPTERS.filter((c) => c.mediaType === "video").length} TEMOSOUND प्रोडक्ट मोशन वीडियोज़ (KS Studio ब्रांडिंग के साथ) शामिल हैं:\n\n• News Brand Collection: ${MOTION_VIDEOS.map((v) => v.title.replace("News Brand — ", "")).join(", ")}.\n• Workflow Mastery: विज़ुअल स्क्रिप्टिंग, स्टोरीबोर्डिंग, AI वीडियो डायरेक्शन और प्रोफेशनल एडिटिंग व पेसिंग।`,
    followUpChips: ["Rangoza & Vezora Branding", "Skills & Why Hire Kamlesh?", "Why the 3D Games?"],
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
      return `कमलेश की प्रमुख स्किल्स (Kamlesh Professional CV और 3D Aqua Playground में प्रदर्शित) 4 मुख्य स्तंभों पर आधारित हैं:\n• ${capSummary}\n\n• Key Skill Areas: ${stack}.\n• Daily Tools & Craft: Canva, PixelLab, स्ट्रक्चर्ड AI प्रॉम्प्ट डायरेक्शन (tone, lighting और visual consistency कंट्रोल), स्टोरीबोर्डिंग, लेआउट और टाइपोग्राफी।\n• Mindset: हमेशा कुछ नया सीखते रहना (जैसे VFX और डायनामिक एनीमेशन) और हर काम को ज़िम्मेदारी व क्रिएटिविटी के साथ समय पर पूरा करना।`;
    },
    followUpChips: ["Why Hire Kamlesh?", "Why the 3D Games?", "Education, CV & Contact"],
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
      `पोर्टफोलियो के इंटरैक्टिव 3D गेम्स — Peepal Gatta Taash Deck, Gaon Ki Mitti Kanche और Key Skills Aqua Playground — कमलेश की अनोखी सोच का उदाहरण हैं। आम सादे रिज्यूमे की जगह वे चाहते थे कि HR और क्रिएटिव लीड्स खेल-खेल में उनकी 3D विज़ुअल सोच, भारतीय संस्कृति से जुड़ाव और UI/UX डिज़ाइन की गहराई खुद महसूस कर सकें!`,
    followUpChips: ["What is KS Space?", "Tell me about TemoSound", "Skills & Why Hire Kamlesh?"],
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
      return `कमलेश का व्यावहारिक अनुभव और उपलब्धियाँ:\n\n${lines}`;
    },
    followUpChips: ["Education, CV & Contact", "Skills & Why Hire Kamlesh?", "Rangoza & Vezora Branding"],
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
      `शिक्षा एवं प्रमाणपत्र (Education & Credentials):\n• BCA (Bachelor of Computer Applications) — Pandit Deendayal Upadhyaya Shekhawati University (PDUSU), Final Year / Sem 5 (लगातार बढ़ता SGPA: Sem 1: 8.17 → Sem 2: 8.24 → Sem 3: 8.40 → Sem 4: 8.50 SGPA — शानदार एकाग्रता व प्रगति!)।\n• Class XII (Arts, CBSE): 85% | Class X (RBSE): 75%.\n• Certifications: RKCL RS-CIT & Computer Fundamentals, तथा Graphic Design में Certificate of Work.\n\nDirect Contact & Documents:\n• Email: ${OWNER.email}\n• Phone: ${OWNER.phone}\n• Location: ${OWNER.location}\n• Documents: आप पेज के Hero या Contact सेक्शन से Kamlesh Professional CV और Kamlesh Resume कभी भी खोल या डाउनलोड कर सकते हैं।`,
    followUpChips: ["What is KS Space?", "Skills & Why Hire Kamlesh?", "Tell me about TemoSound"],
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
        "आप कमलेश के पोर्टफोलियो, KS Space, TEMOSOUND, Rangoza/Vezora, उनकी स्किल्स, एजुकेशन, Kamlesh Professional CV या Kamlesh Resume के बारे में कुछ भी पूछ सकते हैं!",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  const lower = query.toLowerCase();
  const tokens = tokenize(query);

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

  const isGreeting =
    tokens.length <= 4 && tokens.some((t) => GREETING_WORDS.has(t));
  if (isGreeting) {
    return {
      topicId: "greeting",
      answer:
        "नमस्ते! मैं KS Avatar हूँ — कमलेश कुमार (Kamlesh Space) का AI अवतार। आप मुझसे कमलेश के पोर्टफोलियो, KS Space के बारे में, उनके प्रोजेक्ट्स (TEMOSOUND, Rangoza, Vezora), उनकी स्किल्स, या Kamlesh Professional CV और Resume के बारे में कुछ भी पूछ सकते हैं!",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  return {
    topicId: "off-topic",
    answer:
      "मैं KS Avatar (कमलेश का AI अवतार) हूँ और खासतौर पर कमलेश कुमार के पोर्टफोलियो, KS Space, उनके प्रोजेक्ट्स, स्किल्स, CV और Resume की जानकारी देने के लिए ट्रेंड हूँ। आप उनसे जुड़ी कोई भी बात पूछ सकते हैं!",
    followUpChips: [...AVATAR_QUICK_CHIPS],
  };
}
