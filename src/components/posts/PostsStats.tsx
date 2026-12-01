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
    },
    {
      label: "Active Authors",
      value: isLoading ? "—" : String(uniqueAuthors),
      helper: "User IDs 1–10",
      icon: Users,
    },
    {
      label: "Created This Session",
      value: isLoading ? "—" : String(sessionCreatedCount),
      helper: `Page ${currentPage} of ${Math.max(1, totalPages)}`,
      icon: Sparkles,
    },
  ];

  return (
    <section
      aria-label="Posts summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {stat.helper}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
