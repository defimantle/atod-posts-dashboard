"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPost,
  deletePost,
  fetchPostById,
  fetchPosts,
  updatePost,
} from "@/lib/api/posts";
import type { CreatePostInput, Post, UpdatePostInput } from "@/types/post";

export const postsKeys = {
  all: ["posts"] as const,
  detail: (id: number) => ["posts", "detail", id] as const,
};

/**
 * JSONPlaceholder always returns `id: 101` on POST /posts and never persists writes.
 * To avoid duplicate React keys and colliding detail routes when creating multiple posts,
 * assign the next highest integer ID if the returned ID already exists in cache.
 */
export function resolveUniquePostId(
  existingPosts: Post[] | undefined,
  returnedId: number
): number {
  if (!existingPosts || existingPosts.length === 0) {
    return returnedId;
  }
  const hasCollision = existingPosts.some((post) => post.id === returnedId);
  if (!hasCollision) {
    return returnedId;
  }
  const maxExistingId = existingPosts.reduce(
    (max, post) => (post.id > max ? post.id : max),
    returnedId
  );
  return maxExistingId + 1;
}

export function usePostsQuery() {
  return useQuery<Post[], Error>({
    queryKey: postsKeys.all,
    queryFn: fetchPosts,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function usePostQuery(id: number) {
  const queryClient = useQueryClient();

  return useQuery<Post, Error>({
    queryKey: postsKeys.detail(id),
    queryFn: async () => {
      // Locally created posts (id >= 101) do not exist on JSONPlaceholder; serve from list cache if present.
      const cachedList = queryClient.getQueryData<Post[]>(postsKeys.all);
      const cachedPost = cachedList?.find((post) => post.id === id);
      if (cachedPost && id > 100) {
        return cachedPost;
      }
      try {
        return await fetchPostById(id);
      } catch (error) {
        if (cachedPost) {
          return cachedPost;
        }
        throw error;
      }
    },
    enabled: Number.isSafeInteger(id) && id > 0,
    initialData: () => {
      const cachedList = queryClient.getQueryData<Post[]>(postsKeys.all);
      return cachedList?.find((post) => post.id === id);
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient();

  return useMutation<Post, Error, CreatePostInput>({
    mutationFn: createPost,
    onSuccess: (createdPost, variables) => {
      let persistedPost: Post = {
        id: createdPost.id,
        title: createdPost.title || variables.title,
        body: createdPost.body || variables.body,
        userId: createdPost.userId || variables.userId,
      };

      queryClient.setQueryData<Post[]>(postsKeys.all, (previous) => {
        const nextId = resolveUniquePostId(previous, persistedPost.id);
        persistedPost = { ...persistedPost, id: nextId };
        return previous ? [persistedPost, ...previous] : [persistedPost];
      });

      queryClient.setQueryData<Post>(
        postsKeys.detail(persistedPost.id),
        persistedPost
      );
    },
  });
}

export function useUpdatePostMutation() {
  const queryClient = useQueryClient();

  return useMutation<Post, Error, UpdatePostInput>({
    mutationFn: async (input) => {
      // Locally created posts (>100) don't exist on JSONPlaceholder, so return updated payload cleanly if >100.
      if (input.id > 100) {
        return { ...input };
      }
      return updatePost(input);
    },
    onSuccess: (updatedPost, variables) => {
      const merged: Post = {
        id: variables.id,
        title: updatedPost.title || variables.title,
        body: updatedPost.body || variables.body,
        userId: updatedPost.userId || variables.userId,
      };

      queryClient.setQueryData<Post[]>(postsKeys.all, (previous) =>
        previous?.map((post) => (post.id === merged.id ? merged : post))
      );
      queryClient.setQueryData<Post>(postsKeys.detail(merged.id), merged);
    },
  });
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      if (id > 100) {
        return;
      }
      await deletePost(id);
    },
    onSuccess: (_data, deletedId) => {
      queryClient.setQueryData<Post[]>(postsKeys.all, (previous) =>
        previous?.filter((post) => post.id !== deletedId)
      );
      queryClient.removeQueries({ queryKey: postsKeys.detail(deletedId) });
    },
  });
}
