"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PostFormModal } from "@/components/posts/PostFormModal";
import { PostsStats } from "@/components/posts/PostsStats";
import { PostsTable } from "@/components/posts/PostsTable";
import { PostsToolbar } from "@/components/posts/PostsToolbar";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { useCreatePostMutation, usePostsQuery } from "@/hooks/usePosts";
import { getApiErrorMessage } from "@/lib/api/client";
import type { CreatePostInput } from "@/types/post";

const POSTS_PER_PAGE = 10;

export function PostsDashboard() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const postsQuery = usePostsQuery();
  const createPostMutation = useCreatePostMutation();

  const allPosts = useMemo(
    () => postsQuery.data ?? [],
    [postsQuery.data]
  );

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return allPosts.filter((post) => {
      const matchesTitle =
        normalizedQuery.length === 0 ||
        post.title.toLowerCase().includes(normalizedQuery);
      const matchesUser =
        selectedUserId === "all" || String(post.userId) === selectedUserId;

      return matchesTitle && matchesUser;
    });
  }, [allPosts, deferredSearchQuery, selectedUserId]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / POSTS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => setSuccessMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const handleOpenCreateModal = () => {
    createPostMutation.reset();
    setIsCreateModalOpen(true);
  };

  const handleCloseCreateModal = () => {
    if (createPostMutation.isPending) return;
    createPostMutation.reset();
    setIsCreateModalOpen(false);
  };

  const handleCreatePost = async (input: CreatePostInput) => {
    const created = await createPostMutation.mutateAsync(input);
    setSearchQuery("");
    setSelectedUserId("all");
    setCurrentPage(1);
    setIsCreateModalOpen(false);
    setSuccessMessage(
      `Post "${created.title}" was created and added to the top of the table.`
    );
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleUserFilterChange = (value: string) => {
    setSelectedUserId(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedUserId("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedUserId !== "all";

  return (
    <DashboardShell
      title="Posts"
      subtitle="Browse, search, and publish posts synced with React Query"
      onCreatePostClick={handleOpenCreateModal}
    >
      <div className="space-y-6">
        {successMessage && (
          <StatusBanner
            variant="success"
            title="Post published"
            message={successMessage}
            onDismiss={() => setSuccessMessage(null)}
          />
        )}

        <PostsStats
          posts={allPosts}
          filteredCount={filteredPosts.length}
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          isLoading={postsQuery.isLoading}
        />

        <PostsToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          selectedUserId={selectedUserId}
          onUserIdChange={handleUserFilterChange}
          totalFilteredCount={filteredPosts.length}
          totalCount={allPosts.length}
        />

        <PostsTable
          posts={filteredPosts}
          totalUnfilteredCount={allPosts.length}
          isLoading={postsQuery.isLoading}
          isError={postsQuery.isError}
          errorMessage={
            postsQuery.error
              ? getApiErrorMessage(postsQuery.error)
              : undefined
          }
          currentPage={safeCurrentPage}
          pageSize={POSTS_PER_PAGE}
          onPageChange={setCurrentPage}
          onRetry={() => void postsQuery.refetch()}
          onCreatePostClick={handleOpenCreateModal}
          onClearFilters={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      <PostFormModal
        isOpen={isCreateModalOpen}
        mode="create"
        isSubmitting={createPostMutation.isPending}
        submitError={
          createPostMutation.isError
            ? getApiErrorMessage(createPostMutation.error)
            : null
        }
        onClose={handleCloseCreateModal}
        onSubmit={handleCreatePost}
      />
    </DashboardShell>
  );
}
