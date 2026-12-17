import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const calculus: Course = {
  slug: "calculus",
  title: "Calculus",
  summary: "Limits, continuity and derivatives for a regular (non-AP) high school calculus course, taught through problems first.",
  units: [
    { number: 1, title: "Limits and Continuity", summary: "Rates of change, limits from tables, graphs and algebra, and continuity." },
    { number: 2, title: "Derivatives", summary: "The derivative from its definition, the power, product and quotient rules, tangent lines and motion." },
  ],
  lessons,
};

export const calculusQuestions = [...unit1Questions, ...unit2Questions];
