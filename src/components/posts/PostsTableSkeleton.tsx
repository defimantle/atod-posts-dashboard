"use client";

export function PostsTableSkeleton() {
  const rows = Array.from({ length: 6 }, (_, index) => index);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading posts"
      className="divide-y divide-slate-200 dark:divide-slate-800"
    >
      <span className="sr-only">Loading posts...</span>

      {/* Mobile card skeletons */}
      <div className="space-y-3 p-4 md:hidden">
        {rows.map((row) => (
          <div
            key={row}
            className="animate-pulse space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-14 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-1.5">
              <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table skeletons */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
            <tr>
              <th className="px-6 py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                ID
              </th>
              <th className="px-6 py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                User ID
              </th>
              <th className="px-6 py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                Title
              </th>
              <th className="px-6 py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                Body
              </th>
              <th className="px-6 py-3.5 text-right font-semibold text-slate-600 dark:text-slate-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row) => (
              <tr key={row} className="animate-pulse">
                <td className="px-6 py-4">
                  <div className="h-4 w-8 rounded bg-slate-200 dark:bg-slate-800" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-4 w-72 rounded bg-slate-200 dark:bg-slate-800" />
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="ml-auto h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
