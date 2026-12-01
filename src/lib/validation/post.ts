import * as Yup from "yup";
import type { CreatePostInput } from "@/types/post";

export const POST_VALIDATION_RULES = {
  titleMin: 3,
  titleMax: 100,
  bodyMin: 10,
  userIdMin: 1,
  userIdMax: 10,
} as const;

export interface CreatePostFormValues {
  title: string;
  body: string;
  userId: string;
}

export const createPostSchema: Yup.ObjectSchema<CreatePostFormValues> =
  Yup.object({
    title: Yup.string()
      .trim()
      .required("Title is required")
      .min(
        POST_VALIDATION_RULES.titleMin,
        `Title must be at least ${POST_VALIDATION_RULES.titleMin} characters`
      )
      .max(
        POST_VALIDATION_RULES.titleMax,
        `Title must be at most ${POST_VALIDATION_RULES.titleMax} characters`
      ),
    body: Yup.string()
      .trim()
      .required("Body is required")
      .min(
        POST_VALIDATION_RULES.bodyMin,
        `Body must be at least ${POST_VALIDATION_RULES.bodyMin} characters`
      ),
    userId: Yup.string()
      .trim()
      .required("User ID is required")
      .test(
        "is-valid-user-id",
        `User ID must be a whole number from ${POST_VALIDATION_RULES.userIdMin} to ${POST_VALIDATION_RULES.userIdMax}`,
        (value) => {
          if (!value) return false;
          if (!/^\d+$/.test(value)) return false;
          const numeric = Number(value);
          return (
            Number.isSafeInteger(numeric) &&
            numeric >= POST_VALIDATION_RULES.userIdMin &&
            numeric <= POST_VALIDATION_RULES.userIdMax
          );
        }
      ),
  });

export function toCreatePostInput(values: CreatePostFormValues): CreatePostInput {
  return {
    title: values.title.trim(),
    body: values.body.trim(),
    userId: Number(values.userId.trim()),
  };
}
