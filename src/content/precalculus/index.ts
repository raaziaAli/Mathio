import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const precalculus: Course = {
  slug: "pre-calculus",
  title: "Pre-Calculus",
  summary: "Functions and their graphs, then polynomial and rational functions, taught through problems first.",
  units: [
    {
      number: 1,
      title: "Functions and Their Graphs",
      summary: "Interval notation, rate of change, transformations, composition and inverse functions.",
    },
    {
      number: 2,
      title: "Polynomial and Rational Functions",
      summary: "End behavior and zeros, polynomial division, rational functions and asymptotes, and inequalities.",
    },
  ],
  lessons,
};

export const precalculusQuestions = [...unit1Questions, ...unit2Questions];
