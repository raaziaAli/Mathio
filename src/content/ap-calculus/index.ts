import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

/**
 * AP Calculus AB, aligned to the College Board AP Calculus AB and BC course framework.
 * Units 1–2 are shared by AB and BC. BC-only units (9: parametric, polar and vector-valued
 * functions; 10: infinite series) will be marked "BC" in their unit titles when they are added.
 */
export const apCalculus: Course = {
  slug: "ap-calculus",
  title: "AP Calculus AB",
  summary: "Limits, derivatives and integrals, aligned to the AP Calculus AB and BC course framework and taught problems first.",
  units: [
    { number: 1, title: "Limits and Continuity", summary: "Estimate and calculate limits, classify discontinuities, and use the Intermediate Value Theorem." },
    {
      number: 2,
      title: "Differentiation: Definition and Fundamental Properties",
      summary: "Define the derivative as a limit, connect differentiability and continuity, and use the basic derivative rules.",
    },
  ],
  lessons,
};

export const apCalculusQuestions = [...unit1Questions, ...unit2Questions];
