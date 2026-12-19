import { describe, expect, it } from "vitest";
import { buildMailto, validateContact } from "@/lib/contact";
const valid = {
  name: "Priya Shah",
  email: "priya@example.com",
  topic: "Website",
  message: "We need a new marketing site built before the spring launch.",
};
describe("contact form validation", () => {
  it("accepts a complete message", () => {
    expect(validateContact(valid).ok).toBe(true);
  });
  it("rejects a malformed email", () => {
    const result = validateContact({ ...valid, email: "priya@" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.email).toBeDefined();
  });
  it("requires a name and a message of at least 20 characters", () => {
    const result = validateContact({ ...valid, name: " ", message: "Too short" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeDefined();
      expect(result.errors.message).toBeDefined();
      expect(result.errors.email).toBeUndefined();
    }
  });
  it("builds an email draft addressed to the owner", () => {
    const result = validateContact(valid);
    if (!result.ok) throw new Error("expected valid input");
    const url = buildMailto("owner@example.com", result.values);
    expect(url.startsWith("mailto:owner@example.com?subject=")).toBe(true);
    expect(decodeURIComponent(url)).toContain(valid.message);
  });
});
