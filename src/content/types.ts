/** Lesson content. All text fields are rich text: plain text with \( inline \) and \[ display \] LaTeX. */
export interface Lesson {
  slug: string;
  unit: number;
  number: number;
  title: string;
  /** One line describing the math in the lesson. */
  summary: string;
  /** Student-facing goals, written as "I can..." statements. */
  goals: string[];
  /** A short, low-floor problem that starts class (5–10 minutes). */
  launch: string;
  /** Optional diagram for the launch: a self-contained SVG string built by our own code (see lib/figures). */
  launchFigure?: string;
  /** The main exploration, done in pairs or small groups. */
  explore: string[];
  /** Questions the teacher uses to pull the big idea out of student work. */
  discuss: string[];
  /** The formal ideas, written up together after students have explored. */
  keyIdeas: string[];
  /** A quick individual check at the end of class. */
  exitCheck: string[];
  teacher: TeacherNotes;
}

export interface TeacherNotes {
  timing: string[];
  lookFors: string[];
  misconceptions: string[];
  /** Answers to the explore tasks and exit check, in order. */
  answers: string[];
}

export interface Unit {
  number: number;
  title: string;
  summary: string;
}

export interface Course {
  slug: string;
  title: string;
  summary: string;
  units: Unit[];
  lessons: Lesson[];
}
