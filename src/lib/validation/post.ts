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
  userId: string | number;
}

const USER_ID_RANGE_MESSAGE = `User ID must be a whole number from ${POST_VALIDATION_RULES.userIdMin} to ${POST_VALIDATION_RULES.userIdMax}`;

export const createPostSchema: Yup.ObjectSchema<{
  title: string;
  body: string;
  userId: number;
}> = Yup.object({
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
  userId: Yup.number()
    .transform((value, originalValue) => {
      if (
        originalValue === "" ||
        originalValue === null ||
        originalValue === undefined ||
        (typeof originalValue === "string" && originalValue.trim() === "")
      ) {
        return undefined;
      }
      return Number.isNaN(value) ? NaN : value;
    })
    .typeError(USER_ID_RANGE_MESSAGE)
    .required("User ID is required")
    .integer(USER_ID_RANGE_MESSAGE)
    .min(POST_VALIDATION_RULES.userIdMin, USER_ID_RANGE_MESSAGE)
    .max(POST_VALIDATION_RULES.userIdMax, USER_ID_RANGE_MESSAGE),
});

export function toCreatePostInput(
  values: CreatePostFormValues
): CreatePostInput {
  return {
    title: values.title.trim(),
    body: values.body.trim(),
    userId: Number(values.userId),
  };
}
