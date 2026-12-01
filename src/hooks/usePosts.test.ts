import { describe, expect, it } from "vitest";
import { resolveUniquePostId } from "@/hooks/usePosts";
import type { Post } from "@/types/post";

describe("resolveUniquePostId", () => {
  it("returns returnedId when no collision exists", () => {
    const existing: Post[] = [
      { id: 1, userId: 1, title: "One", body: "Body one text" },
    ];
    expect(resolveUniquePostId(existing, 101)).toBe(101);
  });

  it("increments past max existing ID when JSONPlaceholder echoes 101 repeatedly", () => {
    const existing: Post[] = [
      { id: 101, userId: 2, title: "First created", body: "Body one text" },
      { id: 1, userId: 1, title: "Original", body: "Body two text" },
    ];
    expect(resolveUniquePostId(existing, 101)).toBe(102);
  });
});
