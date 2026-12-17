import katex from "katex";
import { describe, expect, it } from "vitest";
import { questionTemplates } from "@/content";
import { splitMath } from "../richtext";
import { Rng } from "./rng";
import { inequalitySteps, linearSteps } from "./steps";

describe("worked solutions", () => {
  const withSolutions = questionTemplates.filter((t) => t.generate(new Rng(1)).solution);

  it("exist for many templates", () => {
    expect(withSolutions.length).toBeGreaterThanOrEqual(40);
  });

  for (const t of withSolutions) {
    it(`${t.id} solution renders`, () => {
      for (let seed = 1; seed <= 100; seed++) {
        const q = t.generate(new Rng(seed * 6007));
        expect(q.solution!.length).toBeGreaterThan(0);
        for (const step of q.solution!) {
          expect(step, `${t.id} seed ${seed}`).not.toMatch(/NaN|undefined|Infinity|\+ -|- -|\[object/);
          for (const part of splitMath(step)) {
            if (part.kind === "text") expect(part.value).not.toMatch(/\\\(|\\\)/);
            else expect(() => katex.renderToString(part.value, { throwOnError: true }), `${t.id}: ${part.value}`).not.toThrow();
          }
        }
      }
    });
  }
});

describe("linearSteps", () => {
  it("solves with variables on both sides", () => {
    const s = linearSteps(7, -4, 3, 20);
    expect(s[0]).toContain("4x - 4 = 20");
    expect(s[1]).toContain("4x = 24");
    expect(s[2]).toContain("x = 6");
  });
  it("gives fractions in lowest terms and handles decimals", () => {
    expect(linearSteps(4, 1, 0, 7).join(" ")).toContain("x = \\frac{3}{2}");
    expect(linearSteps(0.5, 3, 0.2, 6).join(" ")).toContain("x = 10");
  });
});

describe("inequalitySteps", () => {
  it("reverses the sign when dividing by a negative", () => {
    const s = inequalitySteps(-3, 5, 17, ">", "<").join(" ");
    expect(s).toContain("reverses");
    expect(s).toContain("x < -4");
  });
  it("keeps the sign for a positive coefficient", () => {
    expect(inequalitySteps(4, -7, 13, "\\le", "\\ge").join(" ")).toContain("x \\le 5");
  });
});
