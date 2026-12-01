"use client";

import {
  AlertCircle,
  ArrowUpRight,
  FilePlus2,
  Inbox,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { Pagination } from "@/components/posts/Pagination";
import { PostsTableSkeleton } from "@/components/posts/PostsTableSkeleton";
import { Button } from "@/components/ui/Button";
import { truncateText } from "@/lib/utils/cn";
import type { Post } from "@/types/post";

export interface PostsTableProps {
  posts: Post[];
  totalUnfilteredCount: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onCreatePostClick: () => void;
  onClearFilters?: () => void;
  hasActiveFilters: boolean;
}

const USER_BADGE_STYLES = [
  "bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-400/20",
  "bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-400/20",
  "bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-950/70 dark:text-violet-300 dark:ring-violet-400/20",
  "bg-teal-50 text-teal-700 ring-teal-600/15 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-400/20",
  "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-400/20",
] as const;

function getUserBadgeClass(userId: number): string {
  const index = Math.abs(userId - 1) % USER_BADGE_STYLES.length;
  return USER_BADGE_STYLES[index];
}

export function PostsTable({
  posts,
  totalUnfilteredCount,
  isLoading,
  isError,
  errorMessage,
  currentPage,
  pageSize,
  onPageChange,
  onRetry,
  onCreatePostClick,
  onClearFilters,
  hasActiveFilters,
}: PostsTableProps) {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800/90 dark:bg-slate-900">
        <PostsTableSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-14 text-center shadow-xs dark:border-red-900/60 dark:bg-slate-900"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          Failed to load posts
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {errorMessage ??
            "We could not retrieve posts right now. Please try again."}
        </p>
        <Button onClick={onRetry} variant="secondary" className="mt-5">
          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Retry</span>
        </Button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-xs dark:border-slate-800/90 dark:bg-slate-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {hasActiveFilters && totalUnfilteredCount > 0
            ? "No matching posts found"
            : "No posts available"}
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {hasActiveFilters && totalUnfilteredCount > 0
            ? "Try adjusting your title search or user filter to see more posts."
            : "Create your first post to populate the dashboard table."}
        </p>
        {hasActiveFilters && totalUnfilteredCount > 0 && onClearFilters ? (
          <Button onClick={onClearFilters} variant="secondary" className="mt-5">
            Clear filters
          </Button>
        ) : (
          <Button onClick={onCreatePostClick} className="mt-5">
            <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Create post</span>
          </Button>
        )}
      </div>
    );
  }

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedPosts = posts.slice(startIndex, startIndex + pageSize);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800/90 dark:bg-slate-900">
      {/* Mobile Card View (< md) */}
      <ul
        aria-label="Posts list"
        className="space-y-3 bg-slate-50/50 p-3.5 md:hidden dark:bg-slate-950/30"
      >
        {paginatedPosts.map((post) => {
          const isSessionCreated = post.id > 100;
          return (
            <li
              key={post.id}
              className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-200">
                    #{post.id}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 tabular-nums ${getUserBadgeClass(post.userId)}`}
                  >
                    User {post.userId}
                  </span>
                  {isSessionCreated && (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-400/25">
                      New
                    </span>
                  )}
                </div>

                <Link
                  href={`/posts/${post.id}`}
                  aria-label={`View post ${post.id}: ${post.title}`}
                  className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
                >
                  <span>Open</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <Link
                href={`/posts/${post.id}`}
                className="mt-2.5 block break-words text-sm font-semibold leading-snug text-slate-900 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-100 dark:hover:text-blue-400"
              >
                {post.title}
              </Link>
              <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {truncateText(post.body, 110)}
              </p>
            </li>
          );
        })}
      </ul>

      {/* Tablet & Desktop Semantic Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Posts retrieved from JSONPlaceholder API
          </caption>
          <thead className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/70">
            <tr>
              <th
                scope="col"
                className="w-20 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:px-6 dark:text-slate-400"
              >
                ID
              </th>
              <th
                scope="col"
                className="w-28 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:px-6 dark:text-slate-400"
              >
                User ID
              </th>
              <th
                scope="col"
                className="min-w-[160px] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:min-w-[200px] lg:px-6 dark:text-slate-400"
              >
                Title
              </th>
              <th
                scope="col"
                className="min-w-[200px] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:min-w-[260px] lg:px-6 dark:text-slate-400"
              >
                Body
              </th>
              <th
                scope="col"
                className="w-24 px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 lg:px-6 dark:text-slate-400"
              >
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {paginatedPosts.map((post) => {
              const isSessionCreated = post.id > 100;
              return (
                <tr
                  key={post.id}
                  className="group transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-semibold text-slate-700 tabular-nums lg:px-6 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <span>#{post.id}</span>
                      {isSessionCreated && (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-400/25">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 lg:px-6">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 tabular-nums ${getUserBadgeClass(post.userId)}`}
                    >
                      User {post.userId}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-medium text-slate-900 lg:px-6 dark:text-slate-100">
                    <Link
                      href={`/posts/${post.id}`}
                      className="line-clamp-2 rounded hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-blue-400"
                    >
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-slate-600 lg:px-6 dark:text-slate-400">
                    {truncateText(post.body, 96)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right lg:px-6">
                    <Link
                      href={`/posts/${post.id}`}
                      aria-label={`View post ${post.id}: ${post.title}`}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-blue-600 hover:shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                    >
                      <span>Open</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={posts.length}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  );
}
