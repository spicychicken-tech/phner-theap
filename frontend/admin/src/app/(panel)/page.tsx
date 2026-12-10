import Link from "next/link";
import { ArrowRight, FolderKanban, ShieldCheck, Sparkles } from "lucide-react";

export default function AdminOverviewPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-2xs">
        <div className="bg-[#0F3B31] px-6 py-8 text-[#F6F1E0] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/60 bg-[#1F5A4B] px-3 py-1 text-xs font-semibold text-[#EFE6C8]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C9A24B]" />
            <span>Phner Theap · Admin Console</span>
          </div>
          <h2 className="mt-4 text-2xl sm:text-3xl font-bold text-white">
            Welcome to Phner Theap Admin{" "}
            <span className="font-khmer text-xl sm:text-2xl font-normal text-[#EFE6C8]">
              (ផ្ទាំងគ្រប់គ្រងផ្ញើធៀប)
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#EFE6C8]/85">
            Manage bilingual ceremony categories, invitation templates, host accounts, and platform plans across Khmer and English.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8">
          <Link
            href="/categories"
            className="group flex flex-col justify-between rounded-2xl border border-[#DCE6DF] bg-[#F5F8F6] p-5 hover:border-[#0F3B31] hover:bg-[#E5F1E8]/60 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F3B31] text-[#C9A24B]">
                  <FolderKanban className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#EFE6C8] border border-[#C9A24B]/60 px-2.5 py-0.5 text-xs font-semibold text-[#0F3B31]">
                  Active
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#152822]">
                Ceremony Categories{" "}
                <span className="font-khmer text-base font-semibold text-[#1F5A4B]">
                  · ប្រភេទពិធី
                </span>
              </h3>
              <p className="mt-1 text-xs text-[#536860]">
                Browse all English &amp; Khmer ceremony categories, display ordering, and active/hidden visibility status.
              </p>
            </div>

            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3B31] group-hover:translate-x-0.5 transition-transform">
              <span>Open Categories Directory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <div className="flex flex-col justify-between rounded-2xl border border-[#DCE6DF] bg-white p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F1E8] text-[#0F3B31]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#F5F8F6] border border-[#DCE6DF] px-2.5 py-0.5 text-xs font-medium text-[#536860]">
                  Upcoming
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#152822]">
                Live Platform Metrics
              </h3>
              <p className="mt-1 text-xs text-[#536860]">
                Real-time host signups, published invitations, RSVP totals, and paid orders aggregation.
              </p>
            </div>

            <span className="mt-5 text-xs font-medium text-[#536860]">
              Scheduled for Sprint 6
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
