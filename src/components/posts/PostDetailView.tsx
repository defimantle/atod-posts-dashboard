"use client";

import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PostFormModal } from "@/components/posts/PostFormModal";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";
import {
  useDeletePostMutation,
  usePostQuery,
  useUpdatePostMutation,
} from "@/hooks/usePosts";
import { getApiErrorMessage } from "@/lib/api/client";
import type { CreatePostInput } from "@/types/post";

export interface PostDetailViewProps {
  rawId: string;
}

function parsePositiveId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export function PostDetailView({ rawId }: PostDetailViewProps) {
  const router = useRouter();
  const postId = parsePositiveId(rawId);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const postQuery = usePostQuery(postId ?? -1);
  const updateMutation = useUpdatePostMutation();
  const deleteMutation = useDeletePostMutation();

  const handleOpenEdit = () => {
    updateMutation.reset();
    setIsEditOpen(true);
  };

  const handleCloseEdit = () => {
    if (updateMutation.isPending) return;
    updateMutation.reset();
    setIsEditOpen(false);
  };

  const handleUpdate = async (values: CreatePostInput) => {
    if (!postId) return;
    await updateMutation.mutateAsync({ id: postId, ...values });
    setIsEditOpen(false);
    setBannerMessage("Post updated in the React Query cache.");
  };

  const handleConfirmDelete = async () => {
    if (!postId) return;
    await deleteMutation.mutateAsync(postId);
    setIsDeleteOpen(false);
    router.push("/");
  };

  return (
    <DashboardShell
      title={postId ? `Post #${postId}` : "Invalid Post"}
      subtitle="View, edit, or delete post details"
      headerAction={
        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:min-h-10 sm:gap-2 sm:px-3.5 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Back</span>
          <span className="hidden sm:inline">Back to posts</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl space-y-6">
        {bannerMessage && (
          <StatusBanner
            variant="success"
            title="Changes saved"
            message={bannerMessage}
            onDismiss={() => setBannerMessage(null)}
          />
        )}

        {postId === null ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs dark:border-red-900/60 dark:bg-slate-900"
          >
            <AlertCircle
              className="mx-auto h-10 w-10 text-red-500"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Invalid post ID
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Post IDs must be positive whole numbers.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Return to posts
            </Link>
          </div>
        ) : postQuery.isLoading ? (
          <div
            role="status"
            aria-label="Loading post details"
            className="animate-pulse space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex gap-2">
              <div className="h-6 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-7 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ) : postQuery.isError || !postQuery.data ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs dark:border-red-900/60 dark:bg-slate-900"
          >
            <AlertCircle
              className="mx-auto h-10 w-10 text-red-500"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Could not load post #{postId}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {postQuery.error
                ? getApiErrorMessage(postQuery.error)
                : "Post not found."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => void postQuery.refetch()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            </div>
          </div>
        ) : (
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-200">
                  Post #{postQuery.data.id}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 tabular-nums dark:bg-blue-950/70 dark:text-blue-300">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>User {postQuery.data.userId}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleOpenEdit}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    deleteMutation.reset();
                    setIsDeleteOpen(true);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </div>

            <h2 className="mt-6 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              {postQuery.data.title}
            </h2>

            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {postQuery.data.body}
            </p>
          </article>
        )}
      </div>

      {postQuery.data && (
        <PostFormModal
          isOpen={isEditOpen}
          mode="edit"
          initialPost={{
            title: postQuery.data.title,
            body: postQuery.data.body,
            userId: postQuery.data.userId,
          }}
          isSubmitting={updateMutation.isPending}
          submitError={
            updateMutation.isError
              ? getApiErrorMessage(updateMutation.error)
              : null
          }
          onClose={handleCloseEdit}
          onSubmit={handleUpdate}
        />
      )}

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setIsDeleteOpen(false);
          }
        }}
        preventClose={deleteMutation.isPending}
        title="Delete post"
        description="Are you sure you want to remove this post from the dashboard?"
        maxWidthClassName="max-w-md"
      >
        <div className="space-y-4">
          {deleteMutation.isError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
            >
              {getApiErrorMessage(deleteMutation.error)}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              onClick={() => setIsDeleteOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              loadingText="Deleting..."
              onClick={() => void handleConfirmDelete()}
            >
              Delete post
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}
