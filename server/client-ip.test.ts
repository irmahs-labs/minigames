import { describe, expect, it } from "vitest";

import { clientIp } from "./client-ip";

const headersOf =
  (headers: Record<string, string>) =>
  (name: string): string | undefined =>
    headers[name];

describe("clientIp", () => {
  it("takes Cloudflare's visitor address over the proxy's", () => {
    expect(
      clientIp(
        headersOf({
          "cf-connecting-ip": "203.0.113.7",
          "x-forwarded-for": "172.70.1.1",
        })
      )
    ).toBe("203.0.113.7");
  });

  it("falls back to the first X-Forwarded-For address", () => {
    expect(
      clientIp(headersOf({ "x-forwarded-for": "198.51.100.2, 10.0.0.1" }))
    ).toBe("198.51.100.2");
  });

  it("gives everyone one key when nothing names them", () => {
    expect(clientIp(headersOf({}))).toBe("unknown");
  });

  it("never keeps more than an address's length", () => {
    expect(
      clientIp(headersOf({ "cf-connecting-ip": "x".repeat(500) }))
    ).toHaveLength(45);
  });
});
