import type { TemoSoundChapter } from "../data/portfolioData";

interface PhoneFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

function PhoneMockupFrame({
  src,
  alt,
  className = "",
  imgClassName = "object-cover object-top",
}: PhoneFrameProps) {
  return (
    <div
      className={`relative aspect-[9/19.2] overflow-hidden rounded-[18px] sm:rounded-[24px] border-[3px] sm:border-[4px] border-[#17171b] bg-[#0c0c10] shadow-[0_14px_34px_rgba(15,23,42,0.28)] ring-1 ring-black/15 ${className}`}
    >
      {/* Top Speaker / Camera Pill */}
      <div
        className="pointer-events-none absolute left-1/2 top-[4px] z-10 h-[4px] w-[26%] -translate-x-1/2 rounded-full bg-[#2b2b32]"
        aria-hidden="true"
      />
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full ${imgClassName}`}
      />
    </div>
  );
}

export function TemoSoundDeckStage({
  chapter,
  selectedGalleryImg,
  expanded = false,
}: {
  chapter: TemoSoundChapter;
  selectedGalleryImg?: string | null;
  expanded?: boolean;
}) {
  // If user clicked a specific raw gallery screenshot thumbnail, showcase it on clean stage
  if (selectedGalleryImg) {
    return (
      <div className="keep-white relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#eef2f8] via-[#ffffff] to-[#e6ecf8] p-4 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#335ACF]/15 blur-2xl"
          aria-hidden="true"
        />
        <PhoneMockupFrame
          src={selectedGalleryImg}
          alt={chapter.title}
          className={expanded ? "h-[88%] max-h-[520px]" : "h-[86%]"}
        />
      </div>
    );
  }

  switch (chapter.slideLayout) {
    // SLIDE 01: Light #EFEFEF + Blue Corner Waves + TEMOSOUND Cover + Hardware Photo
    case "cover":
      return (
        <div className="keep-white relative flex h-full w-full items-center justify-between overflow-hidden bg-[#EFEFEF] px-5 sm:px-9 py-4">
          <img
            src="./assets/temosound-deck/image2.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-10 w-[44%] rotate-180 opacity-95 select-none"
          />
          <img
            src="./assets/temosound-deck/image2.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-8 w-[44%] opacity-95 select-none"
          />

          <div className="relative z-20 w-[57%] space-y-2 sm:space-y-3 pr-4">
            <span className="inline-block rounded-full bg-[#335ACF]/12 px-2.5 py-0.5 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest text-[#335ACF]">
              Product Deck · Hardware &amp; App
            </span>
            <h4
              className={`font-display font-black tracking-tight text-[#27272A] leading-none ${
                expanded ? "text-3xl sm:text-5xl" : "text-lg sm:text-xl lg:text-[25px] xl:text-[28px]"
              }`}
            >
              TEMOSOUND
            </h4>
            <p
              className={`font-medium leading-snug text-[#343438] ${
                expanded ? "text-sm sm:text-lg" : "text-[10px] sm:text-xs md:text-sm"
              }`}
            >
              Advance temperature monitoring machine with digital wireless announcement features.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="rounded-md bg-white/90 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-[#1F2020] shadow-sm">
                29°C · 92% RH
              </span>
              <span className="rounded-md bg-[#335ACF] px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-white shadow-sm">
                1000+ Sirens
              </span>
            </div>
          </div>

          <div className="relative z-10 flex h-full w-[43%] items-center justify-center pl-1">
            <img
              src="./assets/temosound-deck/image1.png"
              alt="TEMOSOUND Hardware Prototype"
              className="max-h-[82%] w-full object-contain mix-blend-multiply drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)]"
            />
          </div>
        </div>
      );

    // SLIDE 03: Split Black Left Emblem + White Right Spec Canvas ("What is TEMOSOUND")
    case "what-is":
      return (
        <div className="keep-white grid h-full w-full grid-cols-12 overflow-hidden bg-[#F6F7FB]">
          <div className="col-span-5 relative flex flex-col items-center justify-center bg-[#09090b] p-4 sm:p-6">
            <div className="w-[78%] max-w-[230px] overflow-hidden rounded-[22px] sm:rounded-[30px] bg-[#f5f5f5] p-3 sm:p-4 shadow-[0_16px_40px_rgba(0,0,0,0.6)]">
              <img
                src="./assets/temosound-deck/image7.png"
                alt="TEMOSOUND Emblem"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="mt-2.5 text-[9px] sm:text-[11px] font-bold tracking-[0.26em] text-slate-300 uppercase">
              TEMOSOUND CORE
            </span>
          </div>

          <div className="col-span-7 relative flex flex-col justify-center bg-[#F6F7FB] px-4 sm:px-7 py-4">
            <div className="mb-1.5 sm:mb-2 flex items-center justify-between border-b border-slate-200 pb-1.5">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#335ACF]">
                System Overview
              </span>
              <span className="rounded bg-[#335ACF] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white">
                03
              </span>
            </div>
            <h4
              className={`font-display font-extrabold text-[#1F2020] ${
                expanded ? "text-2xl sm:text-3xl" : "text-sm sm:text-xl"
              }`}
            >
              What is <span className="text-[#335ACF]">TEMOSOUND</span>?
            </h4>
            <p
              className={`mt-1.5 sm:mt-2 leading-relaxed text-[#33363B] ${
                expanded ? "text-xs sm:text-sm" : "text-[9px] sm:text-xs"
              }`}
            >
              TEMOSOUND combines live digital temperature monitoring with mobile-app control and a
              built-in wireless mic system. Speak straight through your smartphone without extra mic
              hardware, stream audio like a normal speaker, or trigger <strong>1000+ emergency sirens</strong>{" "}
              instantly.
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {["Temp Monitor", "Wireless Mic", "Emergency Alerts"].map((pill) => (
                <div
                  key={pill}
                  className="rounded-lg bg-white px-2 py-1 text-center text-[8px] sm:text-[10px] font-semibold text-[#1F2020] shadow-sm border border-slate-200/80"
                >
                  {pill}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // SLIDE 05: Clean White Canvas — Bold Blue "Apps features" Left + Framed Phone Right
    case "apps-features":
      return (
        <div className="keep-white relative flex h-full w-full items-center justify-between overflow-hidden bg-white px-5 sm:px-9 py-4">
          <div className="pointer-events-none absolute right-5 top-4 flex flex-col gap-1" aria-hidden="true">
            <span className="h-[2px] w-7 bg-[#335ACF]" />
            <span className="h-[2px] w-5 bg-[#335ACF]/60" />
          </div>

          <div className="w-[58%] space-y-1.5 sm:space-y-2.5 pr-3">
            <div className="leading-[0.95]">
              <div
                className={`font-display font-black text-[#335ACF] ${
                  expanded ? "text-3xl sm:text-5xl" : "text-xl sm:text-3xl md:text-4xl"
                }`}
              >
                Apps
              </div>
              <div
                className={`font-display font-black text-[#1F2020] ${
                  expanded ? "text-3xl sm:text-5xl" : "text-xl sm:text-3xl md:text-4xl"
                }`}
              >
                features
              </div>
            </div>
            <p
              className={`leading-relaxed text-[#383A40] ${
                expanded ? "text-xs sm:text-base" : "text-[9px] sm:text-xs md:text-sm"
              }`}
            >
              Temosound combines real-time temperature monitoring, companion mobile app control, and
              wireless announcement broadcast—letting teams track live sensor data, receive
              alerts, and manage announcements remotely.
            </p>
          </div>

          <div className="flex h-full w-[42%] items-center justify-center">
            <PhoneMockupFrame
              src="./assets/temosound-deck/image9.jpeg"
              alt="TEMOSOUND Mobile App Splash"
              className="h-[88%]"
              imgClassName="object-contain bg-[#151517]"
            />
          </div>
        </div>
      );

    // SLIDE 07: Clean White Canvas — 01-04 Cobalt Numbered Badges Left + Dual Phone Mockups Right
    case "smart-temp":
      return (
        <div className="keep-white relative grid h-full w-full grid-cols-12 items-center overflow-hidden bg-white px-4 sm:px-8 py-4">
          <div className="col-span-7 space-y-2 sm:space-y-3 pr-2">
            <div>
              <h4
                className={`font-display font-extrabold leading-tight text-[#1F2020] ${
                  expanded ? "text-xl sm:text-3xl" : "text-xs sm:text-lg md:text-xl"
                }`}
              >
                Smart temperature monitoring feature
              </h4>
              <div className="mt-1.5 h-[2px] w-24 bg-[#335ACF]" />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1">
              {[
                { num: "01", title: "Real-Time Tracking", desc: "Continuous live sensor updates." },
                { num: "02", title: "Smart App Sync", desc: "Monitor & control from mobile." },
                { num: "03", title: "Instant Alerts", desc: "Immediate temp spike notifications." },
                { num: "04", title: "Status Indicators", desc: "Live Connected & Disconnected UI." },
              ].map((item) => (
                <div key={item.num} className="flex items-start gap-1.5 sm:gap-2">
                  <span className="flex h-5 w-5 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md bg-[#335ACF] text-[8px] sm:text-[11px] font-bold text-white shadow-sm">
                    {item.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[8.5px] sm:text-[11px] font-bold leading-tight text-[#1F2020]">
                      {item.title}
                    </div>
                    <div className="line-clamp-2 text-[7.5px] sm:text-[10px] leading-tight text-slate-600">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5 relative flex h-full items-center justify-center">
            <div
              className="pointer-events-none absolute h-36 w-36 sm:h-52 sm:w-52 rounded-full bg-[#335ACF]/10"
              aria-hidden="true"
            />
            <div className="relative z-10 flex h-full items-center justify-center gap-1.5 sm:gap-2.5">
              <PhoneMockupFrame
                src="./assets/temosound-deck/image13.jpeg"
                alt="Disconnected State 00"
                className="h-[78%] -translate-y-2"
              />
              <PhoneMockupFrame
                src="./assets/temosound-deck/image14.png"
                alt="Connected Live 29C 84%"
                className="h-[78%] translate-y-2"
              />
            </div>
          </div>
        </div>
      );

    // SLIDE 09: White Canvas — Crimson Accent + Phone Left + Wireless Announcement Copy Right
    case "wireless-mic":
      return (
        <div className="keep-white relative grid h-full w-full grid-cols-12 items-center overflow-hidden bg-white px-4 sm:px-8 py-4">
          <div className="col-span-5 relative flex h-full items-center justify-center">
            <div
              className="pointer-events-none absolute -left-8 -bottom-10 h-44 w-44 sm:h-64 sm:w-64 rounded-full bg-[#AC373C]"
              aria-hidden="true"
            />
            <PhoneMockupFrame
              src="./assets/temosound-deck/image16.jpeg"
              alt="TEMOSOUND Wireless Mic UI"
              className="relative z-10 h-[86%]"
            />
          </div>

          <div className="col-span-7 space-y-2 sm:space-y-3 pl-2">
            <span className="inline-block rounded-full bg-[#AC373C]/10 px-2.5 py-0.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[#AC373C]">
              Wireless Audio System
            </span>
            <h4
              className={`font-display font-extrabold leading-tight text-[#1F2020] ${
                expanded ? "text-xl sm:text-3xl" : "text-sm sm:text-xl"
              }`}
            >
              Wireless announcement features
            </h4>
            <p
              className={`leading-relaxed text-slate-700 ${
                expanded ? "text-xs sm:text-sm" : "text-[9px] sm:text-xs"
              }`}
            >
              Use your phone directly as a wireless mic routed to the Temosound speaker—zero extra
              mic cables required.
            </p>
            <div className="space-y-1 sm:space-y-1.5 border-l-2 border-[#AC373C] pl-2.5 text-[8.5px] sm:text-[11px] text-[#1F2020]">
              <div className="font-semibold">• Smartphone Wireless Mic → Speaker Output</div>
              <div className="font-semibold">• Full Speaker Mode + YouTube Music Stream</div>
              <div className="font-semibold">• 1000+ Built-in Emergency Siren Tones</div>
            </div>
          </div>
        </div>
      );

    // SLIDE 10: Split Dark Left 3-Phone Showcase + White Right Copy ("Sound Library")
    case "sound-library":
      return (
        <div className="keep-white grid h-full w-full grid-cols-12 overflow-hidden bg-white">
          <div className="col-span-7 flex h-full items-center justify-center gap-1.5 sm:gap-2.5 bg-[#1F2020] px-2.5 sm:px-4 py-3">
            <PhoneMockupFrame
              src="./assets/temosound-deck/image17.jpeg"
              alt="App Features Hub"
              className="h-[78%]"
            />
            <PhoneMockupFrame
              src="./assets/temosound-deck/image18.jpeg"
              alt="Built-in Freesound Audio Library"
              className="h-[82%]"
            />
            <PhoneMockupFrame
              src="./assets/temosound-deck/image19.jpeg"
              alt="Project & Details Menu"
              className="h-[78%]"
            />
          </div>

          <div className="col-span-5 flex flex-col justify-center bg-white px-3 sm:px-6 py-4 space-y-1.5 sm:space-y-2.5">
            <h4
              className={`font-display font-extrabold leading-tight text-[#1F2020] ${
                expanded ? "text-lg sm:text-2xl" : "text-xs sm:text-base md:text-lg"
              }`}
            >
              Application more features — sound library
            </h4>
            <div className="h-[2px] w-14 bg-[#335ACF]" />
            <div className="flex items-start gap-2 pt-1">
              <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded bg-[#335ACF] text-[9px] sm:text-[10px] font-bold text-white">
                01
              </span>
              <p
                className={`leading-relaxed text-slate-700 ${
                  expanded ? "text-xs sm:text-sm" : "text-[8.5px] sm:text-[11px]"
                }`}
              >
                Includes a built-in sound library so users can search, preview, and launch crisp
                announcements &amp; sound effects effortlessly.
              </p>
            </div>
          </div>
        </div>
      );

    // SLIDE 11: Clean White Canvas — Radial Use-Case Wheel Left + Copy Right
    case "use-cases":
      return (
        <div className="keep-white grid h-full w-full grid-cols-12 items-center overflow-hidden bg-white px-4 sm:px-7 py-3">
          <div className="col-span-6 flex h-full items-center justify-center">
            <img
              src="./assets/temosound-deck/image20.png"
              alt="TEMOSOUND 8 Use Cases Wheel"
              className="max-h-[92%] w-auto object-contain"
            />
          </div>
          <div className="col-span-6 space-y-1.5 sm:space-y-2.5 pl-2">
            <span className="inline-block rounded-full bg-[#335ACF]/10 px-2.5 py-0.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-[#335ACF]">
              Deployment Sectors
            </span>
            <h4
              className={`font-display font-black uppercase tracking-tight text-[#1F2020] ${
                expanded ? "text-2xl sm:text-3xl" : "text-base sm:text-2xl"
              }`}
            >
              Use Cases
            </h4>
            <p
              className={`leading-relaxed text-slate-700 ${
                expanded ? "text-xs sm:text-sm" : "text-[8.5px] sm:text-[11.5px]"
              }`}
            >
              Ideal for critical environments like{" "}
              <strong>
                laboratories, server rooms, clean rooms, blood banks, seed storage, greenhouses,
                warehouses, and pharmaceuticals
              </strong>
              — delivering reliable thermal tracking &amp; instant communication.
            </p>
          </div>
        </div>
      );

    // SLIDE 12: Clean White Canvas — Magenta #F41460 Card Left + Bilingual Phone Right
    case "text-announce":
      return (
        <div className="keep-white relative grid h-full w-full grid-cols-12 items-center overflow-hidden bg-white px-4 sm:px-8 py-4">
          <div className="col-span-7 space-y-2 sm:space-y-3 pr-2">
            <div>
              <h4
                className={`font-display font-extrabold leading-tight text-[#1F2020] ${
                  expanded ? "text-xl sm:text-3xl" : "text-xs sm:text-lg md:text-xl"
                }`}
              >
                Text to announcement feature
              </h4>
              <div className="mt-1 h-[2px] w-16 bg-[#335ACF]" />
            </div>
            <div className="rounded-xl sm:rounded-2xl bg-[#F41460] p-3 sm:p-4 text-white shadow-[0_12px_28px_rgba(244,20,96,0.28)]">
              <p
                className={`leading-relaxed font-medium ${
                  expanded ? "text-xs sm:text-sm" : "text-[8.5px] sm:text-[11.5px]"
                }`}
              >
                Convert typed or preset English &amp; Hindi text into crystal-clear wireless voice
                announcements in real time via Bluetooth speech synthesis.
              </p>
              <div className="mt-2 inline-flex items-center gap-1 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-white/90">
                Real-Time Speech Broadcast &gt;&gt;&gt;
              </div>
            </div>
          </div>

          <div className="col-span-5 flex h-full items-center justify-center">
            <PhoneMockupFrame
              src="./assets/temosound-deck/image21.jpeg"
              alt="Text to Announce Screen"
              className="h-[86%]"
            />
          </div>
        </div>
      );

    // SLIDE 13: White Header Top + Cobalt #335ACF Bottom Stage with 6 Framed Mobile Screens
    case "earlier-ui":
      return (
        <div className="keep-white relative flex h-full w-full flex-col justify-between overflow-hidden bg-white">
          <div className="flex flex-col items-start justify-center pt-2.5 sm:pt-3.5 pl-4 pr-28 text-left">
            <h4
              className={`font-display font-extrabold text-[#1F2020] ${
                expanded ? "text-xl sm:text-2xl" : "text-xs sm:text-sm md:text-base"
              }`}
            >
              Earlier Interface Showcase
            </h4>
            <div className="mt-1 h-[2px] w-14 bg-[#335ACF]" />
          </div>

          <div className="relative flex flex-1 min-h-0 items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 z-10">
            {[
              "./assets/temosound-deck/image17.jpeg",
              "./assets/temosound-deck/image16.jpeg",
              "./assets/temosound-deck/image24.jpeg",
              "./assets/temosound-deck/image9.jpeg",
              "./assets/temosound-deck/image25.jpeg",
              "./assets/temosound-deck/image19.jpeg",
            ].map((src, i) => (
              <PhoneMockupFrame
                key={src}
                src={src}
                alt={`App Screen ${i + 1}`}
                className="h-[82%] sm:h-[84%]"
                imgClassName={
                  src.includes("image9.jpeg")
                    ? "object-contain bg-[#151517]"
                    : "object-cover object-top"
                }
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-center bg-[#335ACF] px-4 py-1.5 sm:py-2.5 text-center">
            <p
              className={`max-w-2xl leading-snug font-medium text-white ${
                expanded ? "text-xs sm:text-sm" : "text-[7.5px] sm:text-[9.5px] md:text-[10.5px]"
              }`}
            >
              Our earlier interface prioritized clarity and effortless navigation for thermal
              monitoring, announcement broadcasting, and sound library controls.
            </p>
          </div>
        </div>
      );

    // SLIDE 14: Cosmic Deep-Space "New Update — BEYOND SOUND INTO INTELLIGENCE"
    case "ai-update":
      return (
        <div className="keep-white relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#050814] p-4 sm:p-7 text-white">
          <img
            src="./assets/temosound-deck/image26.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="font-display text-xs sm:text-lg font-bold tracking-wide text-white">
              New Update
            </span>
            <div className="mt-1 h-[2px] w-24 bg-[#38B6FF]" />
          </div>

          <div className="relative z-10 grid grid-cols-12 items-center gap-2 sm:gap-3 my-auto">
            <div className="col-span-4 flex items-center justify-center gap-2">
              <div className="w-[46%] overflow-hidden rounded-xl sm:rounded-2xl bg-white p-1.5 shadow-lg">
                <img
                  src="./assets/temosound-deck/image7.png"
                  alt="Temosound Mark"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="w-[40%] rounded-xl sm:rounded-2xl bg-white/95 p-1.5 sm:p-2 shadow-[0_0_24px_rgba(56,182,255,0.4)]">
                <img
                  src="./assets/temosound-deck/image27.png"
                  alt="AI Badge"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="col-span-8 pl-2 pr-2">
              <div
                className={`font-display font-black uppercase leading-[1.06] tracking-tight text-[#38B6FF] drop-shadow-[0_4px_20px_rgba(56,182,255,0.35)] ${
                  expanded ? "text-2xl sm:text-4xl" : "text-sm sm:text-lg md:text-[21px] lg:text-[22px]"
                }`}
              >
                BEYOND SOUND INTO INTELLIGENCE
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-[8px] sm:text-[10px] text-cyan-200/80 uppercase tracking-widest">
            <span>AI Diagnostics</span>
            <span>Smart Acoustic Layer</span>
          </div>
        </div>
      );

    // SLIDE 16: Full-Bleed Closing Hero "TEMOSOUND Ai vision 2027"
    case "vision-2027":
      return (
        <div className="keep-white relative h-full w-full overflow-hidden bg-[#070b1a]">
          <img
            src="./assets/temosound-deck/image29.jpg"
            alt="TEMOSOUND Ai Vision 2027"
            className="h-full w-full object-cover"
          />
        </div>
      );

    default:
      return (
        <img
          src={chapter.mediaSrc}
          alt={chapter.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain bg-[#090612] p-2"
        />
      );
  }
}
