// Mock backend: in-memory data with fake latency. Assignments persist to localStorage.

export type CourseStatus = "published" | "draft" | "archived";
export type Term = "fall-2026" | "spring-2027" | "summer-2027";

export interface Course {
  id: string;
  code: string;
  name: string;
  instructor: string;
  term: Term;
  enrolled: number;
  avgGrade: number; // 0..1
  status: CourseStatus;
  updatedAt: Date;
}

export type SubmissionType = "online" | "paper" | "none";

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  points: number;
  dueDate: string; // ISO date, e.g. "2026-12-18"
  submissionType: SubmissionType;
  published: boolean;
  allowLate: boolean;
  submitted: number; // submissions received
}

export const TERMS: { id: Term; name: string }[] = [
  { id: "fall-2026", name: "Fall 2026" },
  { id: "spring-2027", name: "Spring 2027" },
  { id: "summer-2027", name: "Summer 2027" },
];

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

let courses: Course[] = [
  { id: "c1", code: "BIO 101", name: "Introduction to Biology", instructor: "Dr. Amara Okafor", term: "fall-2026", enrolled: 142, avgGrade: 0.84, status: "published", updatedAt: daysAgo(1) },
  { id: "c2", code: "CHEM 210", name: "Organic Chemistry I", instructor: "Prof. Lin Wei", term: "fall-2026", enrolled: 88, avgGrade: 0.76, status: "published", updatedAt: daysAgo(3) },
  { id: "c3", code: "HIST 150", name: "World History Since 1500", instructor: "Dr. Elena Ruiz", term: "fall-2026", enrolled: 64, avgGrade: 0.89, status: "published", updatedAt: daysAgo(6) },
  { id: "c4", code: "CS 240", name: "Data Structures", instructor: "Prof. Sam Patel", term: "spring-2027", enrolled: 120, avgGrade: 0.81, status: "draft", updatedAt: daysAgo(2) },
  { id: "c5", code: "MATH 221", name: "Linear Algebra", instructor: "Dr. Noor Haddad", term: "spring-2027", enrolled: 95, avgGrade: 0.72, status: "draft", updatedAt: daysAgo(9) },
  { id: "c6", code: "ENG 102", name: "Academic Writing", instructor: "Prof. Grace Kim", term: "fall-2026", enrolled: 30, avgGrade: 0.91, status: "published", updatedAt: daysAgo(4) },
  { id: "c7", code: "PSY 100", name: "Introduction to Psychology", instructor: "Dr. Mateo Silva", term: "summer-2027", enrolled: 210, avgGrade: 0.79, status: "draft", updatedAt: daysAgo(12) },
  { id: "c8", code: "ART 120", name: "Foundations of Drawing", instructor: "Prof. Ines Moreau", term: "fall-2026", enrolled: 22, avgGrade: 0.93, status: "archived", updatedAt: daysAgo(40) },
  { id: "c9", code: "PHYS 201", name: "Mechanics", instructor: "Dr. Kofi Mensah", term: "spring-2027", enrolled: 76, avgGrade: 0.7, status: "published", updatedAt: daysAgo(5) },
  { id: "c10", code: "ECON 110", name: "Principles of Microeconomics", instructor: "Prof. Hana Sato", term: "fall-2026", enrolled: 180, avgGrade: 0.82, status: "published", updatedAt: daysAgo(7) },
  { id: "c11", code: "MUS 105", name: "Music Theory I", instructor: "Dr. Leo Novak", term: "summer-2027", enrolled: 18, avgGrade: 0.88, status: "draft", updatedAt: daysAgo(15) },
  { id: "c12", code: "PHIL 130", name: "Ethics and Society", instructor: "Prof. Zara Ahmed", term: "fall-2026", enrolled: 55, avgGrade: 0.86, status: "archived", updatedAt: daysAgo(60) },
];

const ASSIGNMENTS_KEY = "demo-assignments";

const seedAssignments: Assignment[] = [
  { id: "a1", courseId: "c1", title: "Cell Structure Lab Report", description: "Write up the microscopy lab.", points: 50, dueDate: "2026-12-14", submissionType: "online", published: true, allowLate: true, submitted: 118 },
  { id: "a2", courseId: "c2", title: "Problem Set 6: Stereochemistry", description: "Problems 1-20 from chapter 6.", points: 30, dueDate: "2026-12-11", submissionType: "online", published: true, allowLate: false, submitted: 61 },
  { id: "a3", courseId: "c3", title: "Primary Source Analysis", description: "Analyze one of the provided letters.", points: 100, dueDate: "2026-12-20", submissionType: "paper", published: false, allowLate: true, submitted: 0 },
];

function loadAssignments(): Assignment[] {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    return raw ? (JSON.parse(raw) as Assignment[]) : seedAssignments;
  } catch {
    return seedAssignments;
  }
}

let assignments = loadAssignments();

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  async listCourses(): Promise<Course[]> {
    await delay(700);
    return [...courses];
  },

  async archiveCourses(ids: string[]): Promise<Course[]> {
    await delay(600);
    courses = courses.map((c) =>
      ids.includes(c.id) ? { ...c, status: "archived", updatedAt: new Date() } : c,
    );
    return [...courses];
  },

  async setCourseStatus(id: string, status: CourseStatus): Promise<Course[]> {
    await delay(400);
    courses = courses.map((c) => (c.id === id ? { ...c, status, updatedAt: new Date() } : c));
    return [...courses];
  },

  async listAssignments(): Promise<Assignment[]> {
    await delay(500);
    return [...assignments];
  },

  async saveAssignment(input: Omit<Assignment, "id" | "submitted"> & { id?: string }): Promise<Assignment> {
    await delay(900);
    // Simulate a server-side validation rule.
    if (input.title.trim().toLowerCase() === "error") {
      throw new Error("The server rejected this assignment (try a different title).");
    }
    const existing = input.id ? assignments.find((a) => a.id === input.id) : undefined;
    const saved: Assignment = {
      ...input,
      id: existing?.id ?? `a${Date.now()}`,
      submitted: existing?.submitted ?? 0,
    };
    assignments = existing
      ? assignments.map((a) => (a.id === saved.id ? saved : a))
      : [saved, ...assignments];
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
    return saved;
  },

  async deleteAssignment(id: string): Promise<void> {
    await delay(400);
    assignments = assignments.filter((a) => a.id !== id);
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
  },
};
