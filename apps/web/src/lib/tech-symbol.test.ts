import { describe, expect, it } from "vitest";
import { techSymbol } from "./tech-symbol";

describe("techSymbol", () => {
  it("usa duas maiúsculas quando há", () => {
    expect(techSymbol("TypeScript")).toBe("TS");
    expect(techSymbol("PostgreSQL")).toBe("PS");
  });
  it("usa inicial e letra seguinte quando não há", () => {
    expect(techSymbol("React")).toBe("Re");
    expect(techSymbol("Node.js")).toBe("No");
  });
  it("não quebra com nome curto", () => {
    expect(techSymbol("C")).toBe("C");
  });
});
