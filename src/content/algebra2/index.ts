import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const algebra2: Course = {
  slug: "algebra-2",
  title: "Algebra 2",
  summary: "Quadratic functions, complex numbers and polynomial functions, taught through problems first.",
  units: [
    { number: 1, title: "Quadratic Functions and Complex Numbers", summary: "Forms of quadratics, transformations, solving quadratic equations and complex solutions." },
    { number: 2, title: "Polynomial Functions", summary: "Operations, division, zeros and multiplicity, end behavior, and solving polynomial equations." },
  ],
  lessons,
};

export const algebra2Questions = [...unit1Questions, ...unit2Questions];
