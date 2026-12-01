import { describe, expect, it } from "vitest";
import { resolveSafeApiBaseUrl } from "@/lib/api/client";
import { createPostSchema, toCreatePostInput } from "@/lib/validation/post";

describe("createPostSchema", () => {
  it("accepts valid post inputs at boundaries", async () => {
    const valid = {
      title: "abc",
      body: "1234567890",
      userId: "1",
    };

    await expect(createPostSchema.validate(valid)).resolves.toEqual({
      title: "abc",
      body: "1234567890",
      userId: 1,
    });
    expect(toCreatePostInput(valid)).toEqual({
      title: "abc",
      body: "1234567890",
      userId: 1,
    });
  });

  it("rejects title shorter than 3 or longer than 100 trimmed characters", async () => {
    await expect(
      createPostSchema.validateAt("title", { title: "  ab  " })
    ).rejects.toThrow("Title must be at least 3 characters");

    await expect(
      createPostSchema.validateAt("title", { title: "a".repeat(101) })
    ).rejects.toThrow("Title must be at most 100 characters");
  });

  it("rejects body shorter than 10 characters", async () => {
    await expect(
      createPostSchema.validateAt("body", { body: "too short" })
    ).rejects.toThrow("Body must be at least 10 characters");
  });

  it("enforces User ID to be a whole number from 1 to 10", async () => {
    await expect(
      createPostSchema.validateAt("userId", { userId: "0" })
    ).rejects.toThrow("User ID must be a whole number from 1 to 10");

    await expect(
      createPostSchema.validateAt("userId", { userId: "11" })
    ).rejects.toThrow("User ID must be a whole number from 1 to 10");

    await expect(
      createPostSchema.validateAt("userId", { userId: "2.5" })
    ).rejects.toThrow("User ID must be a whole number from 1 to 10");

    await expect(
      createPostSchema.validateAt("userId", { userId: "10" })
    ).resolves.toBe(10);

    await expect(
      createPostSchema.validateAt("userId", { userId: 4 })
    ).resolves.toBe(4);
  });
});

describe("resolveSafeApiBaseUrl", () => {
  it("keeps valid https URLs and rejects insecure protocols", () => {
    expect(resolveSafeApiBaseUrl("https://api.example.com/v1/")).toBe(
      "https://api.example.com/v1"
    );
    expect(resolveSafeApiBaseUrl("http://insecure.example.com")).toBe(
      "https://jsonplaceholder.typicode.com"
    );
    expect(resolveSafeApiBaseUrl("javascript:alert(1)")).toBe(
      "https://jsonplaceholder.typicode.com"
    );
  });
});
