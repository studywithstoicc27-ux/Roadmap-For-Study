import React, { useState } from 'react';
import { Calendar, Clock, CheckCircle2, Circle, Flame, Award, Download, Upload, Printer, Sparkles, Filter, FileText } from 'lucide-react';
import { StudyRoadmap, UserStats, StudyTask } from '../types';
import { generateICS, generateCSV } from '../lib/scheduler';
import confetti from 'canvas-confetti';

interface DashboardViewProps {
  roadmap: StudyRoadmap;
  stats: UserStats;
  onUpdateRoadmap: (newRoadmap: StudyRoadmap) => void;
  onOpenPomodoro: () => void;
  onPrint: () => void;
  onOpenWizard: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  roadmap,
  stats,
  onUpdateRoadmap,
  onOpenPomodoro,
  onPrint,
  onOpenWizard,
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'weekly' | 'checklist'>('today');
  const [selectedDayFilter, setSelectedDayFilter] = useState<number>(1);

  const totalTasks = roadmap.tasks.length;
  const completedTasks = roadmap.tasks.filter(t => t.completed).length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate days remaining
  const examDateObj = new Date(roadmap.examDate);
  const todayObj = new Date();
  const daysRemaining = Math.max(0, Math.ceil((examDateObj.getTime() - todayObj.getTime()) / (1000 * 60 * 60 * 24)));

  const handleToggleTask = (taskId: string) => {
    const updated = roadmap.tasks.map(t => {
      if (t.id === taskId) {
        const nextState = !t.completed;
        if (nextState) {
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
        }
        return { ...t, completed: nextState };
      }
      return t;
    });
    onUpdateRoadmap({ ...roadmap, tasks: updated });
  };

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<string>('');

  const handleSaveNotes = (taskId: string) => {
    const updated = roadmap.tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, notes: noteInput };
      }
      return t;
    });
    onUpdateRoadmap({ ...roadmap, tasks: updated });
    setEditingTaskId(null);
  };

  const handleDownloadICS = () => {
    const icsContent = generateICS(roadmap);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${roadmap.examName.replace(/\s+/g, '_')}_Roadmap.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadCSV = () => {
    const csvContent = generateCSV(roadmap);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${roadmap.examName.replace(/\s+/g, '_')}_Roadmap.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadNotesTxt = () => {
    const tasksWithNotes = roadmap.tasks.filter(t => t.notes && t.notes.trim().length > 0);
    let content = `=========================================\n`;
    content += `EXAMFLOW - PERSONAL REVISION NOTES & FORMULAS\n`;
    content += `Exam: ${roadmap.examName}\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n`;
    content += `=========================================\n\n`;

    if (tasksWithNotes.length === 0) {
      content += `No personal notes or formula bookmarks added yet. Edit tasks in your roadmap to add notes!\n`;
    } else {
      tasksWithNotes.forEach((t, idx) => {
        content += `[${idx + 1}] Day ${t.dayNumber} (${t.dateStr}) - ${t.subjectName}\n`;
        content += `Chapter: ${t.chapterTitle} (${t.taskType})\n`;
        content += `Notes & Formulas:\n${t.notes}\n`;
        content += `-----------------------------------------\n\n`;
      });
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${roadmap.examName.replace(/\s+/g, '_')}_Revision_Notes.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter tasks for today's view (defaulting to Day 1 or earliest uncompleted day)
  const uncompletedDay = roadmap.tasks.find(t => !t.completed)?.dayNumber || 1;
  const activeDayTasks = roadmap.tasks.filter(t => t.dayNumber === (selectedDayFilter || uncompletedDay));

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* Top Analytics Bar */}
      <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-indigo-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Active Exam Plan: {roadmap.examName}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {daysRemaining} Days Until Exam ({roadmap.examDate})
          </h1>
          <p className="text-indigo-200 text-sm">
            Daily Capacity: {roadmap.dailyHours} hours/day · Strategy: {roadmap.studyStyle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleDownloadICS}
            className="px-4 py-2.5 bg-indigo-800/60 hover:bg-indigo-800 text-white font-semibold rounded-xl border border-indigo-400/30 text-xs transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export .ics</span>
          </button>
          <button
            onClick={handleDownloadCSV}
            className="px-4 py-2.5 bg-indigo-800/60 hover:bg-indigo-800 text-white font-semibold rounded-xl border border-indigo-400/30 text-xs transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-sm"
          >
            <FileText className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleDownloadNotesTxt}
            className="px-4 py-2.5 bg-indigo-800/60 hover:bg-indigo-800 text-white font-semibold rounded-xl border border-indigo-400/30 text-xs transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-sm"
          >
            <FileText className="w-4 h-4" />
            <span>Export Notes (.txt)</span>
          </button>
          <button
            onClick={onPrint}
            className="px-4 py-2.5 bg-white text-indigo-950 font-bold rounded-xl text-xs shadow-md hover:bg-indigo-50 transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {roadmap.aiSummary && (
        <div className="p-4 sm:p-5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 rounded-2xl flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="font-extrabold text-indigo-950 dark:text-indigo-200">
              AI Strategy Brief{roadmap.customGoal ? ` · Goal: ${roadmap.customGoal}` : ''}
            </p>
            <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed">{roadmap.aiSummary}</p>
          </div>
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Streak Days</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{stats.streakDays} Days</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Completion</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{completionPct}%</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tasks Done</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{completedTasks} / {totalTasks}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Hours Studied</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{stats.totalHoursStudied}h</p>
          </div>
        </div>
      </div>

      {/* Schedule View Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('today')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'today' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Today's Focus View
            </button>
            <button
              onClick={() => setActiveTab('weekly')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'weekly' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Day-by-Day Selector
            </button>
            <button
              onClick={() => setActiveTab('checklist')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'checklist' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Full Master Checklist ({totalTasks})
            </button>
          </div>

          <button
            onClick={onOpenPomodoro}
            className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 self-start sm:self-auto"
          >
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Open Pomodoro Timer</span>
          </button>
        </div>

        {/* Tab 1: Today's Focus View & Day Selector */}
        {(activeTab === 'today' || activeTab === 'weekly') && (
          <div className="space-y-6">
            {/* Day Selector Pills */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2">
              <span className="text-xs font-semibold text-slate-400 shrink-0">Jump to Day:</span>
              {Array.from({ length: Math.min(30, roadmap.remainingDays) }, (_, i) => i + 1).map((d) => {
                const isSelected = (selectedDayFilter || uncompletedDay) === d;
                return (
                  <button
                    key={d}
                    onClick={() => setSelectedDayFilter(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    Day {d}
                  </button>
                );
              })}
            </div>

            {/* Task Cards for Selected Day */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Day {selectedDayFilter || uncompletedDay} Schedule Tasks
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {activeDayTasks.filter(t => t.completed).length} of {activeDayTasks.length} Completed
                </span>
              </div>

              {activeDayTasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No tasks scheduled for this day.</div>
              ) : (
                activeDayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      task.completed
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                        : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start space-x-4 w-full">
                      <button
                        onClick={() => handleToggleTask(task.id)}
                        className="mt-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 cursor-pointer shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 fill-emerald-50 dark:fill-emerald-950" />
                        ) : (
                          <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>
                      <div className="space-y-2 w-full">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                              {task.subjectName}
                            </span>
                            <span className="text-xs text-slate-400">·</span>
                            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {task.taskType}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{task.durationMins} mins</span>
                          </span>
                        </div>
                        <h4 className={`font-bold text-base ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                          {task.chapterTitle}
                        </h4>

                        {/* Notes / Formulas Section */}
                        {editingTaskId === task.id ? (
                          <div className="space-y-2 pt-2">
                            <textarea
                              value={noteInput}
                              onChange={(e) => setNoteInput(e.target.value)}
                              placeholder="Add personal revision notes, formula bookmarks, or key takeaways..."
                              className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              rows={3}
                            />
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleSaveNotes(task.id)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs cursor-pointer"
                              >
                                Save Notes & Formulas
                              </button>
                              <button
                                onClick={() => setEditingTaskId(null)}
                                className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pt-1">
                            <p className="text-xs text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 flex-1">
                              <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">Revision Notes & Formulas:</span>
                              {task.notes || 'No notes added yet. Click edit to add formula bookmarks or revision takeaways.'}
                            </p>
                            <button
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setNoteInput(task.notes || '');
                              }}
                              className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 flex items-center space-x-1 self-start"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Edit Notes</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Full Master Checklist */}
        {activeTab === 'checklist' && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {roadmap.tasks.map((task) => (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  task.completed ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200' : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    className="text-indigo-600 dark:text-indigo-400 cursor-pointer shrink-0"
                  >
                    {task.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" /> : <Circle className="w-5 h-5 text-slate-300" />}
                  </button>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 mr-2">Day {task.dayNumber} ({task.dateStr})</span>
                    <span className={`text-sm font-bold ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      [{task.subjectName}] {task.chapterTitle}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 shrink-0">
                  {task.durationMins} mins
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
