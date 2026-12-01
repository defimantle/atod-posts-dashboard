import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PostsDashboard } from "@/components/posts/PostsDashboard";
import * as postsApi from "@/lib/api/posts";
import type { Post } from "@/types/post";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api/posts", () => ({
  fetchPosts: vi.fn(),
  createPost: vi.fn(),
  fetchPostById: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));

const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    userId: 1,
    title: "First existing post",
    body: "Body text for the first existing post on the dashboard.",
  },
  {
    id: 2,
    userId: 2,
    title: "Second existing post",
    body: "Body text for the second existing post on the dashboard.",
  },
];

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <PostsDashboard />
    </QueryClientProvider>
  );
}

describe("PostsDashboard", () => {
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

  it("validates fields, creates a post, and prepends it to the top of the table", async () => {
    vi.mocked(postsApi.fetchPosts).mockResolvedValue(INITIAL_POSTS);
    vi.mocked(postsApi.createPost).mockResolvedValue({
      id: 101,
      userId: 4,
      title: "World class engineering post",
      body: "Validating Formik, Yup, and React Query cache updates end to end.",
    });

    const user = userEvent.setup();
    renderDashboard();

    await screen.findAllByText("First existing post");
    expect(screen.getByRole("table")).toHaveTextContent("First existing post");

    await user.click(screen.getByRole("button", { name: /create post/i }));
    const dialog = screen.getByRole("dialog", { name: /create post/i });

    // Submit empty form to trigger Yup validation errors
    await user.click(
      within(dialog).getByRole("button", { name: /publish post/i })
    );
    expect(await within(dialog).findByText("Title is required")).toBeInTheDocument();
    expect(within(dialog).getByText("User ID is required")).toBeInTheDocument();
    expect(within(dialog).getByText("Body is required")).toBeInTheDocument();

    // Fill valid values
    await user.type(
      within(dialog).getByLabelText(/title/i),
      "World class engineering post"
    );
    await user.type(within(dialog).getByLabelText(/user id/i), "4");
    await user.type(
      within(dialog).getByLabelText(/body/i),
      "Validating Formik, Yup, and React Query cache updates end to end."
    );

    await user.click(
      within(dialog).getByRole("button", { name: /publish post/i })
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(
      screen.getByText(/was created and added to the top of the table/i)
    ).toBeInTheDocument();

    const rows = within(screen.getByRole("table")).getAllByRole("row");
    // Row 0 is header, Row 1 should be the newly created post (#101)
    expect(rows[1]).toHaveTextContent("#101");
    expect(rows[1]).toHaveTextContent("World class engineering post");
  });

  it("filters posts by title search and closes modal on Escape", async () => {
    vi.mocked(postsApi.fetchPosts).mockResolvedValue(INITIAL_POSTS);
    const user = userEvent.setup();
    renderDashboard();

    await screen.findAllByText("First existing post");
    const searchInput = screen.getByLabelText(/search by title/i);
    await user.type(searchInput, "Second");

    const table = screen.getByRole("table");
    expect(table).toHaveTextContent("Second existing post");
    expect(table).not.toHaveTextContent("First existing post");

    await user.click(screen.getByRole("button", { name: /create post/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("disables submit while pending, shows API failure cleanly, and avoids duplicate 101 IDs", async () => {
    vi.mocked(postsApi.fetchPosts).mockResolvedValue(INITIAL_POSTS);

    let rejectFirst: ((reason?: unknown) => void) | undefined;
    vi.mocked(postsApi.createPost)
      .mockImplementationOnce(
        () =>
          new Promise((_resolve, reject) => {
            rejectFirst = reject;
          })
      )
      .mockResolvedValueOnce({
        id: 101,
        userId: 3,
        title: "First created post",
        body: "First created post body content with enough length.",
      })
      .mockResolvedValueOnce({
        id: 101,
        userId: 5,
        title: "Second created post",
        body: "Second created post body content with enough length.",
      });

    const user = userEvent.setup();
    renderDashboard();
    await screen.findAllByText("First existing post");

    await user.click(screen.getByRole("button", { name: /create post/i }));
    const dialog = screen.getByRole("dialog", { name: /create post/i });

    await user.type(within(dialog).getByLabelText(/title/i), "First created post");
    await user.type(within(dialog).getByLabelText(/user id/i), "3");
    await user.type(
      within(dialog).getByLabelText(/body/i),
      "First created post body content with enough length."
    );

    const submitButton = within(dialog).getByRole("button", {
      name: /publish post/i,
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    rejectFirst?.(new Error("Service unavailable"));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Service unavailable"
    );
    expect(submitButton).not.toBeDisabled();

    // Retry succeeds -> #101
    await user.click(submitButton);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Create another post where API also returns 101 -> becomes #102
    await user.click(screen.getByRole("button", { name: /create post/i }));
    const secondDialog = screen.getByRole("dialog", { name: /create post/i });
    await user.type(
      within(secondDialog).getByLabelText(/title/i),
      "Second created post"
    );
    await user.type(within(secondDialog).getByLabelText(/user id/i), "5");
    await user.type(
      within(secondDialog).getByLabelText(/body/i),
      "Second created post body content with enough length."
    );
    await user.click(
      within(secondDialog).getByRole("button", { name: /publish post/i })
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows[1]).toHaveTextContent("#102");
    expect(rows[2]).toHaveTextContent("#101");
  });
});
