"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Heart,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Plus,
  QrCode,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { InvitationShareModal } from "@/components/features/invitation/InvitationShareModal";
import { localizePath } from "@/i18n/config";
import { useHostSession } from "./host-session-context";

interface RecentInvitationSummary {
  id: string;
  slug: string;
  titleEn: string;
  titleKm: string;
  categoryEn: string;
  categoryKm: string;
  eventDate: string;
  venueEn: string;
  venueKm: string;
  status: "upcoming" | "draft";
  rsvpAttending: number;
  rsvpPending: number;
}

const RECENT_INVITATIONS: RecentInvitationSummary[] = [
  {
    id: "inv-1",
    slug: "sokha-dara-wedding",
    titleEn: "Sokha & Dara Wedding Ceremony",
    titleKm: "ពិធីមង្គលការ សុខា និង តារា",
    categoryEn: "Wedding",
    categoryKm: "មង្គលការ",
    eventDate: "2027-02-14",
    venueEn: "Koh Pich Diamond Hall, Phnom Penh",
    venueKm: "មជ្ឈមណ្ឌលកោះពេជ្រ រាជធានីភ្នំពេញ",
    status: "upcoming",
    rsvpAttending: 142,
    rsvpPending: 38,
  },
  {
    id: "inv-2",
    slug: "nary-birthday-25",
    titleEn: "Nary’s 25th Birthday Dinner",
    titleKm: "ពិធីខួបកំណើតគម្រប់ ២៥ ឆ្នាំ របស់ ណារី",
    categoryEn: "Birthday",
    categoryKm: "ខួបកំណើត",
    eventDate: "2027-01-18",
    venueEn: "Rosewood Garden Terrace, Phnom Penh",
    venueKm: "សួនអាហារដ្ឋាន Rosewood ភ្នំពេញ",
    status: "upcoming",
    rsvpAttending: 28,
    rsvpPending: 12,
  },
  {
    id: "inv-3",
    slug: "sophea-house-blessing",
    titleEn: "Sophea Family House Blessing",
    titleKm: "ពិធីឡើងគេហដ្ឋានថ្មី គ្រួសារ សុភា",
    categoryEn: "House Blessing",
    categoryKm: "ឡើងគេហដ្ឋានថ្មី",
    eventDate: "2027-03-05",
    venueEn: "Borey Peng Huoth Boeung Snor",
    venueKm: "បុរីប៉េងហួត បឹងស្នោ",
    status: "draft",
    rsvpAttending: 0,
    rsvpPending: 0,
  },
];

function formatDate(isoDate: string, locale: "en" | "km"): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(locale === "km" ? "km-KH" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function HostDashboardView() {
  const { locale, user } = useHostSession();
  const isKhmer = locale === "km";
  const [shareTarget, setShareTarget] = useState<RecentInvitationSummary | null>(
    null
  );

  const kpis = [
    {
      label: isKhmer ? "ធៀបអញ្ជើញសរុប" : "Total Invitations",
      value: isKhmer ? "៤" : "4",
      hint: isKhmer ? "៣ កំពុងផ្សាយ · ១ សេចក្តីព្រាង" : "3 published · 1 draft",
      icon: MailOpen,
    },
    {
      label: isKhmer ? "ពិធីជិតមកដល់" : "Upcoming Celebrations",
      value: isKhmer ? "២" : "2",
      hint: isKhmer ? "បន្ទាប់៖ ១៨ មករា ២០២៧" : "Next: Jan 18, 2027",
      icon: Calendar,
    },
    {
      label: isKhmer ? "ភ្ញៀវបញ្ជាក់ការចូលរួម" : "Confirmed RSVPs",
      value: isKhmer ? "១៧០" : "170",
      hint: isKhmer ? "៥០ កំពុងរង់ចាំឆ្លើយតប" : "50 pending replies",
      icon: Users,
    },
    {
      label: isKhmer ? "សារជូនពរពីភ្ញៀវ" : "Guest Wishes",
      value: isKhmer ? "៦៤" : "64",
      hint: isKhmer ? "សារជូនពរត្រូវបានរក្សាទុក" : "Saved from guest links",
      icon: MessageSquareHeart,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Welcome Hero Card */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#efe2e5] bg-gradient-to-br from-white via-[#fff9fa] to-[#fdf1f3] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b65069]">
            <Sparkles size={13} aria-hidden="true" />
            <span>{isKhmer ? "ទិដ្ឋភាពទូទៅម្ចាស់ពិធី" : "Host Workspace"}</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#48232d]">
            {isKhmer ? `សួស្តី ${user.name}` : `Welcome back, ${user.name}`}
          </h1>
          <p className="max-w-xl text-sm text-[#6b5359]">
            {isKhmer
              ? "តាមដានធៀបអញ្ជើញ ពិនិត្យការបញ្ជាក់ចូលរួមរបស់ភ្ញៀវ និងគ្រប់គ្រងគំរូដែលអ្នកចូលចិត្តពីកន្លែងតែមួយ។"
              : "Track your active invitations, monitor guest RSVPs, and manage your saved templates from one place."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href={localizePath(locale, "/invitations")}
            className="inline-flex items-center gap-2 rounded-full border border-[#e6d5d9] bg-white px-4 py-2.5 text-sm font-medium text-[#48232d] transition hover:border-[#48232d]"
          >
            <MailOpen size={15} aria-hidden="true" />
            <span>{isKhmer ? "ធៀបអញ្ជើញរបស់ខ្ញុំ" : "My Invitations"}</span>
          </Link>
          <Link
            href={localizePath(locale, "/templates")}
            className="inline-flex items-center gap-2 rounded-full bg-[#48232d] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e2f3c]"
          >
            <Plus size={16} aria-hidden="true" />
            <span>{isKhmer ? "បង្កើតធៀបថ្មី" : "Create Invitation"}</span>
          </Link>
        </div>
      </section>

      {/* 4 Summary KPI Cards */}
      <section
        aria-label={isKhmer ? "សង្ខេបទិន្នន័យ" : "Invitation summary metrics"}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#efe2e5] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#6b5359]">
                  {kpi.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
                  <Icon size={16} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#48232d]">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#7c6268]">{kpi.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Plan Usage + Quick Workspace Shortcuts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#efe2e5] bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[#48232d]">
                  {isKhmer ? "ការប្រើប្រាស់កញ្ចប់សេវា" : "Plan Usage"}
                </h2>
                <span className="rounded-full bg-[#fdf1f3] px-2.5 py-0.5 text-xs font-semibold text-[#9e435a]">
                  {isKhmer ? "គម្រោងឥតគិតថ្លៃ" : "Free Plan"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#6b5359]">
                {isKhmer
                  ? "ធៀបអញ្ជើញដែលកំពុងផ្សាយ ២ ក្នុងចំណោម ៣ ត្រូវបានប្រើប្រាស់"
                  : "2 of 3 active published invitations used"}
              </p>
            </div>

            <Link
              href={localizePath(locale, "/pricing")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b65069] hover:text-[#48232d]"
            >
              <span>{isKhmer ? "មើលគម្រោងផ្សេងៗ" : "View plans"}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#f5e8eb]">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#48232d] to-[#b65069]" />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b5359]">
            <span>
              {isKhmer
                ? "រួមបញ្ចូលតំណភ្ញៀវ កូដ QR និងបញ្ជាក់ការចូលរួម RSVP"
                : "Includes personal guest links, QR codes & live RSVP tracking"}
            </span>
            <span className="font-medium text-[#48232d]">67%</span>
          </div>
        </section>

        {/* Quick Shortcuts */}
        <section className="grid grid-cols-1 gap-3">
          <Link
            href={localizePath(locale, "/favorites")}
            className="flex items-center justify-between rounded-2xl border border-[#efe2e5] bg-white p-4 transition hover:border-[#d6b2ba] hover:bg-[#fffcfd]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
                <Heart size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#48232d]">
                  {isKhmer ? "គំរូដែលចូលចិត្ត" : "Favorite Templates"}
                </p>
                <p className="text-xs text-[#6b5359]">
                  {isKhmer ? "គំរូដែលបានរក្សាទុក ៤" : "4 saved designs"}
                </p>
              </div>
            </div>
            <ArrowRight size={16} aria-hidden="true" className="text-[#9e6f7a]" />
          </Link>

          <Link
            href={localizePath(locale, "/profile")}
            className="flex items-center justify-between rounded-2xl border border-[#efe2e5] bg-white p-4 transition hover:border-[#d6b2ba] hover:bg-[#fffcfd]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf1f3] text-[#b65069]">
                <Settings size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#48232d]">
                  {isKhmer ? "គណនី និងការកំណត់" : "Profile & Settings"}
                </p>
                <p className="text-xs text-[#6b5359]">
                  {isKhmer ? "ភាសា ការជូនដំណឹង និងពាក្យសម្ងាត់" : "Language, alerts & password"}
                </p>
              </div>
            </div>
            <ArrowRight size={16} aria-hidden="true" className="text-[#9e6f7a]" />
          </Link>
        </section>
      </div>

      {/* Recent Invitations */}
      <section className="overflow-hidden rounded-2xl border border-[#efe2e5] bg-white">
        <div className="flex items-center justify-between border-b border-[#f2e6e9] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#48232d]">
              {isKhmer ? "ធៀបអញ្ជើញថ្មីៗ" : "Recent Invitations"}
            </h2>
            <p className="mt-0.5 text-xs text-[#6b5359]">
              {isKhmer
                ? "សង្ខេបធៀបកម្មវិធីដែលកំពុងផ្សាយ និងសេចក្តីព្រាងរបស់អ្នក"
                : "Quick overview of your upcoming and draft invitations"}
            </p>
          </div>
          <Link
            href={localizePath(locale, "/invitations")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#b65069] hover:text-[#48232d]"
          >
            <span>{isKhmer ? "មើលទាំងអស់" : "View all"}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-[#f2e6e9]">
          {RECENT_INVITATIONS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 px-6 py-4 transition hover:bg-[#fffcfd] sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      item.status === "upcoming"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-800"
                    }`}
                  >
                    {item.status === "upcoming"
                      ? isKhmer
                        ? "ជិតមកដល់"
                        : "Upcoming"
                      : isKhmer
                        ? "សេចក្តីព្រាង"
                        : "Draft"}
                  </span>
                  <span className="rounded-full bg-[#fdf1f3] px-2.5 py-0.5 text-xs font-medium text-[#9e435a]">
                    {isKhmer ? item.categoryKm : item.categoryEn}
                  </span>
                </div>

                <h3 className="truncate text-sm font-semibold text-[#48232d]">
                  {isKhmer ? item.titleKm : item.titleEn}
                </h3>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b5359]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={13} aria-hidden="true" className="text-[#9e6f7a]" />
                    <span>{formatDate(item.eventDate, locale)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} aria-hidden="true" className="text-[#9e6f7a]" />
                    <span className="truncate">
                      {isKhmer ? item.venueKm : item.venueEn}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                <span className="text-xs text-[#6b5359]">
                  {isKhmer
                    ? `${item.rsvpAttending} ចូលរួម · ${item.rsvpPending} រង់ចាំ`
                    : `${item.rsvpAttending} attending · ${item.rsvpPending} pending`}
                </span>
                <div className="flex items-center gap-2">
                  {item.status === "upcoming" && (
                    <button
                      type="button"
                      onClick={() => setShareTarget(item)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5e2f3c]"
                    >
                      <QrCode size={13} aria-hidden="true" />
                      <span>{isKhmer ? "តំណ & QR" : "Link & QR"}</span>
                    </button>
                  )}
                  <Link
                    href={`${localizePath(locale, "/invitations")}?status=${item.status === "draft" ? "drafts" : "upcoming"}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#e6d5d9] bg-white px-3 py-1.5 text-xs font-medium text-[#48232d] transition hover:border-[#48232d]"
                  >
                    <span>{isKhmer ? "គ្រប់គ្រង" : "Manage"}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {shareTarget && (
        <InvitationShareModal
          open={Boolean(shareTarget)}
          onClose={() => setShareTarget(null)}
          slug={shareTarget.slug}
          titleEn={shareTarget.titleEn}
          titleKm={shareTarget.titleKm}
          defaultLocale={locale}
        />
      )}
    </div>
  );
}
