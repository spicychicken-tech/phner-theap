"use client";

import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, X } from "lucide-react";
import { useAdminLocale, type AdminLocale } from "@/components/layout";
import type { CategoryItem, CreateCategoryPayload } from "@/types";

export interface CategoryFormModalProps {
  mode: "create" | "edit";
  initialCategory?: CategoryItem | null;
  defaultSortOrder: number;
  onClose: () => void;
  onSubmit: (payload: CreateCategoryPayload) => Promise<void>;
}

interface FieldErrors {
  nameEn?: string;
  nameKm?: string;
  slug?: string;
  sortOrder?: string;
  descriptionEn?: string;
  descriptionKm?: string;
}

const KHMER_CHAR_REGEX = /[\u1780-\u17FF\u19E0-\u19FF]/;
const ENGLISH_LETTER_REGEX = /[A-Za-z]/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function validateEnglishText(
  raw: string,
  required: boolean,
  locale: AdminLocale
): string | undefined {
  const value = raw.trim();
  if (!value) {
    if (!required) return undefined;
    return locale === "km"
      ? "សូមបញ្ចូលឈ្មោះជាភាសាអង់គ្លេស។"
      : "Please enter the English name.";
  }
  if (KHMER_CHAR_REGEX.test(value)) {
    return locale === "km"
      ? "ត្រូវតែជាអក្សរអង់គ្លេស (មិនអនុញ្ញាតឱ្យបញ្ចូលអក្សរខ្មែរទេ)។"
      : "It should be English text (Khmer characters are not allowed).";
  }
  if (!ENGLISH_LETTER_REGEX.test(value)) {
    return locale === "km"
      ? "សូមបញ្ចូលអក្សរអង់គ្លេសយ៉ាងតិចមួយតួ។"
      : "It should contain English letters (A–Z).";
  }
  return undefined;
}

function validateKhmerText(
  raw: string,
  required: boolean,
  locale: AdminLocale
): string | undefined {
  const value = raw.trim();
  if (!value) {
    if (!required) return undefined;
    return locale === "km"
      ? "សូមបញ្ចូលឈ្មោះជាភាសាខ្មែរ។"
      : "Please enter the Khmer name.";
  }
  if (ENGLISH_LETTER_REGEX.test(value)) {
    return locale === "km"
      ? "ត្រូវតែជាអក្សរខ្មែរ (មិនអនុញ្ញាតឱ្យបញ្ចូលអក្សរអង់គ្លេសទេ)។"
      : "It should be Khmer text (English letters are not allowed).";
  }
  if (!KHMER_CHAR_REGEX.test(value)) {
    return locale === "km"
      ? "សូមបញ្ចូលអក្សរខ្មែរ (ក–អ)។"
      : "It should contain Khmer characters.";
  }
  return undefined;
}

function inputClassName(hasError: boolean, extra = ""): string {
  const base =
    "mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#152822] focus:bg-white focus:outline-none";
  const state = hasError
    ? "border-rose-500 bg-rose-50/40 focus:border-rose-600"
    : "border-[#DCE6DF] bg-[#F5F8F6] focus:border-[#0F3B31]";
  return `${base} ${state} ${extra}`.trim();
}

export function CategoryFormModal({
  mode,
  initialCategory,
  defaultSortOrder,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const { locale } = useAdminLocale();
  const [nameEn, setNameEn] = useState(initialCategory?.name.en ?? "");
  const [nameKm, setNameKm] = useState(initialCategory?.name.km ?? "");
  const [slug, setSlug] = useState(initialCategory?.slug ?? "");
  const [slugEditedManually, setSlugEditedManually] = useState(
    mode === "edit"
  );
  const [descriptionEn, setDescriptionEn] = useState(
    initialCategory?.description.en ?? ""
  );
  const [descriptionKm, setDescriptionKm] = useState(
    initialCategory?.description.km ?? ""
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialCategory?.sortOrder ?? defaultSortOrder)
  );
  const [isActive, setIsActive] = useState(initialCategory?.isActive ?? true);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [serverErrors, setServerErrors] = useState<{
    general?: string;
    slug?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  // Live script validation as the user types + full required/format checks after submit
  const fieldErrors: FieldErrors = {
    nameEn: validateEnglishText(nameEn, submittedOnce, locale),
    nameKm: validateKhmerText(nameKm, submittedOnce, locale),
    descriptionEn: validateEnglishText(descriptionEn, false, locale),
    descriptionKm: validateKhmerText(descriptionKm, false, locale),
    slug: (() => {
      if (serverErrors.slug) return serverErrors.slug;
      const trimmed = slug.trim();
      if (!trimmed && !submittedOnce) return undefined;
      const resolved = (trimmed || toSlug(nameEn)).toLowerCase();
      if (!resolved) {
        return locale === "km"
          ? "សូមបញ្ចូល Slug ជាអក្សរអង់គ្លេសតូច។"
          : "Slug is required (lowercase English letters/hyphens).";
      }
      if (!SLUG_REGEX.test(resolved)) {
        return locale === "km"
          ? "Slug អាចប្រើបានតែអក្សរអង់គ្លេសតូច (a-z), លេខ និងសញ្ញាដក (-) ប៉ុណ្ណោះ។"
          : "Slug must use only lowercase English letters (a-z), numbers, and hyphens.";
      }
      return undefined;
    })(),
    sortOrder: (() => {
      const parsed = Number.parseInt(sortOrder, 10);
      if (Number.isNaN(parsed) || parsed < 0) {
        return locale === "km"
          ? "លំដាប់បង្ហាញត្រូវតែជាលេខវិជ្ជមាន។"
          : "Order must be a non-negative whole number.";
      }
      return undefined;
    })(),
  };

  const handleNameEnChange = (value: string) => {
    setNameEn(value);
    setServerErrors({});
    if (!slugEditedManually) {
      setSlug(toSlug(value));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittedOnce(true);
    setServerErrors({});

    const nextNameEnErr = validateEnglishText(nameEn, true, locale);
    const nextNameKmErr = validateKhmerText(nameKm, true, locale);
    const nextDescEnErr = validateEnglishText(descriptionEn, false, locale);
    const nextDescKmErr = validateKhmerText(descriptionKm, false, locale);
    const resolvedSlug = (slug.trim() || toSlug(nameEn)).toLowerCase();
    const parsedOrder = Number.parseInt(sortOrder, 10);
    const slugInvalid = !resolvedSlug || !SLUG_REGEX.test(resolvedSlug);
    const orderInvalid = Number.isNaN(parsedOrder) || parsedOrder < 0;

    if (
      nextNameEnErr ||
      nextNameKmErr ||
      nextDescEnErr ||
      nextDescKmErr ||
      slugInvalid ||
      orderInvalid
    ) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        slug: resolvedSlug,
        name: { en: nameEn.trim(), km: nameKm.trim() },
        description: {
          en: descriptionEn.trim(),
          km: descriptionKm.trim(),
        },
        sortOrder: parsedOrder,
        isActive,
      });
      onClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save category";
      if (message.toLowerCase().includes("slug")) {
        setServerErrors({
          slug:
            locale === "km"
              ? `Slug "${resolvedSlug}" មានរួចហើយ។ សូមប្តូរឈ្មោះ ឬ Slug ផ្សេង។`
              : message,
        });
      } else {
        setServerErrors({ general: message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-form-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between bg-[#0F3B31] px-6 py-4 text-[#F6F1E0]">
          <div>
            <h3
              id="category-form-title"
              className="text-base font-bold text-white"
            >
              {mode === "create"
                ? locale === "km"
                  ? "បន្ថែមប្រភេទពិធីថ្មី"
                  : "Add Ceremony Category"
                : locale === "km"
                  ? "កែប្រែប្រភេទពិធី"
                  : "Edit Ceremony Category"}
            </h3>
            <p className="text-xs text-[#EFE6C8]/85">
              {locale === "km"
                ? "បញ្ចូលឈ្មោះភាសាអង់គ្លេស និងភាសាខ្មែរ"
                : "English & Khmer bilingual category fields"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#EFE6C8]/80 hover:bg-[#1F5A4B] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form noValidate onSubmit={(e) => void handleSubmit(e)}>
          <div className="max-h-[72vh] overflow-y-auto p-6 space-y-5">
            {serverErrors.general && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{serverErrors.general}</span>
              </div>
            )}

            {/* Names (EN & KM) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category-name-en"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  {locale === "km" ? (
                    <span className="font-khmer">ឈ្មោះអង់គ្លេស</span>
                  ) : (
                    "Name (EN)"
                  )}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="category-name-en"
                  type="text"
                  maxLength={100}
                  value={nameEn}
                  onChange={(e) => handleNameEnChange(e.target.value)}
                  placeholder="e.g. Wedding"
                  aria-invalid={Boolean(fieldErrors.nameEn)}
                  className={inputClassName(Boolean(fieldErrors.nameEn))}
                />
                {fieldErrors.nameEn && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.nameEn}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category-name-km"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  {locale === "km" ? (
                    <span className="font-khmer">ឈ្មោះខ្មែរ</span>
                  ) : (
                    "Name (KM)"
                  )}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="category-name-km"
                  type="text"
                  maxLength={100}
                  value={nameKm}
                  onChange={(e) => {
                    setNameKm(e.target.value);
                    setServerErrors({});
                  }}
                  placeholder="ឧ. ពិធីមង្គលការ"
                  aria-invalid={Boolean(fieldErrors.nameKm)}
                  className={inputClassName(
                    Boolean(fieldErrors.nameKm),
                    "font-khmer"
                  )}
                />
                {fieldErrors.nameKm && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.nameKm}
                  </p>
                )}
              </div>
            </div>

            {/* Slug & Order & Visibility */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label
                  htmlFor="category-slug"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  Slug
                </label>
                <input
                  id="category-slug"
                  type="text"
                  maxLength={80}
                  value={slug}
                  onChange={(e) => {
                    setSlugEditedManually(true);
                    setSlug(e.target.value.toLowerCase());
                    setServerErrors((prev) => ({ ...prev, slug: undefined }));
                  }}
                  placeholder="wedding"
                  aria-invalid={Boolean(fieldErrors.slug)}
                  className={inputClassName(
                    Boolean(fieldErrors.slug),
                    "font-mono text-xs text-[#0F3B31]"
                  )}
                />
                {fieldErrors.slug && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.slug}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category-sort-order"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  {locale === "km" ? (
                    <span className="font-khmer">លំដាប់</span>
                  ) : (
                    "Order"
                  )}
                </label>
                <input
                  id="category-sort-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.sortOrder)}
                  className={inputClassName(Boolean(fieldErrors.sortOrder))}
                />
                {fieldErrors.sortOrder && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.sortOrder}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#152822]">
                  {locale === "km" ? (
                    <span className="font-khmer">ស្ថានភាព</span>
                  ) : (
                    "Status"
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`mt-1.5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0F3B31]/30 bg-[#E5F1E8] text-[#0F3B31]"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {locale === "km" ? (
                      <span className="font-khmer">
                        {isActive ? "សកម្ម" : "បានលាក់"}
                      </span>
                    ) : (
                      <span>{isActive ? "Active" : "Hidden"}</span>
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* Descriptions */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category-desc-en"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  {locale === "km" ? (
                    <span className="font-khmer">ការពិពណ៌នាអង់គ្លេស</span>
                  ) : (
                    "Description (EN)"
                  )}
                </label>
                <textarea
                  id="category-desc-en"
                  rows={2}
                  maxLength={300}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  placeholder="Short English summary..."
                  aria-invalid={Boolean(fieldErrors.descriptionEn)}
                  className={inputClassName(
                    Boolean(fieldErrors.descriptionEn),
                    "py-2 text-xs"
                  )}
                />
                {fieldErrors.descriptionEn && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.descriptionEn}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category-desc-km"
                  className="block text-xs font-semibold text-[#152822]"
                >
                  {locale === "km" ? (
                    <span className="font-khmer">ការពិពណ៌នាខ្មែរ</span>
                  ) : (
                    "Description (KM)"
                  )}
                </label>
                <textarea
                  id="category-desc-km"
                  rows={2}
                  maxLength={300}
                  value={descriptionKm}
                  onChange={(e) => setDescriptionKm(e.target.value)}
                  placeholder="ការពិពណ៌នាសង្ខេបជាភាសាខ្មែរ..."
                  aria-invalid={Boolean(fieldErrors.descriptionKm)}
                  className={inputClassName(
                    Boolean(fieldErrors.descriptionKm),
                    "py-2 font-khmer text-xs"
                  )}
                />
                {fieldErrors.descriptionKm && (
                  <p
                    role="alert"
                    className={`mt-1.5 text-xs font-medium text-rose-600 ${
                      locale === "km" ? "font-khmer" : ""
                    }`}
                  >
                    {fieldErrors.descriptionKm}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE6DF] bg-[#F5F8F6] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-[#DCE6DF] bg-white px-4 py-2 text-xs font-semibold text-[#536860] hover:text-[#152822] cursor-pointer"
            >
              {locale === "km" ? "បោះបង់" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3B31] px-4 py-2 text-xs font-semibold text-[#EFE6C8] hover:bg-[#1F5A4B] disabled:opacity-60 cursor-pointer"
            >
              {submitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                {mode === "create"
                  ? locale === "km"
                    ? "បន្ថែមប្រភេទពិធី"
                    : "Save Category"
                  : locale === "km"
                    ? "រក្សាទុកការកែប្រែ"
                    : "Update Category"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
