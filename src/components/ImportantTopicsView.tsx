import React, { useState, useMemo } from 'react';
import {
  Target,
  Search,
  Award,
  CheckCircle2,
  TrendingUp,
  Flame,
  Star,
  CheckSquare,
  Square,
} from 'lucide-react';
import { IMPORTANT_TOPICS, ImportantTopic } from '../data/importantTopics';
import { TiltCard3D } from './TiltCard3D';

export const ImportantTopicsView: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<'All' | 'Physics' | 'Chemistry' | 'Mathematics'>('All');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Mastered topics checklist saved in localStorage
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('examflow_mastered_imp_topics');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('examflow_mastered_imp_topics', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const filteredTopics = useMemo(() => {
    return IMPORTANT_TOPICS.filter((t) => {
      const matchSub = selectedSubject === 'All' || t.subject === selectedSubject;
      const matchTier = selectedTier === 'All' || t.tier.includes(selectedTier);
      const q = searchQuery.toLowerCase().trim();
      const matchQ =
        !q ||
        t.chapter.toLowerCase().includes(q) ||
        t.frequentSubtopics.some((st) => st.toLowerCase().includes(q)) ||
        t.jeeTrendTip.toLowerCase().includes(q);
      return matchSub && matchTier && matchQ;
    });
  }, [selectedSubject, selectedTier, searchQuery]);

  const masteredCount = masteredIds.length;
  const totalCount = IMPORTANT_TOPICS.length;
  const progressPercent = Math.round((masteredCount / totalCount) * 100);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-amber-500">
          <Flame className="w-6 h-6" />
          <span className="text-xs font-bold uppercase tracking-wider">10-Year JEE Past Paper Analytics</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          High-Yield Important Topics & Weightage Matrix
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm max-w-3xl leading-relaxed">
          Master the chapters that account for over 65% of all marks in JEE Main. Prioritize Tier 1 chapters and quick-win topics
          to maximize your rank in minimum time.
        </p>
      </div>

      {/* Progress & Strategy KPI Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Tier 1 Must-Do Chapters</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">10 Chapters</p>
            <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">~120+ Guaranteed Marks</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Your Mastered Topics</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {masteredCount} / {totalCount}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{progressPercent}% Completed</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Quick-Win High ROI</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">Low Effort</p>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">Semiconductors, CFT, Matrices</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Target Shift Score</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">180+ / 300</p>
            <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">99+ Percentile Threshold</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Subject buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
          {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedSubject === sub
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Tier dropdown & Search */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Tiers</option>
            <option value="Tier 1">Tier 1: Must-Do High Yield</option>
            <option value="Tier 2">Tier 2: Moderate High Yield</option>
            <option value="Tier 3">Tier 3: Quick Win High ROI</option>
          </select>

          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search chapters or subtopics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTopics.map((topic) => {
          const isMastered = masteredIds.includes(topic.id);

          return (
            <TiltCard3D key={topic.id} className="h-full">
              <div
                className={`rounded-3xl border p-6 transition-all flex flex-col justify-between h-full space-y-4 shadow-sm hover:shadow-md ${
                  isMastered
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{topic.subject}</span>
                        <span className="text-slate-400">·</span>
                        <span
                          className={`font-semibold ${
                            topic.tier.includes('Tier 1')
                              ? 'text-rose-600 dark:text-rose-400'
                              : topic.tier.includes('Tier 3')
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {topic.tier.split(':')[0]}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                        {topic.chapter}
                      </h3>
                    </div>
                    <button
                      onClick={() => toggleMastered(topic.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer shrink-0"
                      title={isMastered ? 'Marked as Mastered' : 'Mark as Mastered'}
                    >
                      {isMastered ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Weightage & Frequency Bar */}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-center text-xs tabular-nums">
                    <div>
                      <p className="text-slate-400">Avg Qs / Shift</p>
                      <p className="font-extrabold text-slate-900 dark:text-white">{topic.avgQuestionsPerPaper}</p>
                    </div>
                    <div className="border-x border-slate-200 dark:border-slate-700">
                      <p className="text-slate-400">Marks</p>
                      <p className="font-extrabold text-indigo-600 dark:text-indigo-400">{topic.expectedMarks}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Difficulty</p>
                      <p
                        className={`font-bold ${
                          topic.difficulty === 'Easy'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : topic.difficulty === 'Medium'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {topic.difficulty}
                      </p>
                    </div>
                  </div>

                  {/* High Frequency Sub-topics */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Repeat Sub-Topics:</p>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {topic.frequentSubtopics.map((st, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5">
                          <span className="text-indigo-500 font-bold shrink-0">›</span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Examiner Trend Note */}
                <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/40 rounded-xl border border-indigo-100 dark:border-indigo-900/40 text-xs">
                  <p className="font-bold text-indigo-900 dark:text-indigo-300">Examiner Trend Tip:</p>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">{topic.jeeTrendTip}</p>
                </div>
              </div>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
};
