"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { localizePath } from "@/i18n/config";
import { useHostSession } from "./host-session-context";

type FavoriteCategory = "all" | "wedding" | "birthday" | "blessing" | "graduation";

interface FavoriteTemplateItem {
  id: string;
  category: Exclude<FavoriteCategory, "all">;
  titleEn: string;
  titleKm: string;
  categoryEn: string;
  categoryKm: string;
  styleEn: string;
  styleKm: string;
  tierEn: string;
  tierKm: string;
  accentGradient: string;
  accentText: string;
}

const INITIAL_FAVORITES: FavoriteTemplateItem[] = [
  {
    id: "tpl-blush-lotus",
    category: "wedding",
    titleEn: "Royal Blush Lotus",
    titleKm: "ផ្កាឈូកមង្គលរាជវង្ស",
    categoryEn: "Wedding",
    categoryKm: "មង្គលការ",
    styleEn: "Traditional Khmer & Gold",
    styleKm: "ប្រពៃណីខ្មែរ និងមាស",
    tierEn: "Premium",
    tierKm: "ពិសេស",
    accentGradient: "from-[#f9e1e6] via-[#fdf3f5] to-[#f4ced6]",
    accentText: "#48232d",
  },
  {
    id: "tpl-emerald-ivory",
    category: "blessing",
    titleEn: "Emerald Courtyard Blessing",
    titleKm: "សិរីមង្គលគេហដ្ឋាន",
    categoryEn: "House Blessing",
    categoryKm: "ឡើងគេហដ្ឋានថ្មី",
    styleEn: "Warm Heritage Serif",
    styleKm: "បុរាណកាលទំនើប",
    tierEn: "Free",
    tierKm: "ឥតគិតថ្លៃ",
    accentGradient: "from-[#e2efe8] via-[#f4faf6] to-[#d4e7dc]",
    accentText: "#0f3b31",
  },
  {
    id: "tpl-rose-confetti",
    category: "birthday",
    titleEn: "Minimalist Rose Soirée",
    titleKm: "រាត្រីខួបកំណើតបែបទំនើប",
    categoryEn: "Birthday",
    categoryKm: "ខួបកំណើត",
    styleEn: "Clean Editorial",
    styleKm: "សាមញ្ញទំនើប",
    tierEn: "Free",
    tierKm: "ឥតគិតថ្លៃ",
    accentGradient: "from-[#fde8ec] via-[#fff8f9] to-[#f8d7df]",
    accentText: "#6f2c3e",
  },
  {
    id: "tpl-gold-laurel",
    category: "graduation",
    titleEn: "Golden Laurel Scholar",
    titleKm: "ជ័យលាភីបញ្ចប់ការសិក្សា",
    categoryEn: "Graduation",
    categoryKm: "បញ្ចប់ការសិក្សា",
    styleEn: "Classic Academic",
    styleKm: "សិក្សាធិការប្រណីត",
    tierEn: "Premium",
    tierKm: "ពិសេស",
    accentGradient: "from-[#f6ecd7] via-[#fdf9f0] to-[#eedcb5]",
    accentText: "#513a12",
  },
];

export function HostFavoritesView() {
  const { locale } = useHostSession();
  const isKhmer = locale === "km";

  const [favorites, setFavorites] =
    useState<FavoriteTemplateItem[]>(INITIAL_FAVORITES);
  const [selectedCategory, setSelectedCategory] =
    useState<FavoriteCategory>("all");

  const categories: { id: FavoriteCategory; label: string }[] = [
    { id: "all", label: isKhmer ? "ទាំងអស់" : "All" },
    { id: "wedding", label: isKhmer ? "មង្គលការ" : "Wedding" },
    { id: "birthday", label: isKhmer ? "ខួបកំណើត" : "Birthday" },
    { id: "blessing", label: isKhmer ? "ឡើងផ្ទះថ្មី" : "House Blessing" },
    { id: "graduation", label: isKhmer ? "បញ្ចប់ការសិក្សា" : "Graduation" },
  ];

  const visibleFavorites = useMemo(() => {
    if (selectedCategory === "all") return favorites;
    return favorites.filter((item) => item.category === selectedCategory);
  }, [favorites, selectedCategory]);

  function handleRemoveFavorite(id: string) {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#efe2e5] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#48232d]">
            {isKhmer ? "គំរូដែលចូលចិត្ត" : "Favorite Templates"}
          </h1>
          <p className="mt-1 text-sm text-[#6b5359]">
            {isKhmer
              ? "រក្សាទុកគំរូធៀបអញ្ជើញដែលអ្នកពេញចិត្ត ដើម្បីចាប់ផ្តើមរចនាបានរហ័ស។"
              : "Your saved invitation templates, ready whenever you start a new celebration."}
          </p>
        </div>

        <Link
          href={localizePath(locale, "/templates")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#e6d5d9] bg-white px-5 py-2.5 text-sm font-medium text-[#48232d] transition hover:border-[#48232d]"
        >
          <Sparkles size={15} aria-hidden="true" className="text-[#b65069]" />
          <span>{isKhmer ? "ស្វែងរកគំរូបន្ថែម" : "Explore Templates"}</span>
        </Link>
      </div>

      {/* Category Filter Pills */}
      {favorites.length > 0 && (
        <div
          role="group"
          aria-label={isKhmer ? "តម្រងប្រភេទគំរូ" : "Favorite category filters"}
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#48232d] text-white"
                    : "border border-[#efe2e5] bg-white text-[#6b5359] hover:border-[#d5b8be] hover:text-[#48232d]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Grid or Empty State */}
      {visibleFavorites.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-[#efe2e5] bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf1f3] text-[#b65069]">
            <Heart size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-[#48232d]">
            {favorites.length === 0
              ? isKhmer
                ? "មិនទាន់មានគំរូដែលបានរក្សាទុកទេ"
                : "No saved templates yet"
              : isKhmer
                ? "គ្មានគំរូនៅក្នុងប្រភេទនេះទេ"
                : "No favorites in this category"}
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#6b5359]">
            {isKhmer
              ? "ចុចរូបបេះដូងលើគំរូធៀបណាមួយ ដើម្បីរក្សាទុកវានៅទីនេះសម្រាប់ប្រើពេលក្រោយ។"
              : "Tap the heart icon on any invitation template to save it here for quick access."}
          </p>
          <Link
            href={localizePath(locale, "/templates")}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#48232d] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5e2f3c]"
          >
            <span>{isKhmer ? "មើលគំរូធៀបទាំងអស់" : "Browse All Templates"}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFavorites.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#efe2e5] bg-white transition hover:border-[#d6b2ba] hover:shadow-xs"
            >
              {/* Decorative Card Preview */}
              <div
                className={`relative flex h-44 flex-col items-center justify-center bg-gradient-to-br ${item.accentGradient} p-6 text-center`}
              >
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(item.id)}
                  aria-label={
                    isKhmer ? "ដកចេញពីគំរូដែលចូលចិត្ត" : "Remove from favorites"
                  }
                  title={
                    isKhmer ? "ដកចេញពីគំរូដែលចូលចិត្ត" : "Remove from favorites"
                  }
                  className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#b65069] shadow-2xs transition hover:scale-105 hover:bg-white"
                >
                  <Heart size={16} fill="currentColor" aria-hidden="true" />
                </button>

                <span
                  className="text-xs font-semibold uppercase tracking-[0.2em] opacity-75"
                  style={{ color: item.accentText }}
                >
                  {isKhmer ? item.categoryKm : item.categoryEn}
                </span>
                <p
                  className="mt-2 text-lg font-bold"
                  style={{ color: item.accentText }}
                >
                  {isKhmer ? item.titleKm : item.titleEn}
                </p>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-base font-semibold text-[#48232d]">
                      {isKhmer ? item.titleKm : item.titleEn}
                    </h2>
                    <span className="shrink-0 rounded-full bg-[#fdf1f3] px-2.5 py-0.5 text-xs font-medium text-[#9e435a]">
                      {isKhmer ? item.tierKm : item.tierEn}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6b5359]">
                    {isKhmer ? item.styleKm : item.styleEn}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#f3e6e8] pt-4">
                  <Link
                    href={localizePath(locale, "/templates")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#48232d] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                  >
                    <span>{isKhmer ? "ប្រើគំរូនេះ" : "Use Template"}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
