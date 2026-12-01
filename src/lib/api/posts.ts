import { apiClient } from "@/lib/api/client";
import type { CreatePostInput, Post, UpdatePostInput } from "@/types/post";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isPost(value: unknown): value is Post {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "number" &&
    Number.isFinite(value.id) &&
    typeof value.userId === "number" &&
    Number.isFinite(value.userId) &&
    typeof value.title === "string" &&
    typeof value.body === "string"
  );
}

function assertPost(value: unknown): Post {
  if (!isPost(value)) {
    throw new Error("Received an unexpected post payload from the API.");
  }
  return value;
}

function assertPostArray(value: unknown): Post[] {
  if (!Array.isArray(value) || !value.every(isPost)) {
    throw new Error("Received an unexpected posts list payload from the API.");
  }
  return value;
}

function assertPositiveIntegerId(id: number): number {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("Post ID must be a positive whole number.");
  }
  return id;
}

export async function fetchPosts(): Promise<Post[]> {
  const response = await apiClient.get<unknown>("/posts");
  return assertPostArray(response.data);
}

export async function fetchPostById(id: number): Promise<Post> {
  const safeId = assertPositiveIntegerId(id);
  const response = await apiClient.get<unknown>(`/posts/${safeId}`);
  return assertPost(response.data);
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const payload: CreatePostInput = {
    title: input.title.trim(),
    body: input.body.trim(),
    userId: input.userId,
  };
  const response = await apiClient.post<unknown>("/posts", payload);
  return assertPost(response.data);
}

export async function updatePost(input: UpdatePostInput): Promise<Post> {
  const safeId = assertPositiveIntegerId(input.id);
  const payload = {
    title: input.title.trim(),
    body: input.body.trim(),
    userId: input.userId,
  };
  const response = await apiClient.patch<unknown>(`/posts/${safeId}`, payload);
  return assertPost(response.data);
}

export async function deletePost(id: number): Promise<void> {
  const safeId = assertPositiveIntegerId(id);
  await apiClient.delete(`/posts/${safeId}`);
}
