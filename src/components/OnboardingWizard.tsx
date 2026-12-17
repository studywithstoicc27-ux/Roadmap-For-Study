import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Sparkles, Sliders } from 'lucide-react';
import { ExamPreset, Subject, StudyStyle, ConfidenceLevel, StudyRoadmap } from '../types';
import { EXAM_PRESETS } from '../data/examPresets';
import { generateStudyRoadmap } from '../lib/scheduler';
import { getOrCreateStudentId } from '../lib/storage';

interface OnboardingWizardProps {
  onComplete: (roadmap: StudyRoadmap) => void;
  onCancel?: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete, onCancel }) => {
  const [studentId] = useState<string>(() => getOrCreateStudentId());
  const [step, setStep] = useState(1);
  const [selectedPreset, setSelectedPreset] = useState<ExamPreset>(EXAM_PRESETS[0]);
  const [examName, setExamName] = useState(EXAM_PRESETS[0].name);
  const [examDate, setExamDate] = useState(EXAM_PRESETS[0].defaultExamDate);
  const [dailyHours, setDailyHours] = useState(6);
  const [studyStyle, setStudyStyle] = useState<StudyStyle>('Balanced');
  const [customGoal, setCustomGoal] = useState('');
  const [subjects, setSubjects] = useState<Subject[]>(JSON.parse(JSON.stringify(EXAM_PRESETS[0].subjects)));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const changeStep = (nextStep: number) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleSelectPreset = (preset: ExamPreset) => {
    setSelectedPreset(preset);
    setExamName(preset.name);
    setExamDate(preset.defaultExamDate);
    setSubjects(JSON.parse(JSON.stringify(preset.subjects)));
  };

  const handleConfidenceChange = (subjectId: string, chapterId: string, confidence: ConfidenceLevel) => {
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        return {
          ...sub,
          chapters: sub.chapters.map((ch) => (ch.id === chapterId ? { ...ch, confidence } : ch)),
        };
      })
    );
  };

  const handleGenerateLocal = () => {
    const roadmap = generateStudyRoadmap(examName, examDate, dailyHours, studyStyle, subjects);
    onComplete(roadmap);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          examName,
          examDate,
          dailyHours,
          studyStyle,
          subjects,
          customGoal,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate AI roadmap');
      onComplete(data);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (err: any) {
      setAiError(err.message || 'Could not generate AI roadmap right now. You can use Quick Rule Plan below.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-xl space-y-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Step {step} of 3
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {step === 1 && 'Select Target Exam & Timeline'}
              {step === 2 && 'Daily Capacity, Style & AI Focus'}
              {step === 3 && 'Rate Subject & Chapter Confidence'}
            </h2>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Step 1: Target Exam & Timeline */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Choose Exam Preset</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXAM_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedPreset.id === preset.id
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300">
                        {preset.category}
                      </span>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mt-2">{preset.name}</h3>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Custom Exam Name</label>
                <input
                  type="text"
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Exam Date</label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-6">
              <button
                type="button"
                onClick={() => changeStep(2)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm shadow-md transition-all flex items-center space-x-2 cursor-pointer"
              >
                <span>Next: Capacity & Style</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Daily Capacity & Study Style */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Daily Study Capacity: <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{dailyHours} Hours / Day</span>
              </label>
              <input
                type="range"
                min="2"
                max="14"
                step="1"
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>2 hrs (Light)</span>
                <span>8 hrs (Intense)</span>
                <span>14 hrs (Hardcore)</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Preferred Study Strategy</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['Balanced', 'Weak-Subject Heavy', 'Revision + Mock Test Sprint'] as StudyStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setStudyStyle(style)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      studyStyle === style
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{style}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {style === 'Balanced' && 'Equal distribution across subjects with weekly spaced repetition.'}
                      {style === 'Weak-Subject Heavy' && 'Allocates double time blocks to your flagged weak topics.'}
                      {style === 'Revision + Mock Test Sprint' && 'Accelerated sprint focusing on high-frequency questions & tests.'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Custom AI Goal or Focus Request (Optional)</span>
              </label>
              <textarea
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                rows={2}
                placeholder="e.g. Score 95%+, prioritize Organic Chemistry mechanisms and numerical speed in Electrostatics..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={() => changeStep(1)}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl text-sm flex items-center space-x-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => changeStep(3)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm shadow-md transition-all flex items-center space-x-2 cursor-pointer"
              >
                <span>Next: Confidence Ratings</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confidence Rating */}
        {step === 3 && (
          <div className="space-y-6">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Rate your confidence in each chapter. <span className="font-bold text-indigo-600 dark:text-indigo-400">Weak</span> topics receive extra priority in your custom AI study roadmap.
            </p>

            <div className="space-y-6 max-h-[45vh] overflow-y-auto pr-2">
              {subjects.map((sub) => (
                <div key={sub.id} className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{sub.name}</h3>
                  <div className="space-y-2">
                    {sub.chapters.map((ch) => (
                      <div key={ch.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{ch.title}</span>
                        <div className="flex items-center space-x-1">
                          {(['Weak', 'Moderate', 'Strong'] as ConfidenceLevel[]).map((conf) => (
                            <button
                              key={conf}
                              type="button"
                              onClick={() => handleConfidenceChange(sub.id, ch.id, conf)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                ch.confidence === conf
                                  ? conf === 'Weak'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : conf === 'Moderate'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'bg-emerald-600 text-white shadow-xs'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                              }`}
                            >
                              {conf}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {aiError && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs">
                {aiError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => changeStep(2)}
                disabled={aiLoading}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl text-sm flex items-center space-x-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerateLocal}
                  disabled={aiLoading}
                  className="px-5 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-2xl text-sm transition-all flex items-center space-x-2 cursor-pointer"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Quick Rule Plan</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAI}
                  disabled={aiLoading}
                  className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white font-extrabold rounded-2xl text-sm shadow-xl transition-all flex items-center space-x-2 cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${aiLoading ? 'animate-spin' : ''}`} />
                  <span>{aiLoading ? 'Building AI Roadmap...' : 'Generate AI Custom Roadmap'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

