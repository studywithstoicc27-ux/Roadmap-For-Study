import { StudyRoadmap, UserStats, ExamAttempt, MockExam } from '../types';
import { generateStudyRoadmap } from './scheduler';
import { EXAM_PRESETS } from '../data/examPresets';

const ROADMAP_KEY = 'examflow_current_roadmap';
const STATS_KEY = 'examflow_user_stats';
const STUDENT_ID_KEY = 'examflow_student_id';
const ATTEMPTS_KEY = 'examflow_exam_attempts';
const CUSTOM_MOCKS_KEY = 'examflow_custom_ai_mocks';

export function getOrCreateStudentId(): string {
  try {
    const existing = localStorage.getItem(STUDENT_ID_KEY);
    if (existing && /^[A-Za-z0-9_-]{6,80}$/.test(existing)) {
      return existing;
    }
    const created = `student-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(STUDENT_ID_KEY, created);
    return created;
  } catch {
    return 'student-guest';
  }
}

export function loadRoadmapFromStorage(): StudyRoadmap | null {
  try {
    const raw = localStorage.getItem(ROADMAP_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveRoadmapToStorage(roadmap: StudyRoadmap): void {
  try {
    localStorage.setItem(ROADMAP_KEY, JSON.stringify(roadmap));
  } catch (err) {
    console.error('Failed to save roadmap to storage', err);
  }
}

export function loadStatsFromStorage(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    streakDays: 0,
    totalHoursStudied: 0,
    tasksCompleted: 0,
    totalTasks: 0,
  };
}

export function saveStatsToStorage(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {}
}

export function loadAttemptsFromStorage(): ExamAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttemptsToStorage(attempts: ExamAttempt[]): void {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  } catch {}
}

export function loadCustomMocksFromStorage(): MockExam[] {
  try {
    const raw = localStorage.getItem(CUSTOM_MOCKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomMocksToStorage(mocks: MockExam[]): void {
  try {
    localStorage.setItem(CUSTOM_MOCKS_KEY, JSON.stringify(mocks.slice(0, 12)));
  } catch {}
}

export function createDemoRoadmap(): StudyRoadmap {
  const preset = EXAM_PRESETS[0]; // JEE Main
  return generateStudyRoadmap(
    preset.name,
    preset.defaultExamDate,
    6, // 6 hours daily
    'Balanced',
    preset.subjects
  );
}
