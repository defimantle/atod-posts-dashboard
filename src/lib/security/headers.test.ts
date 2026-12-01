import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";

describe("Security headers configuration", () => {
  it("disables X-Powered-By and emits strict security headers", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(typeof nextConfig.headers).toBe("function");

    const rules = (await nextConfig.headers?.()) ?? [];
    expect(rules).toHaveLength(1);
    expect(rules[0]?.source).toBe("/:path*");

    const headerMap = new Map(
      rules[0]?.headers.map((entry) => [entry.key, entry.value])
    );

    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headerMap.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
    expect(headerMap.get("Cross-Origin-Resource-Policy")).toBe("same-origin");
    expect(headerMap.get("Content-Security-Policy")).toContain(
      "connect-src 'self' https://jsonplaceholder.typicode.com"
    );
    expect(headerMap.get("Content-Security-Policy")).toContain(
      "frame-ancestors 'none'"
    );
  });
});
