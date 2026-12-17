import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const algebra1: Course = {
  slug: "algebra-1",
  title: "Algebra 1",
  summary: "Expressions, equations, inequalities and linear functions, taught through problems first.",
  units: [
    { number: 1, title: "Equations and Inequalities", summary: "Write, evaluate and solve linear equations and inequalities." },
    { number: 2, title: "Linear Functions", summary: "Functions, rate of change, slope-intercept form and linear models." },
  ],
  lessons,
};

export const algebra1Questions = [...unit1Questions, ...unit2Questions];
