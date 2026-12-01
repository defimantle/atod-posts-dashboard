"use client";

import { FileText, Sparkles, Users } from "lucide-react";
import type { Post } from "@/types/post";

export interface PostsStatsProps {
  posts: Post[];
  filteredCount: number;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
}

export function PostsStats({
  posts,
  filteredCount,
  currentPage,
  totalPages,
  isLoading,
}: PostsStatsProps) {
  const uniqueAuthors = new Set(posts.map((post) => post.userId)).size;
  const sessionCreatedCount = posts.filter((post) => post.id > 100).length;

  const stats = [
    {
      label: "Total Posts",
      value: isLoading ? "—" : String(posts.length),
      helper:
        filteredCount !== posts.length
          ? `${filteredCount} matching filter`
          : "10 per page",
      icon: FileText,
      tone: "bg-blue-50 text-blue-600 ring-1 ring-blue-600/15 dark:bg-blue-950/70 dark:text-blue-400 dark:ring-blue-400/20",
    },
    {
      label: "Active Authors",
      value: isLoading ? "—" : String(uniqueAuthors),
      helper: "User IDs 1–10",
      icon: Users,
      tone: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-600/15 dark:bg-indigo-950/70 dark:text-indigo-400 dark:ring-indigo-400/20",
    },
    {
      label: "Created This Session",
      value: isLoading ? "—" : String(sessionCreatedCount),
      helper: `Page ${currentPage} of ${Math.max(1, totalPages)}`,
      icon: Sparkles,
      tone: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15 dark:bg-emerald-950/70 dark:text-emerald-400 dark:ring-emerald-400/20",
    },
  ];

  return (
    <section
      aria-label="Posts summary"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs transition-shadow hover:shadow-sm sm:px-5 sm:py-4 dark:border-slate-800/90 dark:bg-slate-900 ${
              index === 2 ? "col-span-2 sm:col-span-1" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl dark:text-slate-100">
                {stat.value}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {stat.helper}
              </p>
            </div>
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${stat.tone}`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
