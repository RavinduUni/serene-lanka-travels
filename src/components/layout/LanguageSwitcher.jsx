"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Flag SVGs ────────────────────────────────────────────────────────────
 * Inline SVGs are used instead of emoji flags because Windows does not render
 * regional-indicator emoji as flags (it shows letters like "DE" instead).
 * ────────────────────────────────────────────────────────────────────────── */

/** Build a 5-point star polygon's points string */
function star(cx, cy, r, rotation = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.382;
    const angle = (Math.PI / 5) * i - Math.PI / 2 + rotation;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const FLAGS = {
  gb: (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none" className="size-full">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
      <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  ),
  de: (
    <svg viewBox="0 0 3 3" preserveAspectRatio="none" className="size-full">
      <rect width="3" height="1" y="0" fill="#000" />
      <rect width="3" height="1" y="1" fill="#DD0000" />
      <rect width="3" height="1" y="2" fill="#FFCE00" />
    </svg>
  ),
  fr: (
    <svg viewBox="0 0 3 3" preserveAspectRatio="none" className="size-full">
      <rect width="1" height="3" x="0" fill="#0055A4" />
      <rect width="1" height="3" x="1" fill="#fff" />
      <rect width="1" height="3" x="2" fill="#EF4135" />
    </svg>
  ),
  it: (
    <svg viewBox="0 0 3 3" preserveAspectRatio="none" className="size-full">
      <rect width="1" height="3" x="0" fill="#009246" />
      <rect width="1" height="3" x="1" fill="#fff" />
      <rect width="1" height="3" x="2" fill="#CE2B37" />
    </svg>
  ),
  ru: (
    <svg viewBox="0 0 3 3" preserveAspectRatio="none" className="size-full">
      <rect width="3" height="1" y="0" fill="#fff" />
      <rect width="3" height="1" y="1" fill="#0039A6" />
      <rect width="3" height="1" y="2" fill="#D52B1E" />
    </svg>
  ),
  cn: (
    <svg viewBox="0 0 30 20" className="size-full">
      <rect width="30" height="20" fill="#EE1C25" />
      <polygon points={star(5, 5, 3)} fill="#FFFF00" />
      <polygon points={star(10, 2, 1, 0.9)} fill="#FFFF00" />
      <polygon points={star(12, 4, 1, 0.4)} fill="#FFFF00" />
      <polygon points={star(12, 7, 1, 0)} fill="#FFFF00" />
      <polygon points={star(10, 9, 1, 0.9)} fill="#FFFF00" />
    </svg>
  ),
  sa: (
    <svg viewBox="0 0 30 20" className="size-full">
      <rect width="30" height="20" fill="#006C35" />
      {/* Simplified shahada script */}
      <path
        d="M8,8 h14 M9,6 v2 M12,5.5 v2.5 M15,6 v2 M18,5.5 v2.5 M21,6 v2"
        stroke="#fff"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Sword */}
      <path d="M8,13 h13" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M21,12 v2" stroke="#fff" strokeWidth="1" />
    </svg>
  ),
};

function Flag({ country, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10",
        className
      )}
    >
      {FLAGS[country]}
    </span>
  );
}

const LANGUAGES = [
  { label: "English", code: "", flag: "gb" },
  { label: "Deutsch", code: "de", flag: "de" },
  { label: "Français", code: "fr", flag: "fr" },
  { label: "Italiano", code: "it", flag: "it" },
  { label: "Русский", code: "ru", flag: "ru" },
  { label: "中文", code: "zh-CN", flag: "cn" },
  { label: "العربية", code: "ar", flag: "sa" },
];

/** Read the active language code from the googtrans cookie, e.g. /en/de → "de" */
function getActiveLang() {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
  return match ? match[1] : "";
}

/**
 * @param {boolean} compact – Mobile-header variant: pill styled to match the
 *   hamburger button, label hidden on very small screens.
 */
export default function LanguageSwitcher({ compact = false }) {
  const [open, setOpen] = useState(false);
  const [activeLang, setActiveLang] = useState("");
  const ref = useRef(null);

  // Read cookie on mount (client-only)
  useEffect(() => {
    setActiveLang(getActiveLang());
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function selectLanguage(code) {
    setOpen(false);

    // Switching back to English: clear the cookie and reload so the original
    // DOM is fully restored (Google Translate cannot un-translate in-place).
    if (code === "") {
      // Remove the googtrans cookie on both the current path and root
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" + location.hostname;
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=." + location.hostname;
      window.location.reload();
      return;
    }

    const select = document.querySelector("select.goog-te-combo");
    if (!select) return;
    select.value = code;
    select.dispatchEvent(new Event("change"));
    setActiveLang(code);
  }

  const current = LANGUAGES.find((l) => l.code === activeLang) ?? LANGUAGES[0];

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        className={cn(
          "inline-flex items-center gap-2 rounded-full text-[14px] font-semibold text-white/90 transition-colors hover:text-white",
          compact ? "h-11 border border-white/30 px-3" : "px-3 py-2"
        )}
      >
        <Flag country={current.flag} />
        <span className={cn("notranslate", compact && "hidden sm:inline")} translate="no">
          {current.label}
        </span>
        <ChevronDown
          className={cn("size-[14px] shrink-0 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <ul
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 top-full z-50 mt-1 min-w-[170px] rounded-xl border border-gray-100 bg-white py-2 shadow-lg"
        >
          {LANGUAGES.map(({ label, code, flag }) => {
            const isActive = code === activeLang;
            return (
              <li key={code} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onClick={() => selectLanguage(code)}
                  translate="no"
                  className={cn(
                    "notranslate flex w-full items-center gap-3 px-4 py-2 text-left text-[13.5px] font-medium text-brand-ink/80 hover:bg-brand-sky hover:text-brand-blue",
                    isActive && "bg-brand-sky/50 font-semibold text-brand-blue"
                  )}
                >
                  <Flag country={flag} />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
