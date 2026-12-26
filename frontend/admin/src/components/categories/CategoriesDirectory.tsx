"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Ban,
  Eye,
  EyeOff,
  GripVertical,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useAdminLocale } from "@/components/layout";
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  reorderAdminCategories,
  toggleAdminCategoryStatus,
  updateAdminCategory,
} from "@/lib/api-client";
import { SAMPLE_CATEGORIES } from "@/lib/sample-categories";
import type {
  CategoryItem,
  CategoryStatusFilter,
  CreateCategoryPayload,
} from "@/types";
import { CategoryFormModal } from "./CategoryFormModal";

export function CategoriesDirectory() {
  const { locale } = useAdminLocale();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<"mongodb" | "sample">("mongodb");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CategoryStatusFilter>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryItem | null>(null);
  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    category: CategoryItem | null;
  }>({ open: false, mode: "create", category: null });
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [counts, setCounts] = useState({
    totalAll: 0,
    activeCount: 0,
    hiddenCount: 0,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchCategoriesSnapshot = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await getAdminCategories({
          search: debouncedSearch || undefined,
          status: statusFilter,
          limit: 100,
          signal,
        });

        return {
          data: response.data,
          counts: {
            totalAll: response.meta.totalAll,
            activeCount: response.meta.activeCount,
            hiddenCount: response.meta.hiddenCount,
          },
          source: "mongodb" as const,
        };
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return null;
        }

        const activeSampleCount = SAMPLE_CATEGORIES.filter(
          (item) => item.isActive
        ).length;
        const hiddenSampleCount = SAMPLE_CATEGORIES.length - activeSampleCount;

        const filteredSample = SAMPLE_CATEGORIES.filter((item) => {
          if (statusFilter === "active" && !item.isActive) return false;
          if (statusFilter === "hidden" && item.isActive) return false;
          if (!debouncedSearch) return true;
          const q = debouncedSearch.toLowerCase();
          return (
            item.name.en.toLowerCase().includes(q) ||
            item.name.km.toLowerCase().includes(q) ||
            item.slug.toLowerCase().includes(q) ||
            item.description.en.toLowerCase().includes(q) ||
            item.description.km.toLowerCase().includes(q)
          );
        });

        return {
          data: [...filteredSample],
          counts: {
            totalAll: SAMPLE_CATEGORIES.length,
            activeCount: activeSampleCount,
            hiddenCount: hiddenSampleCount,
          },
          source: "sample" as const,
        };
      }
    },
    [debouncedSearch, statusFilter]
  );

  const reloadCategories = useCallback(async () => {
    setLoading(true);
    const result = await fetchCategoriesSnapshot();
    if (result) {
      setCategories(result.data);
      setCounts(result.counts);
      setDataSource(result.source);
    }
    setLoading(false);
  }, [fetchCategoriesSnapshot]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    void fetchCategoriesSnapshot(controller.signal).then((result) => {
      if (cancelled || !result) return;
      setCategories(result.data);
      setCounts(result.counts);
      setDataSource(result.source);
      setLoading(false);
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [fetchCategoriesSnapshot]);

  const handleSaveCategory = async (payload: CreateCategoryPayload) => {
    setActionError(null);
    if (formState.mode === "create") {
      await createAdminCategory(payload);
    } else if (formState.category) {
      const targetId = formState.category._id ?? formState.category.slug;
      await updateAdminCategory(targetId, payload);
    }
    await reloadCategories();
  };

  const handleToggleStatus = async (category: CategoryItem) => {
    const targetId = category._id ?? category.slug;
    setActionError(null);
    setBusyId(targetId);

    try {
      await toggleAdminCategoryStatus(targetId, !category.isActive);
      await reloadCategories();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to update visibility"
      );
    } finally {
      setBusyId(null);
    }
  };

  const persistReorderedList = async (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= categories.length ||
      toIndex >= categories.length
    ) {
      return;
    }

    const reordered = [...categories];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    const updatedList = reordered.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));
    setCategories(updatedList);
    setActionError(null);

    const orderedIds = updatedList
      .map((item) => item._id)
      .filter(
        (id): id is string =>
          typeof id === "string" && id.length > 0 && !id.startsWith("sample-")
      );

    if (orderedIds.length === updatedList.length) {
      try {
        await reorderAdminCategories(orderedIds);
      } catch (error) {
        setActionError(
          error instanceof Error ? error.message : "Failed to save new order"
        );
        await reloadCategories();
      }
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    await persistReorderedList(index, index + direction);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget._id ?? deleteTarget.slug;
    setDeleting(true);
    setActionError(null);

    try {
      await deleteAdminCategory(targetId);
      setDeleteTarget(null);
      if (selectedCategory?.slug === deleteTarget.slug) {
        setSelectedCategory(null);
      }
      await reloadCategories();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to delete category"
      );
    } finally {
      setDeleting(false);
    }
  };

  const statusTabs = useMemo(
    () =>
      [
        {
          id: "all" as const,
          labelEn: "All Categories",
          labelKm: "ទាំងអស់",
        },
        {
          id: "active" as const,
          labelEn: "Active",
          labelKm: "សកម្ម",
        },
        {
          id: "hidden" as const,
          labelEn: "Hidden",
          labelKm: "បានលាក់",
        },
      ] as const,
    []
  );

  const canReorder =
    statusFilter === "all" && !debouncedSearch && categories.length > 1;

  const nextSortOrder = useMemo(() => {
    if (categories.length === 0) return 1;
    return Math.max(...categories.map((item) => item.sortOrder)) + 1;
  }, [categories]);

  const activeRatio =
    counts.totalAll > 0
      ? Math.round((counts.activeCount / counts.totalAll) * 100)
      : 0;
  const hiddenRatio =
    counts.totalAll > 0 ? Math.max(0, 100 - activeRatio) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Banner + Add Item CTA */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE6DF] bg-white p-5 sm:p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#152822]">
            {locale === "km" ? (
              <span className="font-khmer">បញ្ជីប្រភេទពិធីសម្រាប់ធៀបអញ្ជើញ</span>
            ) : (
              "Invitation Ceremony Categories"
            )}
          </h2>
          <p className="text-sm text-[#536860]">
            {locale === "km" ? (
              <span className="font-khmer">
                បន្ថែម កែប្រែ រៀបចំលំដាប់ និងបិទបើកការបង្ហាញប្រភេទពិធីជាភាសាខ្មែរ និងអង់គ្លេស។
              </span>
            ) : (
              "Add, edit, reorder, and toggle bilingual English & Khmer ceremony categories."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => void reloadCategories()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] px-4 py-2.5 text-xs font-semibold text-[#0F3B31] hover:bg-[#E5F1E8] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#1F5A4B] ${
                loading ? "animate-spin" : ""
              }`}
            />
            <span>{locale === "km" ? "ផ្ទុកឡើងវិញ" : "Refresh"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setFormState({ open: true, mode: "create", category: null })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F3B31] px-4 py-2.5 text-xs font-semibold text-[#EFE6C8] shadow-xs hover:bg-[#1F5A4B] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#C9A24B]" />
            <span>
              {locale === "km" ? (
                <span className="font-khmer">បន្ថែមធាតុ</span>
              ) : (
                "Add item"
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Offline fallback alert if backend API (:4000) is not running */}
      {dataSource === "sample" && (
        <div className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <span className="font-semibold">Backend API (:4000) not reachable:</span>{" "}
          Showing sample preview data. Start{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
            cd backend &amp;&amp; npm run dev
          </code>{" "}
          to save changes directly to MongoDB.
        </div>
      )}

      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="rounded p-1 hover:bg-rose-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 3 Interactive KPI Summary Cards */}
      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3">
        {/* Card 1: Total Categories (Deep Emerald Feature Card) */}
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br from-[#0F3B31] to-[#184E41] p-5 text-left text-[#F6F1E0] shadow-xs transition-all hover:shadow-md cursor-pointer ${
            statusFilter === "all"
              ? "border-[#C9A24B] ring-2 ring-[#C9A24B]/35"
              : "border-[#0F3B31] hover:border-[#C9A24B]/60"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[#EFE6C8]/90">
              {locale === "km" ? (
                <span className="font-khmer">ប្រភេទពិធីសរុប</span>
              ) : (
                "Total Categories"
              )}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold leading-none tracking-tight text-white [font-variant-numeric:lining-nums_tabular-nums]">
              {counts.totalAll}
            </span>
          </div>

          <p className="mt-3 min-h-[18px] text-xs leading-[18px] text-[#EFE6C8]/75">
            {locale === "km" ? (
              <span className="font-khmer">គាំទ្រភាសាខ្មែរ និងអង់គ្លេសពេញលេញ</span>
            ) : (
              "Bilingual English & Khmer catalog"
            )}
          </p>
        </button>

        {/* Card 2: Active Categories */}
        <button
          type="button"
          onClick={() => setStatusFilter("active")}
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition-all hover:border-[#0F3B31]/50 hover:shadow-sm cursor-pointer ${
            statusFilter === "active"
              ? "border-[#0F3B31] ring-2 ring-[#0F3B31]/20"
              : "border-[#DCE6DF]"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#536860]">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#31A24C] ring-2 ring-[#31A24C]/25"
              />
              {locale === "km" ? (
                <span className="font-khmer">សកម្ម</span>
              ) : (
                "Active Categories"
              )}
            </span>
            <span className="rounded-full bg-[#E5F1E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3B31] [font-variant-numeric:lining-nums_tabular-nums]">
              {activeRatio}%
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold leading-none tracking-tight text-[#0F3B31] [font-variant-numeric:lining-nums_tabular-nums]">
              {counts.activeCount}
            </span>
            <span className="text-xs text-[#536860] [font-variant-numeric:lining-nums_tabular-nums]">
              / {counts.totalAll}
            </span>
          </div>

          <div className="mt-3 flex min-h-[18px] w-full items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5F1E8]">
              <div
                className="h-full rounded-full bg-[#31A24C] transition-all duration-300"
                style={{ width: `${activeRatio}%` }}
              />
            </div>
          </div>
        </button>

        {/* Card 3: Hidden Categories */}
        <button
          type="button"
          onClick={() => setStatusFilter("hidden")}
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition-all hover:border-[#C9A24B] hover:shadow-sm cursor-pointer ${
            statusFilter === "hidden"
              ? "border-[#C9A24B] ring-2 ring-[#C9A24B]/25"
              : "border-[#DCE6DF]"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#536860]">
              <EyeOff className="h-3.5 w-3.5 text-[#9A7422]" />
              {locale === "km" ? (
                <span className="font-khmer">បានលាក់</span>
              ) : (
                "Hidden Entries"
              )}
            </span>
            <span className="rounded-full bg-[#EFE6C8]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5C1E] [font-variant-numeric:lining-nums_tabular-nums]">
              {hiddenRatio}%
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold leading-none tracking-tight text-[#7A5C1E] [font-variant-numeric:lining-nums_tabular-nums]">
              {counts.hiddenCount}
            </span>
            <span className="text-xs text-[#536860] [font-variant-numeric:lining-nums_tabular-nums]">
              / {counts.totalAll}
            </span>
          </div>

          <p className="mt-3 min-h-[18px] text-xs leading-[18px] text-[#536860]">
            {locale === "km" ? (
              <span className="font-khmer">លាក់ទុកដោយមិនលុបប្រវត្តិ</span>
            ) : (
              "Hidden without deleting history"
            )}
          </p>
        </button>
      </div>

      {/* Filter, Search & View Mode Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6DF] bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        {/* Status Segmented Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F5F8F6] p-1 border border-[#DCE6DF]"
          role="tablist"
          aria-label="Filter categories by visibility"
        >
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0F3B31] text-[#EFE6C8] shadow-2xs"
                    : "text-[#536860] hover:text-[#0F3B31]"
                }`}
              >
                <span>
                  {locale === "km" ? (
                    <span className="font-khmer">{tab.labelKm}</span>
                  ) : (
                    tab.labelEn
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input + Table/Grid Switcher */}
        <div className="flex flex-1 items-center gap-2.5 lg:max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#536860]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                locale === "km"
                  ? "ស្វែងរកឈ្មោះ..."
                  : "Search names..."
              }
              aria-label="Search categories"
              className="w-full rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] py-2 pl-9 pr-8 text-sm text-[#152822] placeholder:text-[#536860]/75 focus:border-[#0F3B31] focus:bg-white focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-[#536860] hover:text-[#0F3B31] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className="inline-flex items-center rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] p-1"
            role="group"
            aria-label="Toggle layout view"
          >
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#0F3B31] text-[#EFE6C8]"
                  : "text-[#536860] hover:text-[#0F3B31]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#0F3B31] text-[#EFE6C8]"
                  : "text-[#536860] hover:text-[#0F3B31]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Loading / Empty / Table / Grid */}
      {loading ? (
        <div className="rounded-2xl border border-[#DCE6DF] bg-white p-10 text-center shadow-2xs">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#0F3B31]" />
          <p className="mt-3 text-sm font-medium text-[#536860]">
            {locale === "km" ? (
              <span className="font-khmer">កំពុងទាញយកទិន្នន័យប្រភេទពិធី...</span>
            ) : (
              "Loading ceremony categories..."
            )}
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE6DF] bg-white p-12 text-center shadow-2xs">
          <p className="text-base font-semibold text-[#152822]">
            {locale === "km" ? (
              <span className="font-khmer">រកមិនឃើញប្រភេទពិធីដែលត្រូវនឹងការស្វែងរកទេ</span>
            ) : (
              "No categories match your current filter"
            )}
          </p>
          <p className="mt-1 text-sm text-[#536860]">
            Try clearing your search keyword or add a new ceremony category.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setStatusFilter("all");
              }}
              className="inline-flex items-center rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] px-4 py-2 text-xs font-semibold text-[#0F3B31] hover:bg-[#E5F1E8] cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() =>
                setFormState({ open: true, mode: "create", category: null })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3B31] px-4 py-2 text-xs font-semibold text-[#EFE6C8] hover:bg-[#1F5A4B] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add item</span>
            </button>
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="min-w-[820px] w-full table-fixed divide-y divide-[#DCE6DF] text-left text-sm">
              <thead className="bg-[#0F3B31] text-xs font-semibold text-[#EFE6C8]">
                <tr>
                  <th scope="col" className="w-28 px-4 py-3.5">
                    {locale === "km" ? (
                      <span className="font-khmer">លំដាប់</span>
                    ) : (
                      "Order"
                    )}
                  </th>
                  <th scope="col" className="w-[24%] px-4 py-3.5">
                    {locale === "km" ? (
                      <span className="font-khmer">ឈ្មោះអង់គ្លេស</span>
                    ) : (
                      "Name (EN)"
                    )}
                  </th>
                  <th scope="col" className="w-[28%] px-4 py-3.5">
                    {locale === "km" ? (
                      <span className="font-khmer">ឈ្មោះខ្មែរ</span>
                    ) : (
                      "Name (KM)"
                    )}
                  </th>
                  <th scope="col" className="w-36 px-4 py-3.5">
                    {locale === "km" ? (
                      <span className="font-khmer">ស្ថានភាព</span>
                    ) : (
                      "Status"
                    )}
                  </th>
                  <th scope="col" className="w-68 px-4 py-3.5 text-center">
                    {locale === "km" ? (
                      <span className="font-khmer">សកម្មភាព</span>
                    ) : (
                      "Actions"
                    )}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6DF] bg-white">
                {categories.map((category, index) => {
                  const itemId = category._id ?? category.slug;
                  const isBusy = busyId === itemId;
                  const isDragTarget =
                    canReorder && dragOverIndex === index && dragIndex !== index;

                  return (
                    <tr
                      key={itemId}
                      draggable={canReorder}
                      onDragStart={() => {
                        if (!canReorder) return;
                        setDragIndex(index);
                      }}
                      onDragOver={(event) => {
                        if (!canReorder) return;
                        event.preventDefault();
                        if (dragOverIndex !== index) {
                          setDragOverIndex(index);
                        }
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (canReorder && dragIndex !== null) {
                          void persistReorderedList(dragIndex, index);
                        }
                        setDragIndex(null);
                        setDragOverIndex(null);
                      }}
                      onDragEnd={() => {
                        setDragIndex(null);
                        setDragOverIndex(null);
                      }}
                      className={`group odd:bg-white even:bg-[#EBF4EE] hover:bg-[#E2EFE6] transition-colors ${
                        isDragTarget ? "ring-2 ring-inset ring-[#0F3B31]" : ""
                      }`}
                    >
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <GripVertical
                            className={`h-4 w-4 text-[#536860]/70 ${
                              canReorder ? "cursor-grab active:cursor-grabbing" : ""
                            }`}
                          />
                          <span className="text-sm font-medium tabular-nums text-[#152822]">
                            {String(category.sortOrder).padStart(2, "0")}
                          </span>
                          {canReorder && (
                            <div className="flex flex-col opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => void handleMoveOrder(index, -1)}
                                aria-label={`Move ${category.name.en} up`}
                                className="rounded p-0.5 text-[#536860] hover:bg-white hover:text-[#0F3B31] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={index === categories.length - 1}
                                onClick={() => void handleMoveOrder(index, 1)}
                                aria-label={`Move ${category.name.en} down`}
                                className="rounded p-0.5 text-[#536860] hover:bg-white hover:text-[#0F3B31] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium text-[#152822]">
                          {category.name.en}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-khmer font-medium text-[#152822]">
                          {category.name.km}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleStatus(category)}
                          title="Click to toggle Active / Hidden"
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                            category.isActive
                              ? "bg-white border-[#0F3B31]/25 text-[#0F3B31] shadow-2xs hover:bg-[#F5F8F6]"
                              : "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100"
                          }`}
                        >
                          {category.isActive ? (
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#31A24C] ring-2 ring-[#31A24C]/25"
                            />
                          ) : (
                            <Ban className="h-3.5 w-3.5 text-rose-600" />
                          )}
                          {locale === "km" ? (
                            <span className="font-khmer">
                              {category.isActive ? "សកម្ម" : "បានលាក់"}
                            </span>
                          ) : (
                            <span>
                              {category.isActive ? "Active" : "Hidden"}
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({
                                open: true,
                                mode: "edit",
                                category,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24B]/70 bg-[#EFE6C8]/65 px-3 py-1.5 text-xs font-semibold text-[#0F3B31] hover:bg-[#EFE6C8] transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{locale === "km" ? "កែប្រែ" : "Edit"}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleStatus(category)}
                            title={
                              category.isActive
                                ? "Hide category"
                                : "Show category"
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE6DF] bg-[#F5F8F6] px-2.5 py-1.5 text-xs font-semibold text-[#0F3B31] hover:bg-[#E5F1E8] transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {category.isActive ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                            <span className="hidden sm:inline">
                              {locale === "km" ? (
                                <span className="font-khmer">
                                  {category.isActive ? "លាក់" : "បង្ហាញ"}
                                </span>
                              ) : category.isActive ? (
                                "Hide"
                              ) : (
                                "Show"
                              )}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedCategory(category)}
                            title="View details"
                            aria-label={`View ${category.name.en} details`}
                            className="inline-flex items-center justify-center rounded-xl border border-[#DCE6DF] bg-white p-1.5 text-[#536860] hover:bg-[#E5F1E8] hover:text-[#0F3B31] transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(category)}
                            title="Delete category"
                            aria-label={`Delete ${category.name.en}`}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 p-1.5 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-1 border-t border-[#DCE6DF] bg-[#F5F8F6] px-4 py-3 text-xs text-[#536860] sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-[#152822]">
              {locale === "km" ? (
                <span className="font-khmer">
                  លាក់ធាតុដែលមិនប្រើ ដោយមិនលុបប្រវត្តិ។
                </span>
              ) : (
                "Hide unused entries without deleting their history."
              )}
            </p>
            <span>
              Showing <strong className="text-[#152822]">{categories.length}</strong>{" "}
              of <strong className="text-[#152822]">{counts.totalAll}</strong>{" "}
              categories
            </span>
          </div>
        </div>
      ) : (
        /* Card Grid View */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category._id ?? category.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE6DF] bg-white p-5 shadow-2xs hover:border-[#0F3B31]/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#EFE6C8]/70 px-2.5 py-0.5 text-xs font-bold text-[#0F3B31]">
                    {String(category.sortOrder).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleToggleStatus(category)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                      category.isActive
                        ? "bg-white border border-[#0F3B31]/25 text-[#0F3B31]"
                        : "bg-rose-50 border border-rose-200 text-rose-800"
                    }`}
                  >
                    {category.isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#31A24C]"
                      />
                    )}
                    {locale === "km" ? (
                      <span className="font-khmer">
                        {category.isActive ? "សកម្ម" : "បានលាក់"}
                      </span>
                    ) : category.isActive ? (
                      "Active"
                    ) : (
                      "Hidden"
                    )}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[#152822]">
                  {category.name.en}
                </h3>
                <p className="font-khmer text-sm font-semibold text-[#1F5A4B]">
                  {category.name.km}
                </p>

                <p className="mt-2 text-xs text-[#536860]">
                  {locale === "km" ? (
                    <span className="font-khmer">{category.description.km}</span>
                  ) : (
                    category.description.en
                  )}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#DCE6DF]/80 pt-3">
                <code className="rounded bg-[#F5F8F6] px-2 py-0.5 font-mono text-xs text-[#1F5A4B]">
                  /{category.slug}
                </code>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFormState({ open: true, mode: "edit", category })
                    }
                    className="text-xs font-semibold text-[#0F3B31] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className="text-xs font-semibold text-[#536860] hover:text-[#0F3B31] cursor-pointer"
                  >
                    Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {formState.open && (
        <CategoryFormModal
          mode={formState.mode}
          initialCategory={formState.category}
          defaultSortOrder={nextSortOrder}
          onClose={() =>
            setFormState({ open: false, mode: "create", category: null })
          }
          onSubmit={handleSaveCategory}
        />
      )}

      {/* Category Details Inspection Modal */}
      {selectedCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-detail-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0F3B31] px-5 py-4 text-[#F6F1E0]">
              <div>
                <h3
                  id="category-detail-title"
                  className="text-base font-bold text-white"
                >
                  {selectedCategory.name.en}
                </h3>
                <p className="font-khmer text-xs text-[#EFE6C8]">
                  {selectedCategory.name.km}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#EFE6C8]/80 hover:bg-[#1F5A4B] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F8F6] p-3.5 border border-[#DCE6DF]">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[#536860]">
                    Slug
                  </span>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#0F3B31]">
                    {selectedCategory.slug}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[#536860]">
                    Sort Order
                  </span>
                  <p className="mt-0.5 font-semibold text-[#152822]">
                    #{selectedCategory.sortOrder}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[#536860]">
                    Visibility
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0F3B31]">
                    {selectedCategory.isActive ? "Active (Visible)" : "Hidden"}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-xs font-semibold text-[#536860]">
                    English Description
                  </span>
                  <p className="mt-0.5 rounded-xl border border-[#DCE6DF] p-3 text-xs text-[#152822]">
                    {selectedCategory.description.en || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#536860]">
                    Khmer Description (ការពិពណ៌នាភាសាខ្មែរ)
                  </span>
                  <p className="mt-0.5 rounded-xl border border-[#DCE6DF] p-3 font-khmer text-xs text-[#152822]">
                    {selectedCategory.description.km || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#DCE6DF] bg-[#F5F8F6] px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  const categoryToEdit = selectedCategory;
                  setSelectedCategory(null);
                  setFormState({
                    open: true,
                    mode: "edit",
                    category: categoryToEdit,
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24B] bg-[#EFE6C8] px-3.5 py-2 text-xs font-semibold text-[#0F3B31] hover:bg-[#e5d9b0] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Category</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="rounded-xl bg-[#0F3B31] px-4 py-2 text-xs font-semibold text-[#EFE6C8] hover:bg-[#1F5A4B] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white shadow-xl">
            <div className="p-6 space-y-3">
              <h3
                id="delete-category-title"
                className="text-base font-bold text-[#152822]"
              >
                Delete &ldquo;{deleteTarget.name.en}&rdquo;?
              </h3>
              <p className="text-xs text-[#536860]">
                Consider hiding unused categories instead of deleting them if templates already reference them.
              </p>
              <p className="font-khmer text-xs text-[#536860]">
                អ្នកអាចលាក់ប្រភេទដែលមិនប្រើ ដោយមិនចាំបាច់លុបប្រវត្តិ។
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE6DF] bg-[#F5F8F6] px-6 py-3.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#DCE6DF] bg-white px-4 py-2 text-xs font-semibold text-[#536860] hover:text-[#152822] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
