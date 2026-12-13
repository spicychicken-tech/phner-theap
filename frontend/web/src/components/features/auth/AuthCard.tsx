"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const SLIDES = [
  {
    src: "/images/auth/khmer-wedding-1.jpg",
    alt: "Cambodian couple in traditional burgundy and gold Khmer wedding silk",
  },
  {
    src: "/images/auth/khmer-wedding-2.jpg",
    alt: "Cambodian wedding couple with jasmine garlands during a Khmer blessing ceremony",
  },
  {
    src: "/images/auth/khmer-wedding-3.jpg",
    alt: "Cambodian bride and groom in traditional ivory and gold Khmer wedding attire",
  },
] as const;

interface AuthCardProps {
  locale: "en" | "km";
  onLocaleChange: (next: "en" | "km") => void;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({
  locale,
  onLocaleChange,
  title,
  subtitle,
  children,
  footer,
}: AuthCardProps) {
  const isKhmer = locale === "km";
  const pathname = usePathname();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid w-full max-w-md overflow-hidden rounded-2xl border border-[#f1dfe2] bg-white shadow-sm md:h-[680px] md:max-w-4xl md:grid-cols-2">
      {/* Left Khmer wedding slideshow panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#48232d] p-7 text-[#f9e9eb] md:flex">
        {/* Background crossfade slideshow */}
        <div className="pointer-events-none absolute inset-0">
          {SLIDES.map((slide, index) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
                index === activeSlide ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(72,35,45,0.78) 0%, rgba(72,35,45,0.68) 50%, rgba(72,35,45,0.88) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#e2b552] backdrop-blur-xs">
            <Sparkles size={17} aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span
              className="font-khmer text-xs font-semibold text-[#f2d8de]"
              lang="km"
            >
              ផ្ញើធៀប
            </span>
            <span
              className="font-en text-sm font-bold tracking-wider text-white"
              lang="en"
            >
              PHNER THEAP
            </span>
          </div>
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center py-8 text-center">
          <div className="mb-5 flex w-44 items-center gap-3 text-[#e2b552]">
            <span className="h-px flex-1 bg-[#e2b552]/70" />
            <span className="text-xs">◆</span>
            <span className="h-px flex-1 bg-[#e2b552]/70" />
          </div>

          <p
            className={`text-xl font-medium leading-relaxed text-white drop-shadow-xs ${
              isKhmer ? "font-khmer" : "font-en"
            }`}
            lang={isKhmer ? "km" : "en"}
          >
            {isKhmer
              ? "ទីកន្លែងដែលប្រពៃណីជួបនឹងការតភ្ជាប់សម័យទំនើប។"
              : "Where tradition meets modern connection."}
          </p>

          <div className="mt-5 flex w-44 items-center gap-3 text-[#e2b552]">
            <span className="h-px flex-1 bg-[#e2b552]/70" />
            <span className="text-xs">◆</span>
            <span className="h-px flex-1 bg-[#e2b552]/70" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <p className="text-center text-xs text-[#f9e9eb]/85">
            {isKhmer
              ? "ការអញ្ជើញឌីជីថលសម្រាប់គ្រប់កម្មវិធី"
              : "Digital invitations for every celebration"}
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center px-6 py-6 sm:px-10">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#48232d] md:invisible"
            aria-label="Phner Theap home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#48232d] text-[#f9e9eb]">
              <Sparkles size={15} aria-hidden="true" />
            </span>
            <span className="font-en text-sm font-bold tracking-wider text-[#48232d]">
              PHNER THEAP
            </span>
          </Link>

          <div
            className="inline-flex rounded-lg border border-[#f1dfe2] bg-[#fff7f6] p-0.5 text-xs"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onLocaleChange("en")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                !isKhmer
                  ? "bg-[#48232d] text-[#f9e9eb]"
                  : "text-[#512b35] hover:text-[#48232d]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              lang="km"
              onClick={() => onLocaleChange("km")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                isKhmer
                  ? "bg-[#48232d] text-[#f9e9eb]"
                  : "text-[#512b35] hover:text-[#48232d]"
              }`}
            >
              ខ្មែរ
            </button>
          </div>
        </div>

        <div key={`${pathname}-${locale}`} className="my-auto auth-panel-enter">
          <div className="mb-4 text-center" lang={isKhmer ? "km" : "en"}>
            <h1 className="text-xl font-bold text-[#48232d] sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-xs text-[#512b35] sm:text-sm">{subtitle}</p>
          </div>

          {children}

          {footer ? (
            <div
              className="mt-4 border-t border-[#f1dfe2] pt-3.5 text-center text-sm text-[#512b35]"
              lang={isKhmer ? "km" : "en"}
            >
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
