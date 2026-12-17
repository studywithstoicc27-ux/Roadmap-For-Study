import React from 'react';
import {
  Sparkles,
  Calendar,
  ArrowRight,
  BookOpen,
  Clock,
  Award,
  Zap,
  Target,
  FileText,
} from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { NavigationTab } from '../types';

interface HeroLandingProps {
  onStartWizard: () => void;
  onLoadDemo: () => void;
  onNavigateTab?: (tab: NavigationTab) => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({
  onStartWizard,
  onLoadDemo,
  onNavigateTab,
}) => {
  return (
    <div className="space-y-16 pb-20 pt-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-950 text-white p-8 md:p-14 shadow-2xl border border-indigo-800/60 text-center">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 -translate-x-12 translate-y-12 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-indigo-300" />
            <span>AI-Powered JEE Exam & Study Ecosystem</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Conquer your exams with deterministic precision.
          </h1>
          <p className="text-indigo-200 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            Personalized study roadmaps, 10-second formula shortcuts, 10-year weightage analytics, and 24/7
            step-by-step AI tutoring.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onStartWizard}
              className="px-8 py-4 bg-white text-indigo-950 font-extrabold rounded-2xl shadow-xl hover:bg-indigo-50 transition-all flex items-center space-x-2 cursor-pointer text-base"
            >
              <Calendar className="w-5 h-5 text-indigo-600" />
              <span>Build My Custom Roadmap</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onLoadDemo}
              className="px-8 py-4 bg-indigo-800/60 hover:bg-indigo-800 text-white font-bold rounded-2xl border border-indigo-400/30 transition-all backdrop-blur-sm cursor-pointer text-base"
            >
              Load Demo Study Plan
            </button>
          </div>
        </div>
      </div>

      {/* Quick Access Hub Cards */}
      {onNavigateTab && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Essential JEE Prep Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TiltCard3D>
              <div
                onClick={() => onNavigateTab('formulas')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3 group h-full flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Formula Cheat Sheet</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Quick-reference core formulas across Physics, Chemistry, and Math with instant copy, LaTeX, and live calculators.
                  </p>
                </div>
              </div>
            </TiltCard3D>

            <TiltCard3D>
              <div
                onClick={() => onNavigateTab('shortcuts')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3 group h-full flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>JEE Shortcuts & Hacks</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Save 3+ minutes per numerical with verified shortcuts like King's rule, symmetry cube networks, and spin-only moments.
                  </p>
                </div>
              </div>
            </TiltCard3D>

            <TiltCard3D>
              <div
                onClick={() => onNavigateTab('imptopics')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3 group h-full flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <Target className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Important Topics Matrix</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    10-year JEE analysis ranking Tier 1 must-do chapters and quick-win topics to hit 99+ percentile.
                  </p>
                </div>
              </div>
            </TiltCard3D>
          </div>
        </div>
      )}

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Smart Weighting Engine</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Automatically allocates 50% more study blocks to your tagged weak subjects while maintaining your strong topics.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Spaced Repetition & Mocks</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Weaves in weekly spaced repetition revision days and reserves the final 15% of days for full mock tests and error-log reviews.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Print, PDF & Calendar Sync</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Export your schedule instantly to Google/Apple Calendar (.ics), download as CSV, or print a clean ink-friendly study planner.
          </p>
        </div>
      </div>
    </div>
  );
};
