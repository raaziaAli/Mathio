import { boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { AssessmentItem } from "@/lib/questions/types";

export const departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Colleagues join with this code. */
  joinCode: text("join_code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const teachers = pgTable("teachers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const classes = pgTable(
  "classes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => teachers.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("classes_teacher_idx").on(t.teacherId)],
);

export type AssessmentKind = "homework" | "quiz" | "test" | "review" | "custom";

export const assessments = pgTable(
  "assessments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => teachers.id, { onDelete: "cascade" }),
    classId: uuid("class_id").references(() => classes.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    kind: text("kind").$type<AssessmentKind>().notNull().default("custom"),
    items: jsonb("items").$type<AssessmentItem[]>().notNull().default([]),
    /** Bumped on every change to items, so a student can't submit against an outdated version. */
    version: integer("version").notNull().default(1),
    /** Short code used in the student link and QR code. */
    shareCode: text("share_code").notNull().unique(),
    isOpen: boolean("is_open").notNull().default(false),
    /** Show students their auto-graded score right after submitting. */
    showScore: boolean("show_score").notNull().default(true),
    /** After submitting, students see correct answers and worked solutions. */
    showAnswers: boolean("show_answers").notNull().default(false),
    /** Each student gets the same skills with their own numbers. */
    uniquePerStudent: boolean("unique_per_student").notNull().default(false),
    /** Visible to colleagues in the teacher's department, who can copy it. */
    sharedWithDepartment: boolean("shared_with_department").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("assessments_teacher_idx").on(t.teacherId)],
);

export interface ManualGrade {
  points: number;
  comment?: string;
}

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    studentName: text("student_name").notNull(),
    /** The exact items the student answered, so later edits to the assessment don't change their grade. */
    items: jsonb("items").$type<AssessmentItem[]>().notNull(),
    responses: jsonb("responses").$type<string[]>().notNull(),
    /** Manual grades for written questions, keyed by question index. */
    manualGrades: jsonb("manual_grades").$type<Record<string, ManualGrade>>().notNull().default({}),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("submissions_assessment_idx").on(t.assessmentId)],
);

export type Department = typeof departments.$inferSelect;
export type Teacher = typeof teachers.$inferSelect;
export type ClassRow = typeof classes.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
