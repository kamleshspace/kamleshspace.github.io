import { useState, useEffect } from "react";
import { Menu, X, Mail, ArrowUpRight, Sun, Moon } from "lucide-react";
import { OWNER } from "../data/portfolioData";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "TemoSound", href: "#temosound" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

interface NavbarProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "theme-header-scrolled bg-[#07050f]/85 backdrop-blur-xl border-b border-purple-400/15 py-3"
          : "bg-transparent py-4 md:py-5"
      }`}
    >
      <div className="mx-auto flex max-w-[min(2200px,94vw)] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Kamlesh Space Brand Identity */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("#hero");
          }}
          className="group flex items-center gap-3"
        >
          <span className="relative flex h-11 w-11 items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <span
              className="absolute inset-0 rounded-full bg-amber-400/15 blur-md opacity-75 group-hover:opacity-100 transition"
              aria-hidden="true"
            />
            <img
              src={OWNER.logo}
              alt={`${OWNER.brandName} Logo`}
              className="relative z-10 h-10 w-10 object-contain drop-shadow-[0_2px_10px_rgba(245,158,11,0.4)]"
            />
          </span>
          <div className="leading-tight">
            <span className="block font-display text-sm sm:text-base font-extrabold tracking-wide text-white">
              {OWNER.brandName}
            </span>
            <span className="hidden sm:block text-[10px] font-semibold tracking-[0.22em] uppercase text-amber-300/85">
              {OWNER.name}
            </span>
          </div>
        </a>

        {/* Desktop Email Pill */}
        <a
          href={OWNER.composeEmailHref}
          className="hidden xl:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-slate-300 transition hover:border-purple-400/40 hover:text-white"
        >
          <Mail className="h-3.5 w-3.5 text-purple-400" />
          <span>{OWNER.email}</span>
        </a>

        {/* Desktop Links + Theme Switcher (lg+ so portrait tablets keep clean breathing space) */}
        <div className="hidden lg:flex items-center gap-2">
          <nav className="theme-nav-pill flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 backdrop-blur-md">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="rounded-full px-3 py-1.5 text-xs lg:text-sm font-medium text-slate-300 transition hover:bg-purple-500/20 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href={OWNER.cvPdf}
              target="_blank"
              rel="noreferrer"
              className="keep-white ml-1 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(124,58,237,0.35)] transition hover:brightness-110"
            >
              CV <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </nav>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            title={theme === "dark" ? "Light Lavender Mode" : "Dark Cosmic Mode"}
            className="theme-nav-pill inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-purple-300 backdrop-blur-md transition hover:border-purple-400/50 hover:scale-105"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-violet-700" />}
          </button>
        </div>

        {/* Mobile & Portrait Tablet Controls (Theme + Menu) */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/25 bg-white/5 text-purple-300"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-violet-700" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/25 bg-white/5 text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="theme-mobile-drawer lg:hidden max-h-[82dvh] overflow-y-auto border-b border-purple-400/20 bg-[#0b0818]/95 backdrop-blur-2xl px-5 py-5">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-purple-500/20"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <a
                href={OWNER.cvPdf}
                target="_blank"
                rel="noreferrer"
                className="keep-white inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white"
              >
                View CV <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={OWNER.composeEmailHref}
                className="surface-soft inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-200"
              >
                <Mail className="h-3.5 w-3.5 text-purple-400" /> Email
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
