import { describe, expect, it } from "vitest";
import { personalize } from "./personalize";

const items = [
  { templateId: "a1.l2.3", seed: 10 },
  { templateId: "a1.l2.3", seed: 10 },
  { templateId: "a1.l6.1", seed: 99 },
];

describe("personalize", () => {
  it("leaves variant 0 unchanged", () => {
    expect(personalize(items, 0)).toBe(items);
  });
  it("keeps templates and order but changes seeds", () => {
    const v = personalize(items, 12345);
    expect(v.map((i) => i.templateId)).toEqual(items.map((i) => i.templateId));
    expect(v.every((x, i) => x.seed !== items[i].seed)).toBe(true);
    // The same template twice still gets two different questions.
    expect(v[0].seed).not.toBe(v[1].seed);
  });
  it("is deterministic and differs between variants", () => {
    expect(personalize(items, 7)).toEqual(personalize(items, 7));
    expect(personalize(items, 7)[2].seed).not.toBe(personalize(items, 8)[2].seed);
  });
});
