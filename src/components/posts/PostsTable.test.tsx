import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PostsTable } from "@/components/posts/PostsTable";
import type { Post } from "@/types/post";

function makePosts(count: number): Post[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx + 1,
    userId: (idx % 10) + 1,
    title: `Post Title ${idx + 1}`,
    body: `This is the body content for post number ${idx + 1}.`,
  }));
}

describe("PostsTable", () => {
  it("renders loading skeleton state", () => {
    render(
      <PostsTable
        posts={[]}
        totalUnfilteredCount={0}
        isLoading
        isError={false}
        currentPage={1}
        pageSize={10}
        onPageChange={vi.fn()}
        onRetry={vi.fn()}
        onCreatePostClick={vi.fn()}
        hasActiveFilters={false}
      />
    );

    expect(
      screen.getByRole("status", { name: "Loading posts" })
    ).toBeInTheDocument();
  });

  it("renders error state with working retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <PostsTable
        posts={[]}
        totalUnfilteredCount={0}
        isLoading={false}
        isError
        errorMessage="Network error"
        currentPage={1}
        pageSize={10}
        onPageChange={vi.fn()}
        onRetry={onRetry}
        onCreatePostClick={vi.fn()}
        hasActiveFilters={false}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Network error");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders empty state when no posts exist", () => {
    render(
      <PostsTable
        posts={[]}
        totalUnfilteredCount={0}
        isLoading={false}
        isError={false}
        currentPage={1}
        pageSize={10}
        onPageChange={vi.fn()}
        onRetry={vi.fn()}
        onCreatePostClick={vi.fn()}
        hasActiveFilters={false}
      />
    );

    expect(screen.getByText("No posts available")).toBeInTheDocument();
  });

  it("displays 10 posts per page and handles page navigation", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const posts = makePosts(15);

    render(
      <PostsTable
        posts={posts}
        totalUnfilteredCount={15}
        isLoading={false}
        isError={false}
        currentPage={1}
        pageSize={10}
        onPageChange={onPageChange}
        onRetry={vi.fn()}
        onCreatePostClick={vi.fn()}
        hasActiveFilters={false}
      />
    );

    const table = screen.getByRole("table");
    expect(table).toHaveTextContent("Post Title 1");
    expect(table).toHaveTextContent("Post Title 10");
    expect(table).not.toHaveTextContent("Post Title 11");

    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
