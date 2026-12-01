"use client";

import { useFormik } from "formik";
import { AlertCircle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import {
  createPostSchema,
  POST_VALIDATION_RULES,
  toCreatePostInput,
  type CreatePostFormValues,
} from "@/lib/validation/post";
import type { CreatePostInput } from "@/types/post";

export interface PostFormModalProps {
  isOpen: boolean;
  mode?: "create" | "edit";
  initialPost?: CreatePostInput;
  isSubmitting: boolean;
  submitError?: string | null;
  onClose: () => void;
  onSubmit: (values: CreatePostInput) => Promise<void>;
}

const EMPTY_VALUES: CreatePostFormValues = {
  title: "",
  body: "",
  userId: "",
};

export function PostFormModal({
  isOpen,
  mode = "create",
  initialPost,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}: PostFormModalProps) {
  const isEdit = mode === "edit";

  const formik = useFormik<CreatePostFormValues>({
    enableReinitialize: true,
    initialValues: initialPost
      ? {
          title: initialPost.title,
          body: initialPost.body,
          userId: String(initialPost.userId),
        }
      : EMPTY_VALUES,
    validationSchema: createPostSchema,
    onSubmit: async (values, helpers) => {
      try {
        await onSubmit(toCreatePostInput(values));
        helpers.resetForm();
      } catch {
        // Error banner is handled by parent via submitError; keep field values intact for retry.
      }
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  const titleError =
    formik.touched.title && formik.errors.title
      ? formik.errors.title
      : undefined;
  const bodyError =
    formik.touched.body && formik.errors.body
      ? formik.errors.body
      : undefined;
  const userIdError =
    formik.touched.userId && formik.errors.userId
      ? formik.errors.userId
      : undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      preventClose={isSubmitting}
      title={isEdit ? "Edit post" : "Create post"}
      description={
        isEdit
          ? "Update the post details below and save your changes to the dashboard cache."
          : "Publish a new post to JSONPlaceholder and prepend it to your dashboard table."
      }
    >
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Title"
          name="title"
          type="text"
          required
          placeholder="e.g. Designing resilient front-end architectures"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={titleError}
          rightLabel={`${formik.values.title.trim().length}/${POST_VALIDATION_RULES.titleMax}`}
          hint={`${POST_VALIDATION_RULES.titleMin} to ${POST_VALIDATION_RULES.titleMax} characters`}
        />

        <Input
          label="User ID"
          name="userId"
          type="number"
          inputMode="numeric"
          min={POST_VALIDATION_RULES.userIdMin}
          max={POST_VALIDATION_RULES.userIdMax}
          step={1}
          required
          placeholder="Enter a whole number from 1 to 10"
          value={formik.values.userId}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={userIdError}
          hint={`Whole number between ${POST_VALIDATION_RULES.userIdMin} and ${POST_VALIDATION_RULES.userIdMax}`}
        />

        <Textarea
          label="Body"
          name="body"
          required
          rows={5}
          placeholder="Write the post content (minimum 10 characters)..."
          value={formik.values.body}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={bodyError}
          rightLabel={`${formik.values.body.trim().length} chars`}
          hint={`At least ${POST_VALIDATION_RULES.bodyMin} characters`}
        />

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            loadingText={isEdit ? "Saving changes..." : "Publishing post..."}
          >
            {isEdit ? "Save changes" : "Publish post"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
