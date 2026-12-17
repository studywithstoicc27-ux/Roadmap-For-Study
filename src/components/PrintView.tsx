import React from 'react';
import { StudyRoadmap } from '../types';
import { GraduationCap, Printer, X } from 'lucide-react';

interface PrintViewProps {
  roadmap: StudyRoadmap;
  onClose: () => void;
}

export const PrintView: React.FC<PrintViewProps> = ({ roadmap, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-8 space-y-8 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between print:hidden border-b pb-4">
          <h2 className="text-xl font-bold">Printable Study Planner Mode</h2>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print Now</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 font-bold">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="space-y-6 print:space-y-4 font-sans text-sm">
          <div className="border-b-2 border-slate-900 dark:border-white pb-4 space-y-1">
            <div className="flex items-center space-x-2 text-indigo-600 font-bold text-xs">
              <GraduationCap className="w-5 h-5" />
              <span>EXAMFLOW STUDY ROADMAP PLANNER</span>
            </div>
            <h1 className="text-2xl font-extrabold">{roadmap.examName}</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">Target Date: {roadmap.examDate} · Daily Target: {roadmap.dailyHours} Hours · Strategy: {roadmap.studyStyle}</p>
          </div>

          <table className="w-full border-collapse border border-slate-300 dark:border-slate-700 text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-left w-16">Day</th>
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-left w-24">Date</th>
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-left w-32">Subject</th>
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-left">Chapter / Task</th>
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-center w-24">Type</th>
                <th className="border border-slate-300 dark:border-slate-700 p-2 text-center w-16">Done</th>
              </tr>
            </thead>
            <tbody>
              {roadmap.tasks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="border border-slate-300 dark:border-slate-700 p-2 font-bold">Day {t.dayNumber}</td>
                  <td className="border border-slate-300 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-400">{t.dateStr}</td>
                  <td className="border border-slate-300 dark:border-slate-700 p-2 font-semibold">{t.subjectName}</td>
                  <td className="border border-slate-300 dark:border-slate-700 p-2">{t.chapterTitle}</td>
                  <td className="border border-slate-300 dark:border-slate-700 p-2 text-center text-slate-500">{t.taskType}</td>
                  <td className="border border-slate-300 dark:border-slate-700 p-2 text-center">
                    <span className="inline-block w-4 h-4 border-2 border-slate-400 rounded"></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
