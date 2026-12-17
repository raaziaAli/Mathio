import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const apStatistics: Course = {
  slug: "ap-statistics",
  title: "AP Statistics",
  summary:
    "A full-year course aligned to the AP Statistics course framework: exploring data, collecting data, probability and inference, taught through problems first.",
  units: [
    { number: 1, title: "Exploring One-Variable Data", summary: "Categorical and quantitative data, graphs, summary statistics and the normal distribution." },
    { number: 2, title: "Exploring Two-Variable Data", summary: "Two-way tables, scatterplots, correlation, least-squares regression and residuals." },
  ],
  lessons,
};

export const apStatisticsQuestions = [...unit1Questions, ...unit2Questions];
