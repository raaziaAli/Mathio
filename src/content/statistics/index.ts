import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const statistics: Course = {
  slug: "statistics",
  title: "Statistics",
  summary:
    "Exploring data, measures of center and spread, two-way tables, correlation and regression, taught through real questions first.",
  units: [
    {
      number: 1,
      title: "Exploring One-Variable Data",
      summary: "Types of data, displays, center, spread, box plots, standard deviation and z-scores.",
    },
    {
      number: 2,
      title: "Exploring Two-Variable Data",
      summary: "Two-way tables, scatterplots and correlation, regression lines and residuals.",
    },
  ],
  lessons,
};

export const statisticsQuestions = [...unit1Questions, ...unit2Questions];
