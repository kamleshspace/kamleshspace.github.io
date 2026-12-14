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
  "What is KS Space?",
  "Why is Demo Sound special?",
  "How is Kamlesh in a job?",
  "Why hire Kamlesh?",
  "CV, Resume & Contact",
] as const;

type Lang = "hi" | "en";

interface KnowledgeEntry {
  id: string;
  keywords: string[];
  phrases: string[];
  buildAnswer: (lang: Lang) => string;
  followUpChips: string[];
}

const TEMOSOUND_HIGHLIGHT_TITLES = TEMOSOUND_CHAPTERS.slice(0, 6)
  .map((c) => c.title.replace("TEMOSOUND — ", ""))
  .join(", ");

const OFF_TOPIC_MARKERS = [
  "prime minister",
  "pradhan mantri",
  "pradhanmantri",
  "president",
  "rashtrapati",
  "modi",
  "rahul",
  "cricket",
  "ipl",
  "weather",
  "temperature today",
  "news today",
  "bitcoin",
  "stock market",
  "capital of",
  "who won",
  "recipe",
  "movie",
  "bollywood",
  "joke",
];

const HINGLISH_HINTS = new Set([
  "kya",
  "kaun",
  "kon",
  "kaisa",
  "kaisi",
  "kaise",
  "kyu",
  "kyon",
  "kyo",
  "tum",
  "tumhara",
  "tumhari",
  "aap",
  "aapka",
  "aapki",
  "uska",
  "uski",
  "uske",
  "unke",
  "batao",
  "bataye",
  "bataiye",
  "hai",
  "hain",
  "ho",
  "naam",
  "kaam",
  "rakha",
  "rakhna",
  "chahiye",
  "kyunki",
  "aur",
  "par",
  "mein",
  "me",
  "ke",
  "baare",
  "bare",
  "kis",
  "banaya",
  "kara",
  "kiya",
  "padhai",
  "naukri",
  "swabhav",
  "tareef",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+/.-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function detectLanguage(rawQuery: string, tokens: string[]): Lang {
  if (/[\u0900-\u097F]/.test(rawQuery)) return "hi";
  const hitCount = tokens.filter((t) => HINGLISH_HINTS.has(t)).length;
  return hitCount >= 1 ? "hi" : "en";
}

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
      "who are you",
      "kaun ho",
      "kon ho",
    ],
    phrases: [
      "what is your name",
      "who are you",
      "tumhara naam kya hai",
      "aapka naam",
      "your name",
      "tum kaun ho",
      "tum kon ho",
      "tera naam",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `मेरा नाम "कमलेश अवतार" (Kamlesh Avatar) है — मैं कमलेश कुमार (Kamlesh Space) का पर्सनल AI अवतार हूँ!\n\nमैं कमलेश के पूरे पोर्टफोलियो, उनके KS Space डिजिटल प्रोग्राम, TEMOSOUND हार्डवेयर व सॉफ्टवेयर प्रोजेक्ट, Rangoza व Vezora ब्रांड किट्स, स्किल्स, बिहेवियर, एजुकेशन और Kamlesh Professional CV व Resume से जुड़े हर सवाल का जवाब देने के लिए तैयार हूँ।`
        : `My name is Kamlesh Avatar — I am Kamlesh Kumar's (Kamlesh Space) personal AI assistant!\n\nYou can ask me anything directly about Kamlesh's portfolio, his KS Space digital program, his flagship TEMOSOUND hardware & software project, Rangoza & Vezora brand kits, skills, behavior & work ethic, BCA academics, and Kamlesh Professional CV & Resume.`,
    followUpChips: ["Who is Kamlesh?", "What is KS Space?", "Why hire Kamlesh?"],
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
      "logo",
      "kya-kya",
    ],
    phrases: [
      "what is ks space",
      "why ks",
      "why not kk",
      "ks kyu",
      "ks kyo",
      "kamlesh space",
      "ks space par",
      "ks logo",
      "kk kyu nahi",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `आमतौर पर नाम से "KK" (Kamlesh Kumar) बनता, लेकिन कमलेश ने "KS" यानी "KS Space" (Kamlesh Space) चुना — क्योंकि KS उनकी खुद की बनाई एक डिजिटल पहचान, वर्चुअल स्पेस (Virtual Space) और क्रिएटिव प्रोग्राम का नाम है!\n\nKS Space पर कमलेश ने क्या-क्या बनाया है:\n• TEMOSOUND (Demo Sound): पूरा हार्डवेयर प्रोटोटाइप, 12-स्क्रीन Android App UI, 3D Web कॉन्सेप्ट, मोशन वीडियोज़ और 16-स्लाइड प्रेजेंटेशन।\n• ब्रांड आइडेंटिटी व पैकेजिंग: Rangoza (स्ट्रीटवियर ब्रांड किट) और Vezora (बेवरेज पैकेजिंग किट) इंटरैक्टिव 3D मॉकअप्स के साथ।\n• KS Studio मोशन वीडियोज़: 6 न्यूज/ब्रांड CGI मोशन रील्स और TEMOSOUND के 5 प्रोडक्ट वीडियोज़।\n• इंटरैक्टिव 3D अनुभव: Studio K.S. ज़ूम रूम, 3D Aqua Skills Playground, Peepal Gatta Taash और Gaon Ki Mitti Kanche गेम्स, और यह Kamlesh Avatar AI!\n\nगोल्डन KS लोगो कमलेश की स्मार्ट सोच, डिजिटल इनोवेशन और तेज़ सीखने की क्षमता का प्रतीक है।`
        : `Even though Kamlesh Kumar's initials would normally be "KK", Kamlesh intentionally chose "KS" — short for KS Space (Kamlesh Space) — because it is his personal Digital Identity Program, Virtual Creative Space, and KS Logo emblem!\n\nWhat Kamlesh built across KS Space:\n• TEMOSOUND (Flagship Flexible Project): End-to-end hardware + software prototype, 12-screen mobile app UI, 3D web concept, 5 product videos, and a 16-slide showcase deck.\n• Full Brand Kits: Rangoza (Heritage Streetwear) and Vezora (Premium Beverage Packaging) with interactive 3D mockups.\n• KS Studio Motion Reels: 6 News Media CGI/brand videos plus 5 TEMOSOUND product videos.\n• Interactive 3D Experiences: Studio K.S. zoom room, 3D Key Skills Aqua Playground, Peepal Gatta Taash, Gaon Ki Mitti Kanche games, and Kamlesh Avatar AI.`,
    followUpChips: ["Why is Demo Sound special?", "How is Kamlesh in a job?", "CV, Resume & Contact"],
  },
  {
    id: "behavior-job",
    keywords: [
      "behavior",
      "behaviour",
      "nature",
      "swabhav",
      "attitude",
      "personality",
      "job",
      "naukri",
      "work",
      "ethic",
      "discipline",
      "hire",
      "hiring",
      "hr",
      "recruiter",
      "interview",
      "select",
      "talent",
      "brain",
      "dimag",
      "smart",
      "kaisa",
      "kaisi",
      "achiever",
      "fit",
      "team",
    ],
    phrases: [
      "how is kamlesh in a job",
      "why hire kamlesh",
      "kamlesh behavior",
      "kamlesh ka behavior",
      "kamlesh job mein kaisa",
      "work ethic",
      "should we hire",
      "why select kamlesh",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `कमलेश एक शांत स्वभाव वाले, बेहद अनुशासित, भरोसेमंद और तेज़ी से सीखने वाले (Fast Learner) क्रिएटिव प्रोफेशनल हैं — जॉब में वे किसी भी टीम के लिए एक सच्चे "Job Achiever" साबित होते हैं:\n\n• बिहेवियर और वर्क एथिक: कमलेश बिना घमंड के हर फीडबैक को तुरंत अपनाते हैं, काम को ज़िम्मेदारी और साफ़-सफाई से पूरा करते हैं, और टीम के साथ मिलकर सकारात्मक माहौल बनाए रखते हैं।\n• मल्टी-स्किल्ड दिमाग (Multi-Skilled Problem Solver): किसी कंपनी को सिर्फ एक डिज़ाइनर ही नहीं—कमलेश में AI Prompt Engineering, Graphic Design, Motion Videos, App/Web UI Mockups और 3D Visuals सबका दुर्लभ कॉम्बिनेशन मिलता है।\n• तेज़ आउटपुट और लगातार प्रगति: BCA में लगातार बढ़ते SGPA (8.17 → 8.50) के साथ उन्होंने खुद के दम पर TEMOSOUND, Rangoza, Vezora और पूरा 3D पोर्टफोलियो खड़ा किया है—जो उनकी मेहनत और लगन का पक्का सबूत है। उन्हें टीम में रखना किसी भी HR और क्रिएटिव डायरेक्टर के लिए एक स्मार्ट फैसला होगा!`
        : `Kamlesh has a calm, respectful, disciplined, and deeply solution-oriented personality—making him a standout "Job Achiever" for any creative or AI-driven team:\n\n• Behavior & Attitude: Humble, zero-ego, quick to take constructive feedback, punctual on deliverables, and naturally collaborative with teammates and leads.\n• Multi-Disciplinary Value for Employers: Hiring Kamlesh doesn't give you just one skill—you get Structured AI Prompting, Graphic & Brand Design, Motion Media, App/Web UI Prototyping, and Hardware-to-Software product thinking in a single versatile contributor.\n• Self-Driven Track Record: Alongside rising BCA scores (8.17 → 8.50 SGPA), he built TEMOSOUND, Rangoza, Vezora, and this entire 3D interactive portfolio independently—proving he turns ambiguous ideas into polished results fast.`,
    followUpChips: ["Why is Demo Sound special?", "What are Kamlesh's skills?", "CV, Resume & Contact"],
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
      "biodata",
      "background",
      "kaun",
      "kon",
      "designer",
      "role",
      "tareef",
      "personal",
    ],
    phrases: [
      "who is kamlesh",
      "tell me about kamlesh",
      "about kamlesh",
      "kamlesh kumar",
      "biodata",
      "personal identity",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `${OWNER.name} (${OWNER.brandName}) एक बेहद रचनात्मक, बुद्धिमान और परिणाम-उन्मुख (Results-Driven) ${OWNER.role} हैं, जो ${OWNER.location} से हैं।\n\n• विशेषज्ञता: वे AI Prompt Engineering, ब्रांड व ग्राफिक डिज़ाइन, मोशन वीडियोज़ और UI/UX मॉकअप्स को जोड़कर कच्चे आइडियाज़ को आकर्षक और उपयोगी डिजिटल अनुभवों में बदलते हैं।\n• उनकी खासियत: कमलेश सिर्फ थ्योरी नहीं पढ़ते—वे हर चीज़ खुद बनाकर (Hands-On Building) सीखते हैं। इसी वजह से उन्होंने TEMOSOUND जैसे फ्लेक्सिबल हार्डवेयर-सॉफ्टवेयर प्रोजेक्ट से लेकर Rangoza, Vezora और इंटरैक्टिव 3D वेब एक्सपीरियंस तक सब खुद तैयार किया है।`
        : `${OWNER.name} (${OWNER.brandName}) is an exceptionally creative, sharp, and hands-on ${OWNER.role} from ${OWNER.location}. A final-year BCA student with steadily rising academic scores (8.17 → 8.50 SGPA), he combines Structured AI Prompting, Graphic & Brand Design, Motion Media, and UI/UX Mockups to transform raw ideas into polished digital products.\n\nKamlesh learns by building real systems—from physical hardware prototypes like TEMOSOUND to full interactive brand kits, CGI motion reels, and 3D web experiences.`,
    followUpChips: ["What is KS Space?", "How is Kamlesh in a job?", "Why is Demo Sound special?"],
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
      "software",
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
      "alag",
      "flexible",
    ],
    phrases: [
      "tell me about temosound",
      "what is temosound",
      "why is demo sound special",
      "demo sound alag kyu",
      "temosound alag",
      "demo sound",
      "flagship project",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `TEMOSOUND (Demo Sound) कमलेश का सबसे खास और फ्लेक्सिबल फ्लैगशिप प्रोजेक्ट है — यह दिखाता है कि कमलेश एक आइडिया पर अपनी लगभग हर स्किल को एक साथ कैसे उतारते हैं!\n\nक्यों Demo Sound (TEMOSOUND) अलग है:\n• खुद का हार्डवेयर और सॉफ्टवेयर निर्माण: इसे कमलेश ने शुरुआत से खुद सोचा और बनाया—जिसमें फिजिकल हार्डवेयर यूनिट (बैकलीट LCD 29°C/92% RH, DHT सेंसर, Speaker/Temp रॉकर स्विच) और उसका सॉफ्टवेयर/Android मोबाइल ऐप UI (12 स्क्रीन्स) दोनों शामिल हैं।\n• कमलेश की सभी स्किल्स का संगम: इसमें उनकी हार्डवेयर नॉलेज, सॉफ्टवेयर नॉलेज, ग्राफिक/प्रोडक्ट डिज़ाइनिंग, 3D वेब विज़ुअलाइज़ेशन, 5 प्रोडक्ट मोशन वीडियोज़ और पूरा 16-स्लाइड प्रोफेशनल प्रेजेंटेशन सब एक साथ दिखता है।\n• स्मार्ट फीचर्स: स्मार्टफोन Bluetooth ऐप को बिना अलग माइक के Wireless Mic की तरह इस्तेमाल करना, YouTube/म्यूज़िक प्लेबैक, Hindi/English Text-to-Announce, 1000+ इमरजेंसी सायरन, और सर्वर-रूम/लैब ओवरहीट अलर्ट (78°C / 96% RH) से लेकर "TEMOSOUND Ai Vision 2027" तक!`
        : `TEMOSOUND (Demo Sound) is Kamlesh's signature, flexible flagship project—built early on and evolved end-to-end by Kamlesh himself to bring hardware engineering and creative digital design together under one roof!\n\nWhy TEMOSOUND stands out:\n• Both Hardware & Software Built by Kamlesh: Kamlesh designed both the physical portable hardware unit (backlit green LCD 29°C/92% RH, DHT sensor, dual Speaker & Temp switches) AND the companion Android UI (12 polished screens), 3D web showcase, and 16-slide pitch deck.\n• All-In-One Showcase of His Knowledge: It unites Kamlesh's hardware knowledge, software logic, graphic & UI/UX design, AI motion videos (5 branded product clips), and structured storytelling (${TEMOSOUND_HIGHLIGHT_TITLES} → TEMOSOUND Ai Vision 2027).\n• Real-World Utility: Smartphone-as-Wireless-Mic (no extra mic needed), Text-to-Announce (English & Hindi), built-in Freesound audio hub, and 1000+ emergency sirens for labs, server rooms, greenhouses, blood banks, and warehouses.`,
    followUpChips: ["Rangoza & Vezora Branding", "What are Kamlesh's skills?", "CV, Resume & Contact"],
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
    buildAnswer: (lang) => {
      const rangoza = INTERACTIVE_KITS.find((k) => k.id === "rangoza-kit");
      const vezora = INTERACTIVE_KITS.find((k) => k.id === "vezora-kit");
      return lang === "hi"
        ? `कमलेश ने दो बेहतरीन लाइव इंटरैक्टिव ब्रांड और पैकेजिंग किट्स तैयार किए हैं जो उनकी प्रीमियम विज़ुअल सेंस दिखाते हैं:\n\n1. ${rangoza?.title}: ${rangoza?.tagline} — इसमें एनिमेटेड पैस्ले (बूटा) लोगो, देवनागरी + इंग्लिश टाइपोग्राफी, इंडिगो/हल्दी/सिंदूर रंग पैलेट, 3D फ्लिप टी-शर्ट मॉकअप्स और नियॉन शॉपफ्रंट शामिल हैं।\n2. ${vezora?.title}: ${vezora?.tagline} — इसमें मॉकटेल और एनर्जी ड्रिंक्स की 15+ फ्लेवर कैन/बोतल रेंडर्स, डार्क/लाइट थीम, 24-पैक कार्टन और होर्डिंग पैकेजिंग डिज़ाइन्स हैं।`
        : `Kamlesh crafted two full interactive Brand & Packaging Kits inside "Work & Creative Builds":\n\n1. ${rangoza?.title}: ${rangoza?.tagline} Features an animated paisley (buta) SVG logo, Devanagari + Latin typography, interactive 3D flip T-shirt mockups, hang tags, mailer box & neon shopfront.\n2. ${vezora?.title}: ${vezora?.tagline} Showcases mocktail, sparkling & energy drink lines with dark/light modes, 15+ flavor renders, 24-pack cartons, hoardings & visi-coolers.`;
    },
    followUpChips: ["Motion Videos & News Reels", "Temosound UI/UX & 3D Web Kits", "Why hire Kamlesh?"],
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
    buildAnswer: (lang) => {
      const appKit = INTERACTIVE_KITS.find((k) => k.id === "temosound-app-ui");
      const webKit = INTERACTIVE_KITS.find((k) => k.id === "temosound-web-3d");
      return lang === "hi"
        ? `App UI और 3D Web UI Kits में कमलेश की डिज़ाइन क्वालिटी साफ दिखती है:\n\n1. ${appKit?.title}: 12 मोबाइल स्क्रीन्स जिनमें Bluetooth पेयरिंग, लाइव टेम्परेचर/ह्यूमिडिटी डैशबोर्ड, वायरलेस माइक, Text-to-Announce और 1000+ सायरन कंट्रोल 8-pt ग्रिड पर बनाए गए हैं।\n2. ${webKit?.title}: कस्टम 3D हार्डवेयर यूनिट, 3D रोबोट मैस्कॉट और लाइव टेलीमेट्री सिमुलेशन कार्ड्स के साथ।`
        : `Under App UI & 3D Web UI Kits, Kamlesh designed two polished interactive prototypes:\n\n1. ${appKit?.title}: 12 mobile screens covering Bluetooth pairing, live temp/humidity telemetry, wireless mic, Text-to-Announce, and 1000+ sirens on a crisp 8-pt grid.\n2. ${webKit?.title}: Features a custom-textured 3D hardware unit, 3D robot mascot & interactive tilt telemetry cards.`;
    },
    followUpChips: ["Why is Demo Sound special?", "Rangoza & Vezora Branding", "CV, Resume & Contact"],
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
    buildAnswer: (lang) =>
      lang === "hi"
        ? `कमलेश के पास ${MOTION_VIDEOS.length} News Media ब्रांड मोशन वीडियोज़ और ${TEMOSOUND_CHAPTERS.filter((c) => c.mediaType === "video").length} TEMOSOUND प्रोडक्ट मोशन वीडियोज़ (KS Studio लोगो के साथ) मौजूद हैं:\n• मुख्य कार्य: विज़ुअल स्क्रिप्टिंग, स्टोरीबोर्डिंग, AI मोशन डायरेक्शन, और प्रोफेशनल वीडियो पेसिंग व एडिटिंग।`
        : `Kamlesh's portfolio showcases ${MOTION_VIDEOS.length} News Media CGI/Brand Motion Videos plus ${TEMOSOUND_CHAPTERS.filter((c) => c.mediaType === "video").length} TEMOSOUND product videos (all branded with KS Studio):\n• Workflow Mastery: Visual scripting, storyboarding, structured AI video direction, pacing, trimming, and broadcast-style motion reveals.`,
    followUpChips: ["Rangoza & Vezora Branding", "What are Kamlesh's skills?", "Why hire Kamlesh?"],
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
      "aata",
      "jaanta",
      "know",
    ],
    phrases: [
      "what are kamlesh skills",
      "kamlesh ke paas kya kya skills",
      "kamlesh ko kya aata",
      "core creative capabilities",
      "ai prompting",
      "skills",
    ],
    buildAnswer: (lang) => {
      const capSummary = WHAT_I_DO.map((w) => `${w.number}. ${w.title}`).join("\n• ");
      const stack = TECH_STACK_TOOLS.map((t) => t.name).join(", ");
      return lang === "hi"
        ? `कमलेश के पास आज के इंडस्ट्री स्टैण्डर्ड के हिसाब से शानदार मल्टी-डिसिप्लिनरी स्किल्स हैं:\n• ${capSummary}\n\n• प्रमुख दक्षता (Key Skills): ${stack}.\n• रोज़मर्रा के टूल्स व क्रिएटिविटी: Canva, PixelLab, सटीक AI Prompt Architecture (टोन, लाइटिंग और विज़ुअल कंसिस्टेंसी कंट्रोल), स्टोरीबोर्डिंग, ब्रांडिंग लेआउट और टाइपोग्राफी।\n• सबसे बड़ी ताकत: वे लगातार नई टेक्नोलॉजी (जैसे VFX, डायनामिक मोशन व 3D वेब) तेज़ी से सीखते रहते हैं और कम समय में शानदार परिणाम देते हैं।`
        : `Kamlesh brings a rare, modern multi-disciplinary skillset (highlighted across his CV & 3D Aqua Skills Playground):\n• ${capSummary}\n\n• Core Skill Pillars: ${stack}.\n• Craft & Tooling: Canva, PixelLab, structured AI prompt engineering (tone, composition, lighting & visual consistency), brand identity systems, UI layout hierarchy, and motion pacing.\n• Growth Mindset: Continuously mastering emerging VFX and dynamic 3D animation workflows while delivering dependable day-to-day execution.`;
    },
    followUpChips: ["How is Kamlesh in a job?", "Why is Demo Sound special?", "CV, Resume & Contact"],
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
    ],
    phrases: [
      "why the 3d games",
      "peepal gatta",
      "gaon ki mitti",
      "aqua playground",
      "interactive design",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `कमलेश ने साधारण स्टैटिक रिज्यूमे की जगह Peepal Gatta Taash Deck, Gaon Ki Mitti Kanche और Key Skills 3D Aqua Playground इसलिए बनाए ताकि रिक्रूटर्स और विज़िटर्स खेल-खेल में उनकी 3D क्रिएटिविटी, भारतीय सांस्कृतिक जुड़ाव और टच/माउस UI डिज़ाइन की गहराई खुद महसूस कर सकें!`
        : `Instead of a boring static page, Kamlesh built three tactile 3D experiences—Peepal Gatta Taash Deck, Gaon Ki Mitti Kanche, and Key Skills 3D Aqua Playground—so HR leads and creative directors can interactively experience his UI/UX instincts, 3D motion creativity, and cultural storytelling firsthand.`,
    followUpChips: ["What is KS Space?", "Why is Demo Sound special?", "How is Kamlesh in a job?"],
  },
  {
    id: "experience",
    keywords: [
      "experience",
      "freelance",
      "client",
      "clients",
      "career",
      "internship",
      "recognition",
      "certificate",
      "award",
      "history",
      "anubhav",
    ],
    phrases: ["experience & certificate", "work experience", "freelance work", "recognition"],
    buildAnswer: (lang) => {
      const lines = EXPERIENCE_TIMELINE.map(
        (e) => `• ${e.role} (${e.organization}): ${e.summary}`
      ).join("\n\n");
      return lang === "hi"
        ? `कमलेश का व्यावहारिक अनुभव, फ्रीलांस प्रोजेक्ट्स और सर्टिफिकेट्स:\n\n${lines}`
        : `Kamlesh's Practical Experience & Recognition:\n\n${lines}`;
    },
    followUpChips: ["CV, Resume & Contact", "Why hire Kamlesh?", "Rangoza & Vezora Branding"],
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
      "padhai",
      "sampark",
    ],
    phrases: [
      "cv, resume & contact",
      "education, cv & contact",
      "how to contact",
      "contact details",
      "resume details",
      "cv details",
      "education details",
    ],
    buildAnswer: (lang) =>
      lang === "hi"
        ? `शिक्षा एवं दस्तावेज़ (Education, CV & Resume):\n• BCA (Bachelor of Computer Applications) — Pandit Deendayal Upadhyaya Shekhawati University (PDUSU), Final Year / Sem 5 (लगातार सुधार वाला शानदार SGPA: Sem 1: 8.17 → Sem 2: 8.24 → Sem 3: 8.40 → Sem 4: 8.50 SGPA)।\n• Class XII (CBSE): 85% | Class X (RBSE): 75%.\n• Certificates: RKCL RS-CIT व Graphic Design में Certificate of Work.\n\nसंपर्क एवं फाइल्स:\n• Email: ${OWNER.email}\n• Phone: ${OWNER.phone}\n• Location: ${OWNER.location}\n• आप Hero या Contact सेक्शन से सीधे "Kamlesh Professional CV" और "Kamlesh Resume" खोल या डाउनलोड कर सकते हैं!`
        : `Education & Credentials (Kamlesh Professional CV & Resume):\n• BCA (Bachelor of Computer Applications) — Pandit Deendayal Upadhyaya Shekhawati University (PDUSU), Final Year / Sem 5 (Consistent rising SGPA: Sem 1: 8.17 → Sem 2: 8.24 → Sem 3: 8.40 → Sem 4: 8.50 SGPA).\n• Senior Secondary (Class XII, CBSE): 85% | Secondary (Class X, RBSE): 75%.\n• Certifications: RKCL RS-CIT & Computer Fundamentals, plus Certificate of Work in Graphic Design.\n\nDirect Contact & Files:\n• Email: ${OWNER.email}\n• Phone: ${OWNER.phone}\n• Location: ${OWNER.location}\n• Open or download "Kamlesh Professional CV" and "Kamlesh Resume" directly from the Hero or Contact section.`,
    followUpChips: ["Why hire Kamlesh?", "Who is Kamlesh?", "What is KS Space?"],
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
]);

export function answerPortfolioQuestion(rawQuery: string): AvatarReply {
  const query = rawQuery.trim();
  const tokens = tokenize(query);
  const lang = detectLanguage(query, tokens);

  if (!query) {
    return {
      topicId: "prompt",
      answer:
        lang === "hi"
          ? "आप कमलेश के पोर्टफोलियो, KS Space, TEMOSOUND, उनके बिहेवियर, स्किल्स, एजुकेशन, Kamlesh Professional CV या Kamlesh Resume के बारे में कुछ भी पूछ सकते हैं!"
          : "Ask me anything about Kamlesh's portfolio, KS Space, TEMOSOUND, his work ethic, skills, education, Kamlesh Professional CV, or Resume!",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  const lower = query.toLowerCase();

  // Explicit off-topic check (politics, trivia, weather, etc.)
  const isExplicitOffTopic = OFF_TOPIC_MARKERS.some((marker) => lower.includes(marker));
  if (isExplicitOffTopic) {
    return {
      topicId: "off-topic",
      answer:
        lang === "hi"
          ? "माफ़ कीजिए, यह सवाल कमलेश या उनके पोर्टफोलियो से जुड़ा नहीं है, इसलिए मैं इसका उत्तर नहीं दे सकता। आप मुझसे सिर्फ और सिर्फ कमलेश कुमार, उनके प्रोजेक्ट्स (TEMOSOUND, Rangoza, Vezora), KS Space, उनकी स्किल्स, बिहेवियर, CV या Resume के बारे में पूछ सकते हैं।"
          : "Sorry, I cannot answer questions outside Kamlesh Kumar and his portfolio. You can ask me anything specifically about Kamlesh—his KS Space identity, TEMOSOUND project, Rangoza & Vezora brand kits, skills, behavior/job fit, Kamlesh Professional CV, or Resume.",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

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
    const secondary =
      scored.length > 1 && scored[1].score >= 4 && scored[1].entry.id !== primary.id
        ? scored[1].entry
        : null;

    if (secondary && scored[0].score < 10) {
      return {
        topicId: `${primary.id}+${secondary.id}`,
        answer: `${primary.buildAnswer(lang)}\n\n---\n\n${secondary.buildAnswer(lang)}`,
        followUpChips: primary.followUpChips,
      };
    }

    return {
      topicId: primary.id,
      answer: primary.buildAnswer(lang),
      followUpChips: primary.followUpChips,
    };
  }

  // Handle greetings politely
  const isGreeting = tokens.length <= 4 && tokens.some((t) => GREETING_WORDS.has(t));
  if (isGreeting) {
    return {
      topicId: "greeting",
      answer:
        lang === "hi"
          ? "नमस्ते! मैं कमलेश का अवतार (Kamlesh Avatar) हूँ। आप मुझसे कमलेश के पोर्टफोलियो, KS Space के बारे में, TEMOSOUND प्रोजेक्ट, उनके स्वभाव व स्किल्स, या Kamlesh Professional CV और Resume के बारे में कुछ भी पूछ सकते हैं!"
          : "Hello! I'm Kamlesh Avatar. Ask me anything about Kamlesh Kumar's portfolio, KS Space identity, TEMOSOUND, Rangoza & Vezora brand kits, his skills and job readiness, or Kamlesh Professional CV & Resume!",
      followUpChips: [...AVATAR_QUICK_CHIPS],
    };
  }

  // Off-topic polite refusal for unrecognized external questions
  return {
    topicId: "off-topic",
    answer:
      lang === "hi"
        ? "माफ़ कीजिए, यह सवाल कमलेश या उनके पोर्टफोलियो से संबंधित नहीं है, इसलिए मैं इसका उत्तर नहीं दे सकता। आप मुझसे सिर्फ कमलेश के बारे में—उनके प्रोजेक्ट्स, KS Space, स्किल्स, बिहेवियर, CV या Resume के बारे में पूछ सकते हैं।"
        : "Sorry, I can't answer that because I only answer questions related to Kamlesh Kumar, his portfolio, KS Space, skills, projects, behavior/job readiness, CV, and Resume!",
    followUpChips: [...AVATAR_QUICK_CHIPS],
  };
}
