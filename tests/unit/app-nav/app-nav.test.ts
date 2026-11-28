import { describe, expect, it } from "vitest";
import { activeNavItem } from "@/lib/app-nav";

describe("activeNavItem", () => {
  it("marks Home only on the Home page itself", () => {
    expect(activeNavItem("/home")).toBe("home");
  });

  it("marks Lessons on the Lesson picker and its sub-pages", () => {
    expect(activeNavItem("/lessons")).toBe("lessons");
    expect(activeNavItem("/lessons/random")).toBe("lessons");
  });

  it("marks Progress on the Progress page", () => {
    expect(activeNavItem("/progress")).toBe("progress");
  });

  it("marks nothing elsewhere", () => {
    expect(activeNavItem("/lessonsX")).toBeNull();
    expect(activeNavItem("/auth/login")).toBeNull();
  });
});
