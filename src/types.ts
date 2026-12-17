export type ConfidenceLevel = 'Weak' | 'Moderate' | 'Strong';
export type TaskType = 'Concept' | 'PYQ Practice' | 'Revision' | 'Mock Test' | 'Error-Log Review';
export type StudyStyle = 'Balanced' | 'Weak-Subject Heavy' | 'Revision + Mock Test Sprint';

export interface Chapter {
  id: string;
  title: string;
  weightage: number; // e.g. 5 to 15%
  confidence: ConfidenceLevel;
  estimatedHours: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  chapters: Chapter[];
}

export interface ExamPreset {
  id: string;
  name: string;
  category: string;
  defaultExamDate: string;
  subjects: Subject[];
}

export interface StudyTask {
  id: string;
  dayNumber: number;
  dateStr: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  chapterTitle: string;
  taskType: TaskType;
  durationMins: number;
  completed: boolean;
  notes?: string;
}

export interface StudyRoadmap {
  examName: string;
  examDate: string;
  remainingDays: number;
  dailyHours: number;
  studyStyle: StudyStyle;
  subjects: Subject[];
  tasks: StudyTask[];
  createdAt: string;
  aiSummary?: string;
  customGoal?: string;
}

export interface UserStats {
  streakDays: number;
  totalHoursStudied: number;
  tasksCompleted: number;
  totalTasks: number;
}

export type MockDifficultyTier = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type MockScalingMode = 'adaptive_ramp' | 'foundation_first' | 'exam_sprint';

export interface MockQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index 0-3
  explanation: string;
  topicTag?: string;
  difficultyTier?: MockDifficultyTier;
}

export interface MockExam {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScorePercent: number;
  difficulty: MockDifficultyTier;
  questions: MockQuestion[];
  isCustomAI?: boolean;
  scalingMode?: MockScalingMode;
  scalingSummary?: string;
  targetedTopics?: string[];
}

export interface SubjectAccuracyBreakdown {
  physics?: number;
  chemistry?: number;
  mathematics?: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  subject?: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  completedAt: string;
  subjectAccuracy?: SubjectAccuracyBreakdown;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  description: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

export interface ChatThreadSummary {
  threadId: string;
  title: string | null;
  updatedAt: string;
}

export interface PDFQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface PDFQuizResponse {
  quizTitle: string;
  topicSummary: string;
  questions: PDFQuizQuestion[];
}

export interface MockFeedback {
  headline: string;
  readinessLevel: string;
  strengths: string[];
  weakAreas: string[];
  actionPlan: string[];
  studyTip: string;
}

export type NavigationTab =
  | 'roadmap'
  | 'mock'
  | 'formulas'
  | 'shortcuts'
  | 'imptopics'
  | 'materials';

