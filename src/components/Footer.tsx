import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  MessageSquare,
  HelpCircle,
  FileQuestion,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Send,
  ArrowUp,
  BookOpen,
  Target,
  Zap,
  Award,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { NavigationTab } from '../types';

interface FooterProps {
  onNavigateTab: (tab: NavigationTab) => void;
  onOpenQueryModal: () => void;
  onOpenAITutor: () => void;
}

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: 'How does the AI Doubt Tutor resolve complex JEE numericals?',
    a: 'The AI Tutor analyzes your question (text or uploaded question screenshot) and provides a rigorous, step-by-step master derivation. It highlights governing formulas in clean math notation, explains why common student traps fail, and provides a 1-sentence revision takeaway.',
  },
  {
    q: 'Are formulas, shortcuts, and mock tests aligned with the latest JEE 2027 syllabus?',
    a: 'Yes. All formulas, shortcuts, and topic weightages are verified against the latest NTA JEE Main and IIT JEE Advanced syllabi. Topics excluded by NTA (such as rolling friction with slipping or potentiometer) are flagged, while high-frequency repeat topics like King’s rule, coordination complexes, and rotational inertia are given top priority.',
  },
  {
    q: 'How does the custom AI Mock Test scale difficulty for weak topics?',
    a: 'When you select your weak chapters (e.g., Rotation, Calculus, Thermodynamics), our AI Mock engine generates an adaptive test. You can choose "Adaptive Ramp" (Easy → Medium → Hard) or "Exam Sprint" (balanced 40% Easy, 40% Medium, 20% Hard) with instant post-test readiness diagnostics.',
  },
  {
    q: 'Can I export or print my revision schedule and formula cheat sheets?',
    a: 'Absolutely! You can export your customized daily schedule to Apple/Google Calendar (.ics), download your tasks as CSV, or use the 1-click Print feature on the Formula Cheat Sheet to produce clean, ink-friendly revision handouts for your study desk.',
  },
  {
    q: 'What should I do if I have queries about a mock question or need guidance?',
    a: 'Click the "Have Queries / Doubts?" button right here in the footer or top navigation. You can submit a query ticket directly to our JEE mentors, ask the instant 24/7 AI tutor, or start a thread in the Student Discussion Hub.',
  },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigateTab,
  onOpenQueryModal,
  onOpenAITutor,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Banner: "Have Any Queries or Doubts?" */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white p-8 md:p-12 shadow-xl border border-indigo-800/50">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute left-0 bottom-0 -translate-x-8 translate-y-8 w-72 h-72 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
                <span>24/7 Student Academic Support & Doubt Resolution</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                Got Doubts or Any Queries? We’ve Got You Covered.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Never stay stuck on a tricky numerical or conceptual hurdle. Clear doubts instantly with our AI Master Tutor,
                collaborate with fellow JEE aspirants, or submit a support ticket to our academic team.
              </p>
            </div>

            {/* 2 Action Pathways */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div
                onClick={onOpenAITutor}
                className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl p-6 transition-all cursor-pointer space-y-3 group backdrop-blur-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white flex items-center justify-between">
                  <span>Ask AI Doubt Tutor</span>
                  <span className="text-xs text-indigo-300 font-semibold">Instant (0s)</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  24/7 step-by-step derivations, formula callouts, and photo numerical uploads with saved chat memory.
                </p>
              </div>

              <div
                onClick={onOpenQueryModal}
                className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl p-6 transition-all cursor-pointer space-y-3 group backdrop-blur-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                  <FileQuestion className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white flex items-center justify-between">
                  <span>Submit Support Ticket</span>
                  <span className="text-xs text-emerald-300 font-semibold">Tracked</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Log academic questions, mock test corrections, or syllabus queries directly with our JEE mentors.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Student FAQs Accordion */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Frequently Asked Student Questions
              </h3>
              <p className="text-xs text-slate-500">
                Common queries regarding mock tests, syllabus, formulas, and mentor support.
              </p>
            </div>
            <button
              onClick={onOpenQueryModal}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1 cursor-pointer self-start sm:self-auto"
            >
              <span>Have a different question? Submit a ticket</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="py-3.5">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between text-left cursor-pointer group"
                  >
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {faq.q}
                    </span>
                    <span className="p-1 rounded-lg text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed pr-6 animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Directory Navigation Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Brand Info */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                ExamFlow
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Complete JEE Main & Advanced ecosystem with deterministic study scheduling, formula shortcuts, 10-year weightage, and AI tutoring.
            </p>
          </div>

          {/* Study Tools */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Core Prep Tools
            </h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button
                  onClick={() => onNavigateTab('roadmap')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  Personalized Roadmap
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('mock')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  Full Mock Exam Center
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('formulas')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  Formula Cheat Sheet
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('shortcuts')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  JEE Formula & Shortcuts
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('imptopics')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  10-Yr High Yield Topics
                </button>
              </li>
            </ul>
          </div>

          {/* Community & Tutoring */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Doubt Help & Practice
            </h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button
                  onClick={onOpenAITutor}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer flex items-center space-x-1"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>24/7 AI Doubt Tutor</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('materials')}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                >
                  Study Materials & PDFs
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenQueryModal}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-semibold"
                >
                  <FileQuestion className="w-3 h-3" />
                  <span>Submit Doubt Ticket</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Academic & Ethics */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Academic & Standards
            </h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li className="flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>JEE 2027 Syllabus Alignment</span>
              </li>
              <li>
                <span className="text-slate-500">Student Academic Honor Code</span>
              </li>
              <li>
                <span className="text-slate-500">Educational Fair Use Guidelines</span>
              </li>
              <li>
                <span className="text-slate-500">Privacy & Data Security</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright, Disclaimer & Scroll-to-Top Strip */}
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                © 2026–2027 ExamFlow Ecosystem. All rights reserved.
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Designed & built for IIT JEE Main & Advanced engineering aspirants with deterministic precision.
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={onOpenQueryModal}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Any Queries / Doubt?
              </button>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <button
                onClick={scrollToTop}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold transition-all cursor-pointer"
                title="Scroll back to top"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Trademark & Fair Use Legal Disclaimer */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
            <strong className="text-slate-600 dark:text-slate-400">Academic Disclaimer: </strong>
            JEE (Joint Entrance Examination) is a registered trademark of the National Testing Agency (NTA) and the Indian Institutes of Technology (IITs).
            ExamFlow is an independent educational prep platform developed to empower student revision and deterministic exam planning.
            All mock tests, syllabus breakdowns, and formula references are curated strictly under fair use educational standards.
          </div>
        </div>
      </div>
    </footer>
  );
};
