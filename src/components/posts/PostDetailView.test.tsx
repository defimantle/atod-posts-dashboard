import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PostDetailView } from "@/components/posts/PostDetailView";
import * as postsApi from "@/lib/api/posts";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/posts/1",
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("@/lib/api/posts", () => ({
  fetchPosts: vi.fn(),
  createPost: vi.fn(),
  fetchPostById: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));

function renderDetail(rawId: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <PostDetailView rawId={rawId} />
    </QueryClientProvider>
  );
}

describe("PostDetailView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it("rejects malformed or non-positive post IDs without calling the API", () => {
    renderDetail("not-a-number");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid post ID");
    expect(postsApi.fetchPostById).not.toHaveBeenCalled();
  });

  it("loads a post, supports editing, and deletes with confirmation", async () => {
    vi.mocked(postsApi.fetchPostById).mockResolvedValue({
      id: 1,
      userId: 2,
      title: "Original Post Title",
      body: "Original post body content that passes length rules.",
    });
    vi.mocked(postsApi.updatePost).mockResolvedValue({
      id: 1,
      userId: 2,
      title: "Updated Post Title",
      body: "Updated post body content that passes length rules.",
    });
    vi.mocked(postsApi.deletePost).mockResolvedValue();

    const user = userEvent.setup();
    renderDetail("1");

    expect(await screen.findByText("Original Post Title")).toBeInTheDocument();

    // Edit flow
    await user.click(screen.getByRole("button", { name: /edit/i }));
    const editDialog = screen.getByRole("dialog", { name: /edit post/i });
    const titleInput = within(editDialog).getByLabelText(/title/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Updated Post Title");
    await user.click(
      within(editDialog).getByRole("button", { name: /save changes/i })
    );

    expect(await screen.findByText("Updated Post Title")).toBeInTheDocument();

    // Delete flow
    await user.click(screen.getByRole("button", { name: /^delete$/i }));
    const deleteDialog = screen.getByRole("dialog", { name: /delete post/i });
    await user.click(
      within(deleteDialog).getByRole("button", { name: /delete post/i })
    );

    await waitFor(() => {
      expect(postsApi.deletePost).toHaveBeenCalledWith(1);
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });
});
