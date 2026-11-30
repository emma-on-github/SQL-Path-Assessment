export type AppView = 'home' | 'course' | 'exam' | 'cheat-sheet' | 'privacy';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ExamTrack = 'full' | SkillLevel;

export type SqlValue = string | number | null | Uint8Array;

export interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
  executionTimeMs: number;
  error?: string;
}

export interface ValidationResult {
  passed: boolean;
  reason: string;
  userResult: QueryResult;
  expectedResult: QueryResult;
}

export interface TableColumnMeta {
  name: string;
  type: string;
  key?: 'PK' | 'FK';
  references?: string;
}

export interface TableMeta {
  name: string;
  description: string;
  columns: TableColumnMeta[];
}

export interface Lesson {
  id: string;
  moduleId: number;
  number: number;
  title: string;
  topic: string;
  explanation: string;
  syntaxExample: string;
  practicalTip: string;
  activeTables: string[];
  prompt: string;
  starterQuery: string;
  hint: string;
  solutionQuery: string;
}

export interface CourseModule {
  id: number;
  level: SkillLevel;
  title: string;
  subtitle: string;
  description: string;
}

export interface ExamQuestion {
  id: string;
  number: number;
  band: SkillLevel;
  topic: string;
  activeTables: string[];
  expectedColumns: string[];
  prompt: string;
  starterQuery: string;
  solutionQuery: string;
}

export interface ExamQuestionEvaluation {
  questionId: string;
  questionNumber: number;
  band: SkillLevel;
  topic: string;
  passed: boolean;
  reason: string;
  userQuery: string;
}

export interface ExamSummary {
  completedAt: string;
  certificateId: string;
  learnerName: string;
  examTrack: ExamTrack;
  beginnerScore: number;
  intermediateScore: number;
  advancedScore: number;
  beginnerPassed: boolean;
  intermediatePassed: boolean;
  advancedPassed: boolean;
  awardedLevel: SkillLevel | null;
  evaluations: ExamQuestionEvaluation[];
}

export interface CheatSheetEntry {
  id: string;
  level: SkillLevel;
  title: string;
  summary: string;
  syntax: string;
  example: string;
}
