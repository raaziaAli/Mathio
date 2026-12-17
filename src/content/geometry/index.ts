import type { Course } from "../types";
import { lessons } from "./lessons";
import { unit1Questions } from "./questions-unit1";
import { unit2Questions } from "./questions-unit2";

export const geometry: Course = {
  slug: "geometry",
  title: "Geometry",
  summary: "Measurement, angle relationships, transformations and congruence, taught through problems first.",
  units: [
    { number: 1, title: "Tools of Geometry", summary: "Segments, midpoints, distance, angle pairs, parallel lines and triangle angles." },
    { number: 2, title: "Transformations and Congruence", summary: "Translations, reflections, rotations, congruent figures and triangle congruence criteria." },
  ],
  lessons,
};

export const geometryQuestions = [...unit1Questions, ...unit2Questions];
