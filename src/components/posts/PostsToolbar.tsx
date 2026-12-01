"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Select, type SelectOption } from "@/components/ui/Select";
import { POST_VALIDATION_RULES } from "@/lib/validation/post";

export interface PostsToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedUserId: string;
  onUserIdChange: (value: string) => void;
  totalFilteredCount: number;
  totalCount: number;
}

const USER_FILTER_OPTIONS: SelectOption[] = [
  { label: "All users", value: "all" },
  ...Array.from(
    {
      length:
        POST_VALIDATION_RULES.userIdMax - POST_VALIDATION_RULES.userIdMin + 1,
    },
    (_, idx) => {
      const userId = String(POST_VALIDATION_RULES.userIdMin + idx);
      return { label: `User ${userId}`, value: userId };
    }
  ),
];

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function PostsToolbar({
  searchQuery,
  onSearchChange,
  selectedUserId,
  onUserIdChange,
  totalFilteredCount,
  totalCount,
}: PostsToolbarProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const hasFilters = searchQuery.trim().length > 0 || selectedUserId !== "all";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-end sm:justify-between dark:border-slate-800/90 dark:bg-slate-900">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <label
            htmlFor="posts-search-input"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Search by title
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="posts-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Filter posts by title..."
              className="block h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-12 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-400 md:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        <div className="w-full sm:w-44">
          <Select
            label="Filter by user"
            value={selectedUserId}
            onChange={(event) => onUserIdChange(event.target.value)}
            options={USER_FILTER_OPTIONS}
          />
        </div>
      </div>

      {hasFilters && (
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {totalFilteredCount} of {totalCount} shown
          </span>
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              onUserIdChange("all");
            }}
            className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
