import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  HelpCircle,
  Sparkles,
  TrendingUp,
  Target,
  AlertCircle,
  Plus,
  Trash2,
  Layers,
} from 'lucide-react';
import {
  MockExam,
  ExamAttempt,
  MockFeedback,
  StudyRoadmap,
  MockScalingMode,
} from '../types';
import { MOCK_EXAMS } from '../data/mockExams';
import {
  getOrCreateStudentId,
  loadCustomMocksFromStorage,
  saveCustomMocksToStorage,
} from '../lib/storage';
import confetti from 'canvas-confetti';
import { TiltCard3D } from './TiltCard3D';
import { MockPerformanceTrends } from './MockPerformanceTrends';

interface MockExamCenterProps {
  roadmap?: StudyRoadmap | null;
  attempts: ExamAttempt[];
  onCompleteAttempt: (attempt: ExamAttempt) => void;
}

interface WeakTopicCandidate {
  key: string;
  subject: string;
  topic: string;
  confidence: string;
  weightage: number;
}

const SCALING_OPTIONS: Array<{
  id: MockScalingMode;
  label: string;
  curveText: string;
  description: string;
}> = [
  {
    id: 'adaptive_ramp',
    label: 'Adaptive Ramp',
    curveText: 'Easy → Medium → Hard',
    description: 'Starts with core concept checks, then scales to exam-level application.',
  },
  {
    id: 'foundation_first',
    label: 'Foundation Builder',
    curveText: 'Easy → Medium',
    description: 'Reinforces definitions, key laws, and direct formula confidence first.',
  },
  {
    id: 'exam_sprint',
    label: 'Exam Sprint',
    curveText: 'Medium → Hard → Expert',
    description: 'Pushes multi-step numericals and conceptual trap questions on weak areas.',
  },
];

export const MockExamCenter: React.FC<MockExamCenterProps> = ({
  roadmap,
  attempts,
  onCompleteAttempt,
}) => {
  const [studentId] = useState<string>(() => getOrCreateStudentId());
  const [customMocks, setCustomMocks] = useState<MockExam[]>(() => loadCustomMocksFromStorage());
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const selectedAnswersRef = useRef<Record<string, number>>({});
  const timerStartedRef = useRef<boolean>(false);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // AI Feedback Coach state
  const [aiFeedback, setAiFeedback] = useState<MockFeedback | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // Weak-Topic Custom Mock Generator state
  const roadmapCandidates = useMemo<WeakTopicCandidate[]>(() => {
    if (!roadmap?.subjects) return [];
    const list: WeakTopicCandidate[] = [];
    roadmap.subjects.forEach((sub) => {
      sub.chapters.forEach((ch) => {
        if (ch.confidence === 'Weak' || ch.confidence === 'Moderate') {
          list.push({
            key: `${sub.name}::${ch.title}`,
            subject: sub.name,
            topic: ch.title,
            confidence: ch.confidence,
            weightage: ch.weightage,
          });
        }
      });
    });
    // Weak first, sorted by weightage descending
    return list.sort((a, b) => {
      if (a.confidence !== b.confidence) return a.confidence === 'Weak' ? -1 : 1;
      return b.weightage - a.weightage;
    });
  }, [roadmap]);

  const [selectedTopicKeys, setSelectedTopicKeys] = useState<string[]>([]);
  const [manualTopics, setManualTopics] = useState<WeakTopicCandidate[]>([]);
  const [customTopicText, setCustomTopicText] = useState('');
  const [customSubject, setCustomSubject] = useState(
    () => roadmap?.subjects?.[0]?.name || 'Physics'
  );
  const [scalingMode, setScalingMode] = useState<MockScalingMode>('adaptive_ramp');
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [generatingMock, setGeneratingMock] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);

  // Auto-select detected Weak topics whenever roadmap changes
  useEffect(() => {
    const weakOnly = roadmapCandidates
      .filter((c) => c.confidence === 'Weak')
      .slice(0, 6)
      .map((c) => c.key);
    if (weakOnly.length > 0) {
      setSelectedTopicKeys(weakOnly);
    } else if (roadmapCandidates.length > 0) {
      setSelectedTopicKeys(roadmapCandidates.slice(0, 3).map((c) => c.key));
    }
    if (roadmap?.subjects?.[0]?.name) {
      setCustomSubject(roadmap.subjects[0].name);
    }
  }, [roadmapCandidates, roadmap]);

  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  useEffect(() => {
    if (!activeExam || isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExam, isSubmitted]);

  const handleStartExam = (exam: MockExam) => {
    selectedAnswersRef.current = {};
    timerStartedRef.current = true;
    setActiveExam(exam);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeLeftSeconds(exam.durationMinutes * 60);
    setIsSubmitted(false);
    setShowReview(false);
    setAiFeedback(null);
    setFeedbackLoading(false);
    setFeedbackError(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!activeExam || isSubmitted) return;
    const currentQ = activeExam.questions[currentQuestionIndex];
    setSelectedAnswers((prev) => {
      const next = {
        ...prev,
        [currentQ.id]: optionIndex,
      };
      selectedAnswersRef.current = next;
      return next;
    });
  };

  const fetchMockFeedback = async (
    exam: MockExam,
    answers: Record<string, number>,
    correctCount: number,
    percentage: number,
    passed: boolean
  ) => {
    setFeedbackLoading(true);
    setFeedbackError(null);
    try {
      const questionResults = exam.questions.map((q) => {
        const chosenIdx = answers[q.id];
        return {
          question: q.question,
          isCorrect: chosenIdx === q.correctAnswer,
          studentAnswer: typeof chosenIdx === 'number' ? q.options[chosenIdx] : 'Unanswered',
          correctAnswer: q.options[q.correctAnswer],
        };
      });

      const res = await fetch('/api/ai/mock-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          examTitle: exam.title,
          subject: exam.subject,
          score: correctCount,
          totalQuestions: exam.questions.length,
          percentage,
          passed,
          questionResults,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate AI coaching feedback');
      setAiFeedback(data);
    } catch (err: any) {
      setFeedbackError(err.message || 'AI performance feedback is temporarily unavailable.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || isSubmitted) return;
    timerStartedRef.current = false;
    setIsSubmitted(true);

    const latestAnswers = selectedAnswersRef.current;
    let correctCount = 0;
    activeExam.questions.forEach((q) => {
      if (latestAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / activeExam.questions.length) * 100);
    const passed = percentage >= activeExam.passingScorePercent;

    if (passed) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    // Calculate subject-wise accuracy breakdown
    let pCount = 0, pTotal = 0;
    let cCount = 0, cTotal = 0;
    let mCount = 0, mTotal = 0;
    const examSub = (activeExam.subject || '').toLowerCase();

    activeExam.questions.forEach((q, idx) => {
      const isCorrect = latestAnswers[q.id] === q.correctAnswer;
      const topic = (q.topicTag || '').toLowerCase();
      let qSub: 'physics' | 'chemistry' | 'mathematics' = 'physics';

      if (examSub.includes('phy')) {
        qSub = 'physics';
      } else if (examSub.includes('chem')) {
        qSub = 'chemistry';
      } else if (examSub.includes('math')) {
        qSub = 'mathematics';
      } else if (topic.includes('chem') || topic.includes('organic') || topic.includes('inorganic') || topic.includes('reaction') || topic.includes('bond')) {
        qSub = 'chemistry';
      } else if (topic.includes('math') || topic.includes('calculus') || topic.includes('algebra') || topic.includes('vector') || topic.includes('matrix')) {
        qSub = 'mathematics';
      } else if (idx < Math.floor(activeExam.questions.length / 3)) {
        qSub = 'physics';
      } else if (idx < Math.floor((2 * activeExam.questions.length) / 3)) {
        qSub = 'chemistry';
      } else {
        qSub = 'mathematics';
      }

      if (qSub === 'physics') {
        pTotal++;
        if (isCorrect) pCount++;
      } else if (qSub === 'chemistry') {
        cTotal++;
        if (isCorrect) cCount++;
      } else {
        mTotal++;
        if (isCorrect) mCount++;
      }
    });

    const subjectAccuracy = {
      physics: pTotal > 0 ? Math.round((pCount / pTotal) * 100) : percentage,
      chemistry: cTotal > 0 ? Math.round((cCount / cTotal) * 100) : percentage,
      mathematics: mTotal > 0 ? Math.round((mCount / mTotal) * 100) : percentage,
    };

    const attempt: ExamAttempt = {
      id: `att-${Date.now()}`,
      examId: activeExam.id,
      examTitle: activeExam.title,
      subject: activeExam.subject,
      score: correctCount,
      totalQuestions: activeExam.questions.length,
      percentage,
      passed,
      completedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      subjectAccuracy,
    };

    onCompleteAttempt(attempt);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    fetchMockFeedback(activeExam, latestAnswers, correctCount, percentage, passed);
  }, [activeExam, isSubmitted, onCompleteAttempt, studentId]);

  useEffect(() => {
    if (activeExam && !isSubmitted && timerStartedRef.current && timeLeftSeconds === 0) {
      handleSubmitExam();
    }
  }, [activeExam, isSubmitted, timeLeftSeconds, handleSubmitExam]);

  const allCandidates = useMemo(
    () => [...roadmapCandidates, ...manualTopics],
    [roadmapCandidates, manualTopics]
  );

  const availableSubjects = useMemo(() => {
    const names = new Set<string>(['Physics', 'Chemistry', 'Mathematics', 'Biology', 'General']);
    roadmap?.subjects?.forEach((s) => names.add(s.name));
    return Array.from(names);
  }, [roadmap]);

  const toggleTopicKey = (key: string) => {
    setSelectedTopicKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleAddManualTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTopicText.trim();
    if (!trimmed) return;
    const key = `${customSubject}::${trimmed}`;
    if (!allCandidates.some((c) => c.key.toLowerCase() === key.toLowerCase())) {
      setManualTopics((prev) => [
        ...prev,
        {
          key,
          subject: customSubject,
          topic: trimmed,
          confidence: 'Weak',
          weightage: 12,
        },
      ]);
    }
    setSelectedTopicKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setCustomTopicText('');
    setGeneratorError(null);
  };

  const handleGenerateCustomMock = async () => {
    const chosenTopics = allCandidates.filter((c) => selectedTopicKeys.includes(c.key));
    if (chosenTopics.length === 0) {
      setGeneratorError('Select at least one weak topic or add a custom topic first.');
      return;
    }

    setGeneratingMock(true);
    setGeneratorError(null);
    try {
      const uniqueSubjects = Array.from(new Set(chosenTopics.map((t) => t.subject)));
      const subjectFocus =
        uniqueSubjects.length === 1 ? uniqueSubjects[0] : `${uniqueSubjects.slice(0, 2).join(' & ')}`;

      const res = await fetch('/api/ai/custom-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          examName: roadmap?.examName || 'Target Exam',
          subjectFocus,
          weakTopics: chosenTopics.map((t) => ({
            subject: t.subject,
            topic: t.topic,
            confidence: t.confidence,
            weightage: t.weightage,
          })),
          scalingMode,
          questionCount,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate custom mock test.');
      }

      const newMock: MockExam = data;
      setCustomMocks((prev) => {
        const updated = [newMock, ...prev].slice(0, 12);
        saveCustomMocksToStorage(updated);
        return updated;
      });
      handleStartExam(newMock);
    } catch (err: any) {
      setGeneratorError(err.message || 'Unable to generate custom mock test right now.');
    } finally {
      setGeneratingMock(false);
    }
  };

  const handleDeleteCustomMock = (id: string) => {
    setCustomMocks((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      saveCustomMocksToStorage(updated);
      return updated;
    });
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remain = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remain.toString().padStart(2, '0')}`;
  };

  if (activeExam) {
    const questions = activeExam.questions;
    const currentQ = questions[currentQuestionIndex];
    const scoreCount = questions.filter((q) => selectedAnswers[q.id] === q.correctAnswer).length;
    const scorePct = Math.round((scoreCount / questions.length) * 100);
    const isPassed = scorePct >= activeExam.passingScorePercent;

    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
          {/* Top Header */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="font-semibold text-indigo-300">{activeExam.subject}</span>
                {activeExam.isCustomAI && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>AI Difficulty-Scaled Mock</span>
                  </>
                )}
              </div>
              <h2 className="text-lg font-bold mt-0.5 truncate">{activeExam.title}</h2>
            </div>
            {!isSubmitted && (
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold tabular-nums shrink-0 ${
                  timeLeftSeconds < 120 ? 'bg-rose-500/20 text-rose-300 animate-pulse' : 'bg-white/10 text-white'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeLeftSeconds)}</span>
              </div>
            )}
          </div>

          {!isSubmitted ? (
            <div className="p-6 md:p-10 space-y-8">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </span>
                    {currentQ.topicTag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-700 dark:text-slate-200">
                          Topic: {currentQ.topicTag}
                        </span>
                      </>
                    )}
                    {currentQ.difficultyTier && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            currentQ.difficultyTier === 'Easy'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : currentQ.difficultyTier === 'Medium'
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : currentQ.difficultyTier === 'Hard'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          Level: {currentQ.difficultyTier}
                        </span>
                      </>
                    )}
                  </div>
                  <span>{Object.keys(selectedAnswers).length} Answered</span>
                </div>

                {/* Question progression strip */}
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }}>
                  {questions.map((q, idx) => {
                    const isCurrent = idx === currentQuestionIndex;
                    const isAnswered = typeof selectedAnswers[q.id] === 'number';
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentQuestionIndex(idx)}
                        title={`Q${idx + 1}${q.difficultyTier ? ` (${q.difficultyTier})` : ''}`}
                        className={`h-2 rounded-full transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-indigo-600'
                            : isAnswered
                            ? 'bg-emerald-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
                  {currentQ.question}
                </h3>

                <div className="space-y-3">
                  {currentQ.options.map((option, idx) => {
                    const isSelected = selectedAnswers[currentQ.id] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center space-x-4 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-950 dark:text-indigo-200 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="text-base font-medium flex-1">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-sm disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  Previous
                </button>

                {currentQuestionIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQuestionIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitExam}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md cursor-pointer whitespace-nowrap"
                  >
                    Submit Mock Test
                  </button>
                )}
              </div>
            </div>
          ) : !showReview ? (
            <div className="p-8 md:p-10 space-y-8">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-lg bg-gradient-to-tr from-indigo-600 to-violet-600 text-white">
                  <Award className="w-10 h-10" />
                </div>

                <div className="space-y-1 max-w-md mx-auto">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
                    Mock Test Analysis & Score
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Detailed evaluation report for {activeExam.title}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-700 tabular-nums">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Score</p>
                    <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                      {scoreCount} / {questions.length}
                    </p>
                  </div>
                  <div className="border-x border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-500">Percentage</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{scorePct}%</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Result</p>
                    <p className={`text-xl font-extrabold ${isPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isPassed ? 'Passed' : 'Needs Review'}
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Performance Coach Card */}
              <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/70 rounded-3xl p-6 space-y-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                      <Sparkles className={`w-4 h-4 ${feedbackLoading ? 'animate-spin' : ''}`} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">AI Performance Coach</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Personalized topic diagnostics & next steps based on your answers
                      </p>
                    </div>
                  </div>
                  {aiFeedback?.readinessLevel && (
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      Readiness: {aiFeedback.readinessLevel}
                    </span>
                  )}
                </div>

                {feedbackLoading && (
                  <div className="py-6 text-center text-xs text-indigo-700 dark:text-indigo-300 font-semibold flex items-center justify-center space-x-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Analyzing your answers to craft personalized study feedback...</span>
                  </div>
                )}

                {feedbackError && (
                  <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-xl text-xs flex items-center justify-between gap-3">
                    <span>{feedbackError}</span>
                    <button
                      onClick={() => fetchMockFeedback(activeExam, selectedAnswers, scoreCount, scorePct, isPassed)}
                      className="px-3 py-1 bg-rose-600 text-white rounded-lg font-bold shrink-0 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {aiFeedback && !feedbackLoading && (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{aiFeedback.headline}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 space-y-2">
                        <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center space-x-1.5">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Strengths</span>
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {aiFeedback.strengths?.map((s, idx) => (
                            <li key={idx} className="flex items-start space-x-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-amber-200 dark:border-amber-900/60 space-y-2">
                        <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center space-x-1.5">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Focus Areas to Review</span>
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {aiFeedback.weakAreas?.map((w, idx) => (
                            <li key={idx} className="flex items-start space-x-2">
                              <Target className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 space-y-2">
                      <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        Recommended Action Plan
                      </h4>
                      <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-decimal list-inside">
                        {aiFeedback.actionPlan?.map((stepText, idx) => (
                          <li key={idx}>{stepText}</li>
                        ))}
                      </ol>
                      {aiFeedback.studyTip && (
                        <p className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold pt-1">
                          Exam Tip: {aiFeedback.studyTip}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  onClick={() => {
                    setShowReview(true);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>View Detailed Answer Key & Analysis</span>
                </button>
                <button
                  onClick={() => {
                    setActiveExam(null);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-2xl transition-all cursor-pointer whitespace-nowrap"
                >
                  Return to Mock Exams
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-10 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Detailed Answer Key & Explanations</h3>
                  <p className="text-xs text-slate-500">Review correct vs. your selected answers</p>
                </div>
                <button
                  onClick={() => {
                    setShowReview(false);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Back to Summary
                </button>
              </div>

              <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                {questions.map((q, qIdx) => {
                  const userAns = selectedAnswers[q.id];
                  const isCorrect = userAns === q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      className={`p-6 rounded-2xl border space-y-3 ${
                        isCorrect
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                          : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                          <span>Question {qIdx + 1}</span>
                          {q.topicTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{q.topicTag}</span>
                            </>
                          )}
                          {q.difficultyTier && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{q.difficultyTier}</span>
                            </>
                          )}
                        </div>
                        <span
                          className={`text-xs font-bold flex items-center space-x-1 ${
                            isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 dark:text-white text-base">{q.question}</h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                        {q.options.map((opt, oIdx) => {
                          const isOptCorrect = oIdx === q.correctAnswer;
                          const isOptUser = oIdx === userAns;
                          let optStyle =
                            'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                          if (isOptCorrect)
                            optStyle =
                              'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold';
                          else if (isOptUser && !isOptCorrect)
                            optStyle =
                              'bg-rose-100 dark:bg-rose-900/60 border-rose-400 text-rose-950 dark:text-rose-100 font-bold';

                          return (
                            <div key={oIdx} className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${optStyle}`}>
                              <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                              <span className="flex-1">{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 rounded-xl text-xs space-y-1 mt-2">
                        <p className="font-bold text-indigo-900 dark:text-indigo-300">Explanation:</p>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{q.explanation}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Practice Mock Exam Center
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
          Build custom AI mock tests scaled to your weak topics or practice full chapter-wise tests.
        </p>
      </div>

      {/* Custom AI Weak-Topic Mock Builder */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Custom AI Weak-Topic Mock Generator
              </h2>
            </div>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
              Automatically pulls Weak and Moderate chapters from your study roadmap and scales difficulty step by step.
            </p>
          </div>
          {roadmapCandidates.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelectedTopicKeys(
                    roadmapCandidates.filter((c) => c.confidence === 'Weak').map((c) => c.key)
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Select All Weak
              </button>
              <button
                type="button"
                onClick={() => setSelectedTopicKeys([])}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left column: Weak topics picker + custom topic entry */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Target Topics ({selectedTopicKeys.length} selected)
              </label>
              {roadmap?.examName && (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Synced with {roadmap.examName}
                </span>
              )}
            </div>

            {allCandidates.length > 0 ? (
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {allCandidates.map((cand) => {
                  const isActive = selectedTopicKeys.includes(cand.key);
                  return (
                    <button
                      key={cand.key}
                      type="button"
                      onClick={() => toggleTopicKey(cand.key)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                      }`}
                    >
                      <span>{cand.topic}</span>
                      <span
                        className={`text-[11px] ${
                          isActive ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {cand.subject} · {cand.confidence}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No weak chapters marked in your roadmap yet. Add any topic you struggle with below.
              </p>
            )}

            <form onSubmit={handleAddManualTopic} className="flex flex-wrap sm:flex-nowrap gap-2 pt-1">
              <select
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                aria-label="Subject for custom topic"
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {availableSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={customTopicText}
                onChange={(e) => setCustomTopicText(e.target.value)}
                placeholder="Add another weak topic (e.g., Rotational Motion, Electrochemistry)..."
                className="flex-1 min-w-0 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Topic</span>
              </button>
            </form>
          </div>

          {/* Right column: Difficulty scaling strategy + question count + generate button */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Difficulty Scaling Curve
              </label>
              <div className="space-y-2">
                {SCALING_OPTIONS.map((opt) => {
                  const selected = scalingMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setScalingMode(opt.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span>{opt.label}</span>
                        <span className={selected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}>
                          {opt.curveText}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Test Length</span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl tabular-nums">
                {[5, 6, 8, 10].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      questionCount === cnt
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>
            </div>

            {generatorError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {generatorError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerateCustomMock}
              disabled={generatingMock || selectedTopicKeys.length === 0}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-2xl text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className={`w-4 h-4 ${generatingMock ? 'animate-spin' : ''}`} />
              <span>
                {generatingMock
                  ? 'Building Scaled Mock Test...'
                  : 'Generate & Start Custom AI Mock'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Saved AI Weak-Topic Mocks */}
      {customMocks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Your AI Weak-Topic Mock Tests
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {customMocks.length} saved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {customMocks.map((exam) => (
              <div
                key={exam.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200 dark:border-indigo-900/70 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300 truncate">
                      {exam.subject} · AI Scaled
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomMock(exam.id)}
                      aria-label={`Delete ${exam.title}`}
                      className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h3>
                  {exam.scalingSummary && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {exam.scalingSummary}
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center text-xs tabular-nums">
                    <div>
                      <p className="text-slate-400">Questions</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.totalQuestions}</p>
                    </div>
                    <div className="border-x border-slate-200 dark:border-slate-700">
                      <p className="text-slate-400">Duration</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.durationMinutes}m</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Passing</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.passingScorePercent}%</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleStartExam(exam)}
                  className="mt-6 w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Adaptive Mock</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Standard Subject Mock Tests */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Curated JEE Mock Exam Papers ({MOCK_EXAMS.length} Available)
          </h2>
          <span className="text-xs text-slate-500 font-semibold">
            Full-Syllabus PCM Combined + Subject Drills
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_EXAMS.map((exam) => (
            <TiltCard3D key={exam.id} className="h-full">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                      {exam.subject}
                    </span>
                    <span className={`font-bold ${
                      exam.difficulty === 'Hard' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                    }`}>
                      {exam.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{exam.title}</h3>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center text-xs tabular-nums">
                    <div>
                      <p className="text-slate-400">Questions</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.totalQuestions}</p>
                    </div>
                    <div className="border-x border-slate-200 dark:border-slate-700">
                      <p className="text-slate-400">Duration</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.durationMinutes}m</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Passing</p>
                      <p className="font-bold text-slate-900 dark:text-white">{exam.passingScorePercent}%</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleStartExam(exam)}
                  className="mt-6 w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Mock Test</span>
                </button>
              </div>
            </TiltCard3D>
          ))}
        </div>
      </div>

      {/* D3 & Recharts Visual Breakdown of Score Trends and Subject Accuracy */}
      <MockPerformanceTrends attempts={attempts} />

      {attempts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
              <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Recent Mock Attempts</span>
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">{attempts.length} saved</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
            {attempts.slice(0, 6).map((att) => (
              <div key={att.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{att.examTitle}</p>
                  <p className="text-xs text-slate-500">{att.completedAt}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {att.score}/{att.totalQuestions} ({att.percentage}%)
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      att.passed
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {att.passed ? 'Passed' : 'Needs Review'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
