import { describe, expect, it } from "vitest";
import { fit } from "@/lib/fit";

describe("fit", () => {
  it("keeps long names on one line at the narrowest stretch", () => {
    const { size, stretch } = fit("Himachal Pradesh", 24);
    expect(stretch).toBe(50);
    expect(size).toBeGreaterThan(15);
    expect(size).toBeLessThan(24);
  });
  it("widens shorter names until they fill the line at the tallest size allowed", () => {
    const { size, stretch } = fit("Tanzania", 20);
    expect(size).toBe(20);
    expect(stretch).toBeGreaterThan(50);
    expect(stretch).toBeLessThan(150);
  });
  it("lets very short names grow past the cap instead of leaving a gap", () => {
    expect(fit("Go", 10)).toMatchObject({ stretch: 150 });
    expect(fit("Go", 10).size).toBeGreaterThan(10);
  });
});
