import {
  Component,
  type ErrorInfo,
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, Bot, Eye, EyeOff, Send, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { OWNER } from "../data/portfolioData";
import { AVATAR_QUICK_CHIPS, answerPortfolioQuestion } from "../utils/avatarKnowledge";
import { gameAudio } from "../utils/gameAudio";
import { getDevicePerfProfile } from "../utils/deviceTier";
import {
  type AvatarPoseName,
  AvatarThroneEnvironment,
  RiggedAvatarDirector,
  createAvatarBodySync,
} from "./AvatarThroneScene3D";
import { useOverlayHistoryBack } from "../hooks/useOverlayHistoryBack";

interface ChatMessage {
  id: string;
  sender: "avatar" | "user";
  text: string;
  chips?: string[];
}

interface HologramAvatarModalProps {
  open: boolean;
  theme: "dark" | "light";
  onClose: () => void;
}

class AvatarCanvasBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {}
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome-1",
    sender: "avatar",
    text: "Hello, I'm Kamlesh Avatar. Ask me anything about Kamlesh's portfolio, projects, skills, experience, resume, or CV.",
    chips: [...AVATAR_QUICK_CHIPS],
  },
];

const POSE_LABELS: Record<AvatarPoseName, string> = {
  wave: "Waving Hello",
  "sitting-typing": "Typing Response",
  "standing-texting": "Using Phone",
};

const HINDI_GREETING_SPEECH =
  "हेलो, मैं कमलेश का अवतार हूँ। आप मुझे पोर्टफोलियो और कमलेश के रिज़्यूमे, सीवी के बारे में कुछ भी पूछ सकते हैं, और उनके के.एस. स्पेस के बारे में भी सब कुछ पूछ सकते हैं।";

// Retained reference prevents Chrome/Android GC from cutting off Web Speech mid-sentence
let retainedUtterance: SpeechSynthesisUtterance | null = null;

function pickStrongMaleHindiVoice(voices: SpeechSynthesisVoice[]): {
  voice: SpeechSynthesisVoice | null;
  isExplicitMale: boolean;
} {
  const isFemale = (n: string) =>
    /swara|kalpana|lekha|heera|priya|aditi|raveena|neerja|female|woman|girl|zira|hazel|susan/i.test(
      n
    );
  const isMale = (n: string) =>
    /madhur|hemant|prabhat|ravi|rishabh|arjun|male|man|david|mark|george|rishi/i.test(n);

  const hiVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("hi"));
  const inVoices = voices.filter((v) => v.lang.toLowerCase().includes("in"));

  const hiMale = hiVoices.find((v) => isMale(v.name) && !isFemale(v.name));
  if (hiMale) return { voice: hiMale, isExplicitMale: true };

  const hiNeutral = hiVoices.find((v) => !isFemale(v.name));
  if (hiNeutral) return { voice: hiNeutral, isExplicitMale: false };

  const inMale = inVoices.find((v) => isMale(v.name) && !isFemale(v.name));
  if (inMale) return { voice: inMale, isExplicitMale: true };

  if (hiVoices[0]) return { voice: hiVoices[0], isExplicitMale: false };

  const anyMale = voices.find((v) => isMale(v.name) && !isFemale(v.name));
  if (anyMale) return { voice: anyMale, isExplicitMale: true };

  return { voice: null, isExplicitMale: false };
}

function speakHindiGreeting(enabled: boolean) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const triggerSpeak = () => {
      try {
        if (synth.paused) synth.resume();
        const utter = new SpeechSynthesisUtterance(HINDI_GREETING_SPEECH);
        utter.lang = "hi-IN";
        utter.rate = 0.94;
        utter.volume = 1.0;

        const { voice, isExplicitMale } = pickStrongMaleHindiVoice(synth.getVoices());
        if (voice) utter.voice = voice;
        // Authoritative masculine register even when fallback OS voice is neutral/high
        utter.pitch = isExplicitMale ? 0.85 : 0.65;

        retainedUtterance = utter;
        utter.onend = () => {
          if (retainedUtterance === utter) retainedUtterance = null;
        };
        utter.onerror = () => {
          if (retainedUtterance === utter) retainedUtterance = null;
        };
        synth.speak(utter);
      } catch {
        // Ignore restricted speech environments cleanly
      }
    };

    // Short delay after cancel() prevents Chrome from dropping back-to-back repeated clicks
    window.setTimeout(triggerSpeak, 65);
  } catch {
    // Ignore restricted speech environments cleanly
  }
}

function stopSpeech() {
  retainedUtterance = null;
  gameAudio.stopGreetingTrack();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Safe fallback
    }
  }
}

export function HologramAvatarModal({ open, theme, onClose }: HologramAvatarModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [avatarReady, setAvatarReady] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [pose, setPose] = useState<AvatarPoseName>("wave");
  const [throneActive, setThroneActive] = useState(false);
  const [showThroneScreen, setShowThroneScreen] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [typingPulse, setTypingPulse] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const modalRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodySyncRef = useRef(createAvatarBodySync());

  useOverlayHistoryBack(open, onClose, "kamlesh-avatar-ai");

  const streamTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const wavePhaseTimerRef = useRef<number | null>(null);
  const replyLeadTimerRef = useRef<number | null>(null);
  const poseSoundLoopRef = useRef<number | null>(null);
  const throneActiveRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const isInputFocusedRef = useRef(false);
  const blurTimerRef = useRef<number | null>(null);

  throneActiveRef.current = throneActive;
  soundEnabledRef.current = soundEnabled;
  const isLight = theme === "light";

  const perf = useMemo(() => getDevicePerfProfile(), []);

  const clearAllChoreoTimers = useCallback(() => {
    [
      streamTimerRef,
      speakTimerRef,
      voiceTimerRef,
      wavePhaseTimerRef,
      replyLeadTimerRef,
      poseSoundLoopRef,
      blurTimerRef,
    ].forEach((ref) => {
      if (ref.current !== null) {
        window.clearTimeout(ref.current);
        window.clearInterval(ref.current);
        ref.current = null;
      }
    });
  }, []);

  const switchToPhoneStandby = useCallback(() => {
    if (throneActiveRef.current) {
      if (soundEnabledRef.current) gameAudio.throneVanishSound();
      setThroneActive(false);
    }
    if (soundEnabledRef.current) gameAudio.phoneDrawSound();
    setPose("standing-texting");
  }, []);

  const switchToTypingChair = useCallback(() => {
    if (!throneActiveRef.current) {
      if (soundEnabledRef.current) gameAudio.throneSummonSound();
      setThroneActive(true);
    }
    setPose("sitting-typing");
  }, []);

  // Toggle sound cleanly
  useEffect(() => {
    gameAudio.muted = !soundEnabled;
    if (!soundEnabled) stopSpeech();
  }, [soundEnabled]);

  // Pose-synced ambient interaction sound effects (Mechanical Typing clicks / iPhone taps / Wave chime)
  useEffect(() => {
    if (poseSoundLoopRef.current) {
      window.clearInterval(poseSoundLoopRef.current);
      poseSoundLoopRef.current = null;
    }
    if (!open || !soundEnabled) return;

    if (pose === "sitting-typing") {
      poseSoundLoopRef.current = window.setInterval(() => {
        if (soundEnabledRef.current) gameAudio.keyClickSound();
      }, 220);
    } else if (pose === "standing-texting") {
      poseSoundLoopRef.current = window.setInterval(() => {
        if (soundEnabledRef.current) gameAudio.phoneTextTapSound();
      }, 640);
    }

    return () => {
      if (poseSoundLoopRef.current) {
        window.clearInterval(poseSoundLoopRef.current);
        poseSoundLoopRef.current = null;
      }
    };
  }, [open, pose, soundEnabled]);

  // Hermetic scroll lock + Extended Waving Greeting (~5.6s) + Hindi Voice (~1.25s) -> Pull out iPhone
  useEffect(() => {
    if (!open) {
      clearAllChoreoTimers();
      stopSpeech();
      setIsSpeaking(false);
      setAvatarReady(false);
      setAvatarFailed(false);
      setThroneActive(false);
      setPose("wave");
      return;
    }

    const savedScrollY = window.scrollY;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPosition = bodyEl.style.position;
    const prevBodyTop = bodyEl.style.top;
    const prevBodyLeft = bodyEl.style.left;
    const prevBodyRight = bodyEl.style.right;
    const prevBodyWidth = bodyEl.style.width;
    const prevHtmlOverflow = htmlEl.style.overflow;

    bodyEl.style.position = "fixed";
    bodyEl.style.top = `-${savedScrollY}px`;
    bodyEl.style.left = "0";
    bodyEl.style.right = "0";
    bodyEl.style.width = "100%";
    bodyEl.style.overflow = "hidden";
    htmlEl.style.overflow = "hidden";

    // Pre-warm voices list if browser hasn't populated them yet
    try {
      window.speechSynthesis?.getVoices();
    } catch {
      // Ignore
    }

    setPose("wave");
    setThroneActive(false);
    setShowThroneScreen(true);
    setIsSpeaking(true);

    // ~1.0s after EVERY open: play real Deep-Male Hindi MP3 greeting (with Web Speech fallback)
    voiceTimerRef.current = window.setTimeout(() => {
      if (soundEnabledRef.current) {
        gameAudio.waveHelloSound();
        gameAudio.playGreetingTrack().then((played) => {
          if (!played && soundEnabledRef.current) {
            speakHindiGreeting(true);
          }
        });
      }
    }, 950);

    speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), 9200);

    // Keep Waving visible warmly during spoken greeting (~8.5s), unless user taps/hovers input sooner
    wavePhaseTimerRef.current = window.setTimeout(() => {
      if (!isInputFocusedRef.current && !throneActiveRef.current) {
        switchToPhoneStandby();
      }
    }, 8500);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const modalEl = modalRef.current;
    const onNativeWheel = (e: WheelEvent) => {
      e.stopPropagation();
      const chatBox = chatScrollRef.current;
      if (!chatBox || !chatBox.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }
      const canScroll = chatBox.scrollHeight > chatBox.clientHeight + 2;
      if (!canScroll) {
        e.preventDefault();
        return;
      }
      const atTop = chatBox.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        chatBox.scrollTop + chatBox.clientHeight >= chatBox.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    const onNativeTouchMove = (e: TouchEvent) => {
      const chatBox = chatScrollRef.current;
      if (!chatBox || !chatBox.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }
      if (chatBox.scrollHeight <= chatBox.clientHeight + 2) {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", onKey);
    modalEl?.addEventListener("wheel", onNativeWheel, { passive: false });
    modalEl?.addEventListener("touchmove", onNativeTouchMove, { passive: false });

    return () => {
      window.removeEventListener("keydown", onKey);
      modalEl?.removeEventListener("wheel", onNativeWheel);
      modalEl?.removeEventListener("touchmove", onNativeTouchMove);

      bodyEl.style.position = prevBodyPosition;
      bodyEl.style.top = prevBodyTop;
      bodyEl.style.left = prevBodyLeft;
      bodyEl.style.right = prevBodyRight;
      bodyEl.style.width = prevBodyWidth;
      bodyEl.style.overflow = prevBodyOverflow;
      htmlEl.style.overflow = prevHtmlOverflow;
      window.scrollTo(0, savedScrollY);
      clearAllChoreoTimers();
      stopSpeech();
    };
  }, [open, onClose, clearAllChoreoTimers, switchToPhoneStandby]);

  useEffect(() => {
    if (!open || messages.length <= 1) return;
    const box = chatScrollRef.current;
    if (box && box.scrollHeight > box.clientHeight + 2) {
      box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
    }
  }, [messages, open]);

  // Tapping, clicking, focusing, or hovering typing bar ALWAYS raises Chair + Keyboard (Mobile & Desktop)
  const activateTypingChairNow = () => {
    if (!open) return;
    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
    if (wavePhaseTimerRef.current) {
      window.clearTimeout(wavePhaseTimerRef.current);
      wavePhaseTimerRef.current = null;
    }
    switchToTypingChair();
  };

  const handleTypingZoneHover = (hovering: boolean) => {
    if (!open) return;
    if (hovering) {
      activateTypingChairNow();
    } else if (!perf.isTouch && !isInputFocusedRef.current && !inputValue.trim() && !isSpeaking && throneActiveRef.current) {
      switchToPhoneStandby();
    }
  };

  const handleInputFocus = () => {
    isInputFocusedRef.current = true;
    activateTypingChairNow();
  };

  const handleInputBlur = () => {
    isInputFocusedRef.current = false;
  };

  const handleInputChange = (val: string) => {
    setInputValue(val);
    setTypingPulse((p) => (p + 1) % 1000);
    if (soundEnabled) gameAudio.keyClickSound();
    activateTypingChairNow();
  };

  const askAvatar = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    if (soundEnabled) gameAudio.uiButtonClick();
    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    if (replyLeadTimerRef.current) window.clearTimeout(replyLeadTimerRef.current);
    if (wavePhaseTimerRef.current) {
      window.clearTimeout(wavePhaseTimerRef.current);
      wavePhaseTimerRef.current = null;
    }

    stopSpeech();
    switchToTypingChair();

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    const reply = answerPortfolioQuestion(trimmed);
    const avatarId = `a-${Date.now() + 1}`;
    const fullText = reply.answer;

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: avatarId, sender: "avatar", text: "", chips: reply.followUpChips },
    ]);
    setInputValue("");
    setIsSpeaking(true);

    let cursor = 0;
    const stepSize = Math.max(8, Math.ceil(fullText.length / 26));
    streamTimerRef.current = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + stepSize);
      const nextSlice = fullText.slice(0, cursor);
      setMessages((prev) =>
        prev.map((m) => (m.id === avatarId ? { ...m, text: nextSlice } : m))
      );
      if (cursor >= fullText.length) {
        if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        speakTimerRef.current = window.setTimeout(() => {
          setIsSpeaking(false);
          switchToPhoneStandby();
        }, 1200);
      }
    }, 34);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askAvatar(inputValue);
  };

  if (!open) return null;

  return createPortal(
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Kamlesh Avatar AI Assistant"
      data-lenis-prevent
      className={`fixed inset-0 z-[260] flex flex-col overflow-hidden overscroll-none backdrop-blur-2xl ${
        isLight ? "bg-[#eef4ff]/84 text-slate-900" : "bg-[#05030e]/84 text-white"
      }`}
    >
      {/* Fast Hologram Ignition Flare */}
      <div
        aria-hidden="true"
        className={`holo-ignition-flare pointer-events-none fixed inset-0 z-50 ${
          isLight
            ? "bg-[radial-gradient(circle_at_50%_58%,rgba(255,255,255,0.98)_0%,rgba(56,189,248,0.62)_35%,rgba(139,92,246,0.22)_68%,transparent_92%)]"
            : "bg-[radial-gradient(circle_at_50%_58%,rgba(255,255,255,0.95)_0%,rgba(34,211,238,0.68)_32%,rgba(168,85,247,0.34)_64%,transparent_90%)]"
        }`}
      />

      {/* Ambient Arena Glow */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? "bg-[radial-gradient(circle_at_50%_30%,rgba(14,165,233,0.18),rgba(139,92,246,0.08)_48%,rgba(238,244,255,0.5)_88%)]"
            : "bg-[radial-gradient(circle_at_50%_30%,rgba(168,85,247,0.16),rgba(245,158,11,0.08)_44%,rgba(5,3,14,0.72)_88%)]"
        }`}
        aria-hidden="true"
      />

      {/* Top Header Bar: KAMLESH AVATAR AI + Sound Toggle + Hide Screen + Back to Home */}
      <header className="relative z-10 mx-auto flex w-full max-w-[min(1400px,96vw)] shrink-0 items-center justify-between gap-2 px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md ${
            isLight
              ? "border-sky-500/35 bg-white/85 text-slate-900 shadow-sm"
              : "border-purple-400/35 bg-[#0b1024]/80 text-white"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isSpeaking
                ? "bg-amber-400 animate-ping"
                : avatarReady
                  ? "bg-emerald-400"
                  : "bg-cyan-400 animate-pulse"
            }`}
          />
          <Bot className={`h-4 w-4 ${isLight ? "text-sky-600" : "text-amber-300"}`} />
          <span className="font-grotesk text-[11px] sm:text-xs font-bold tracking-wider uppercase">
            Kamlesh Avatar AI
          </span>
          <span
            className={`hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isLight ? "bg-sky-500/15 text-sky-700" : "bg-amber-500/15 text-amber-200"
            }`}
          >
            {POSE_LABELS[pose]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              gameAudio.uiButtonClick();
              setSoundEnabled((s) => !s);
            }}
            aria-label={soundEnabled ? "Mute Avatar Sound" : "Enable Avatar Sound"}
            title={soundEnabled ? "Sound On" : "Muted"}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold backdrop-blur-md transition ${
              isLight
                ? "border-sky-400/35 bg-white/85 text-slate-700 hover:bg-sky-50"
                : "border-cyan-400/30 bg-white/10 text-cyan-200 hover:bg-cyan-500/20"
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{soundEnabled ? "Audio On" : "Muted"}</span>
          </button>

          {throneActive && (
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) gameAudio.uiButtonClick();
                setShowThroneScreen((s) => !s);
              }}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] sm:text-xs font-semibold backdrop-blur-md transition ${
                isLight
                  ? "border-purple-400/35 bg-white/85 text-purple-800 hover:bg-purple-50"
                  : "border-purple-400/35 bg-white/10 text-purple-200 hover:bg-purple-500/20"
              }`}
            >
              {showThroneScreen ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Hide Screen</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Show Screen</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isLight
                ? "border-sky-500/35 bg-white/90 text-slate-900 hover:bg-sky-100"
                : "border-cyan-400/40 bg-white/10 text-white hover:bg-cyan-500/25 hover:border-cyan-300"
            }`}
          >
            <ArrowLeft className={`h-4 w-4 ${isLight ? "text-sky-600" : "text-cyan-300"}`} />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Avatar AI overlay"
            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isLight
                ? "border-slate-300 bg-white/85 text-slate-700 hover:bg-slate-100"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-4xl 2xl:max-w-5xl flex-1 flex-col gap-2.5 sm:gap-3.5 px-3 pb-3 sm:px-6 sm:pb-5">
        {/* TOP / CENTER 3D ARENA */}
        <div
          className={`relative min-h-[225px] sm:min-h-[290px] flex-1 overflow-hidden rounded-[26px] border backdrop-blur-xl ${
            isLight
              ? "border-sky-400/35 bg-gradient-to-b from-white/75 via-sky-50/70 to-slate-900/18 shadow-[0_20px_60px_rgba(14,165,233,0.18)]"
              : "border-purple-400/30 bg-[#080a1a]/70 shadow-[0_0_60px_rgba(168,85,247,0.16)]"
          }`}
        >
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[90%] w-72 sm:w-96 blur-2xl ${
              isLight
                ? "bg-gradient-to-t from-sky-400/30 via-purple-400/16 to-amber-300/10"
                : "bg-gradient-to-t from-cyan-400/24 via-purple-500/20 to-amber-400/12"
            }`}
            aria-hidden="true"
          />

          {/* Greeting Banner Pill */}
          <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-center text-center">
            <div
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 backdrop-blur-md shadow-lg ${
                isLight
                  ? "border-sky-400/40 bg-white/90 text-slate-900"
                  : "border-purple-400/35 bg-[#070b1a]/82 text-white"
              }`}
            >
              <Sparkles
                className={`h-3.5 w-3.5 shrink-0 ${isLight ? "text-sky-600" : "text-amber-300"}`}
              />
              <div className="text-left sm:text-center">
                <p className="font-display text-xs sm:text-sm font-bold leading-tight">
                  Hello, I&apos;m Kamlesh Avatar
                </p>
                <p
                  className={`text-[10px] sm:text-xs leading-snug ${
                    isLight ? "text-slate-600" : "text-cyan-200/90"
                  }`}
                >
                  Ask me anything about Kamlesh&apos;s portfolio, projects, skills, experience,
                  resume, or CV.
                </p>
              </div>
            </div>
          </div>

          {/* Live Status Waveform Indicator */}
          {isSpeaking && (
            <div
              className={`pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur-md ${
                isLight
                  ? "border-sky-400/40 bg-white/90 text-sky-700"
                  : "border-cyan-400/40 bg-[#060918]/85 text-cyan-300"
              }`}
              aria-hidden="true"
            >
              <span className="text-[9px] font-bold uppercase tracking-widest">
                {pose === "sitting-typing"
                  ? "Typing"
                  : pose === "wave"
                    ? "Namaste"
                    : "Replying"}
              </span>
              <div className="flex h-3.5 items-end gap-[3px]">
                {[0.5, 0.95, 0.65, 1, 0.7, 0.85].map((h, i) => (
                  <span
                    key={i}
                    className="eq-bar w-[3px] rounded-full bg-gradient-to-t from-amber-400 to-cyan-400"
                    style={{
                      height: `${Math.round(h * 14)}px`,
                      animationDelay: `${i * 0.09}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <AvatarCanvasBoundary
            fallback={
              <div className="flex h-full items-center justify-center p-6">
                <img
                  src={OWNER.portrait}
                  alt={OWNER.name}
                  className="h-44 w-44 rounded-full object-cover border-2 border-amber-400/70 shadow-[0_0_32px_rgba(245,158,11,0.35)]"
                />
              </div>
            }
          >
            {avatarFailed ? (
              <div className="flex h-full items-center justify-center p-6">
                <img
                  src={OWNER.portrait}
                  alt={OWNER.name}
                  className="h-44 w-44 rounded-full object-cover border-2 border-amber-400/70 shadow-[0_0_32px_rgba(245,158,11,0.35)]"
                />
              </div>
            ) : (
              <Canvas
                shadows={false}
                dpr={perf.dpr}
                camera={{ position: [0, -0.02, 4.35], fov: 38 }}
                gl={{
                  antialias: perf.tier !== "lite",
                  alpha: true,
                  powerPreference: "high-performance",
                }}
                className="h-full w-full"
              >
                <ambientLight intensity={isLight ? 1.25 : 1.05} color="#f8fafc" />
                <directionalLight position={[2.4, 3.4, 3.6]} intensity={1.45} color="#ffffff" />
                <pointLight
                  position={[0, -0.95, 0.8]}
                  intensity={isLight ? 2.4 : 3.0}
                  color={isLight ? "#38bdf8" : "#22d3ee"}
                />
                <pointLight position={[0, 1.15, -1.6]} intensity={2.6} color="#a855f7" />
                <pointLight position={[0, 0.25, -1.9]} intensity={2.4} color="#f59e0b" />

                <AvatarThroneEnvironment
                  throneActive={throneActive}
                  showScreen={showThroneScreen}
                  isTypingPose={pose === "sitting-typing"}
                  typingPulse={typingPulse}
                  speaking={isSpeaking}
                  isLight={isLight}
                  anisotropy={perf.anisotropy}
                  bodySyncRef={bodySyncRef}
                />
                <RiggedAvatarDirector
                  pose={pose}
                  throneActive={throneActive}
                  speaking={isSpeaking}
                  isLight={isLight}
                  anisotropy={perf.anisotropy}
                  bodySyncRef={bodySyncRef}
                  onPhoneStow={() => {
                    if (soundEnabledRef.current) gameAudio.phoneStowSound();
                  }}
                  onReady={() => setAvatarReady(true)}
                  onFailed={() => setAvatarFailed(true)}
                />
              </Canvas>
            )}
          </AvatarCanvasBoundary>
        </div>

        {/* BOTTOM STAGE: Clean Text-Only Chat Console */}
        <div
          className={`flex max-h-[44dvh] sm:max-h-[40dvh] shrink-0 flex-col overflow-hidden rounded-[24px] border backdrop-blur-xl ${
            isLight
              ? "border-sky-400/30 bg-white/88 shadow-[0_18px_50px_rgba(14,165,233,0.14)]"
              : "border-purple-400/25 bg-[#090817]/88 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
          }`}
        >
          <div
            ref={chatScrollRef}
            className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 py-3 sm:px-5 sm:py-3.5"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === "user"
                      ? "keep-white bg-gradient-to-r from-violet-600 to-cyan-500 font-medium text-white shadow-md"
                      : isLight
                        ? "border border-sky-200 bg-sky-50/90 text-slate-800"
                        : "border border-cyan-400/20 bg-white/[0.06] text-slate-100"
                  }`}
                >
                  {msg.text || (
                    <span className={isLight ? "text-sky-600" : "text-cyan-300"}>Thinking...</span>
                  )}
                </div>

                {msg.sender === "avatar" && msg.chips && msg.chips.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.chips.map((chip) => (
                      <button
                        key={`${msg.id}-${chip}`}
                        type="button"
                        onClick={() => askAvatar(chip)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] sm:text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          isLight
                            ? "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 hover:border-sky-400"
                            : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/25 hover:border-cyan-300"
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            onPointerEnter={() => {
              if (!perf.isTouch) handleTypingZoneHover(true);
            }}
            onPointerLeave={() => {
              if (!perf.isTouch) handleTypingZoneHover(false);
            }}
            onClick={() => activateTypingChairNow()}
            className={`flex shrink-0 items-center gap-2 border-t px-3 py-2.5 sm:px-4 ${
              isLight ? "border-slate-200 bg-slate-50/90" : "border-white/10 bg-black/35"
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              onClick={() => handleInputFocus()}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Ask about Kamlesh's projects, skills, games, resume, or CV..."
              aria-label="Ask Kamlesh Avatar AI a question"
              className={`min-w-0 flex-1 rounded-full border px-4 py-2 text-xs sm:text-sm focus:outline-none ${
                isLight
                  ? "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
                  : "border-white/15 bg-white/[0.06] text-white placeholder:text-slate-400 focus:border-cyan-400"
              }`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              className="keep-white inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
