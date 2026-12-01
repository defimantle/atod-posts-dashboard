"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function getVisiblePages(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis");
  }

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < totalPages - 1) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) {
    return null;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:px-6 dark:border-slate-800">
      <p className="text-xs text-slate-600 tabular-nums dark:text-slate-400">
        Showing <span className="font-semibold text-slate-900 dark:text-slate-100">{startItem}</span>
        –
        <span className="font-semibold text-slate-900 dark:text-slate-100">{endItem}</span> of{" "}
        <span className="font-semibold text-slate-900 dark:text-slate-100">{totalItems}</span>{" "}
        {totalItems === 1 ? "post" : "posts"}
      </p>

      <nav
        aria-label="Posts pagination"
        className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-1"
      >
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className={cn(
            "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors cursor-pointer",
            "hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          )}
        >
          <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Prev</span>
        </button>

        {/* Compact mobile page indicator */}
        <span className="text-xs font-medium text-slate-600 tabular-nums sm:hidden dark:text-slate-300">
          Page {currentPage} of {totalPages}
        </span>

        {/* Desktop & tablet numbered pages */}
        <div className="hidden items-center gap-1 sm:flex">
          {visiblePages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              >
                ...
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-label={`Page ${entry}`}
                aria-current={entry === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  entry === currentPage
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className={cn(
            "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors cursor-pointer",
            "hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          )}
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
