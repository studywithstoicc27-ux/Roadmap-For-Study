import React, { useState, useEffect } from 'react';
import { Navbar, ThemePalette } from './components/Navbar';
import { HeroLanding } from './components/HeroLanding';
import { OnboardingWizard } from './components/OnboardingWizard';
import { DashboardView } from './components/DashboardView';
import { MockExamCenter } from './components/MockExamCenter';
import { PomodoroModal } from './components/PomodoroModal';
import { PrintView } from './components/PrintView';
import { ShortcutsVault } from './components/ShortcutsVault';
import { ImportantTopicsView } from './components/ImportantTopicsView';
import { StudyMaterialsView } from './components/StudyMaterialsView';
import { FormulaCheatSheetView } from './components/FormulaCheatSheetView';
import { Footer } from './components/Footer';
import { StudentQueryModal } from './components/StudentQueryModal';
import { ThreeCanvasBackground } from './components/ThreeCanvasBackground';
import { AIBotWidget } from './components/AIBotWidget';
import { StudyRoadmap, UserStats, ExamAttempt, NavigationTab } from './types';
import {
  loadRoadmapFromStorage,
  saveRoadmapToStorage,
  loadStatsFromStorage,
  saveStatsToStorage,
  loadAttemptsFromStorage,
  saveAttemptsToStorage,
  createDemoRoadmap,
} from './lib/storage';

export function App() {
  const [roadmap, setRoadmap] = useState<StudyRoadmap | null>(() => loadRoadmapFromStorage());
  const [stats, setStats] = useState<UserStats>(() => loadStatsFromStorage());
  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => loadAttemptsFromStorage());

  const [activeTab, setActiveTab] = useState<NavigationTab>('roadmap');
  const [showWizard, setShowWizard] = useState(false);
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [showQueryModal, setShowQueryModal] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('examflow_dark');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return true;
  });

  const [themePalette, setThemePalette] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem('examflow_theme_palette');
      if (saved && ['indigo', 'emerald', 'amber', 'rose', 'slate'].includes(saved)) {
        return saved as ThemePalette;
      }
    } catch {}
    return 'indigo';
  });

  const [threeDEnabled, setThreeDEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('examflow_3d_enabled');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return true;
  });

  useEffect(() => {
    localStorage.setItem('examflow_dark', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('examflow_theme_palette', themePalette);
    } catch {}
  }, [themePalette]);

  useEffect(() => {
    try {
      localStorage.setItem('examflow_3d_enabled', JSON.stringify(threeDEnabled));
    } catch {}
  }, [threeDEnabled]);

  useEffect(() => {
    if (roadmap) {
      saveRoadmapToStorage(roadmap);
      const completedTasks = roadmap.tasks.filter((t) => t.completed);
      const completedCount = completedTasks.length;
      const totalCount = roadmap.tasks.length;
      const totalMins = completedTasks.reduce((acc, t) => acc + (t.durationMins || 60), 0);
      const totalHours = Math.round((totalMins / 60) * 10) / 10;
      const streak = completedCount > 0 ? 1 : 0;

      const updatedStats = {
        ...stats,
        streakDays: streak,
        totalHoursStudied: totalHours,
        tasksCompleted: completedCount,
        totalTasks: totalCount,
      };
      setStats(updatedStats);
      saveStatsToStorage(updatedStats);
    }
  }, [roadmap]);

  // Automatically reset scroll to top on any tab switch or wizard view transition
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab, showWizard]);

  const handleNavigateTab = (tab: NavigationTab) => {
    setActiveTab(tab);
    setShowWizard(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleOpenWizard = () => {
    setShowWizard(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleLoadDemo = () => {
    const demo = createDemoRoadmap();
    setRoadmap(demo);
    setShowWizard(false);
    setActiveTab('roadmap');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleCompleteAttempt = (attempt: ExamAttempt) => {
    setAttempts((prev) => {
      const updated = [attempt, ...prev].slice(0, 30);
      saveAttemptsToStorage(updated);
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] transition-colors relative selection:bg-indigo-500 selection:text-white">
      {/* 3D Interactive Spatial Scrolling Background */}
      <ThreeCanvasBackground
        enabled={threeDEnabled}
        themeColor={themePalette}
        darkMode={darkMode}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          roadmap={roadmap}
          activeTab={activeTab}
          setActiveTab={handleNavigateTab}
          onOpenWizard={handleOpenWizard}
          onLoadDemo={handleLoadDemo}
          onOpenPomodoro={() => setShowPomodoro(true)}
          onPrint={() => setShowPrint(true)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          themePalette={themePalette}
          setThemePalette={setThemePalette}
          threeDEnabled={threeDEnabled}
          setThreeDEnabled={setThreeDEnabled}
          onOpenQueryModal={() => setShowQueryModal(true)}
        />

        <main className="flex-1">
          {showWizard ? (
            <OnboardingWizard
              onComplete={(newRoadmap) => {
                setRoadmap(newRoadmap);
                setShowWizard(false);
                setActiveTab('roadmap');
              }}
              onCancel={roadmap ? () => setShowWizard(false) : undefined}
            />
          ) : activeTab === 'formulas' ? (
            <FormulaCheatSheetView />
          ) : activeTab === 'shortcuts' ? (
            <ShortcutsVault />
          ) : activeTab === 'imptopics' ? (
            <ImportantTopicsView />
          ) : activeTab === 'materials' ? (
            <StudyMaterialsView subjects={roadmap?.subjects} />
          ) : activeTab === 'mock' ? (
            <MockExamCenter
              roadmap={roadmap}
              attempts={attempts}
              onCompleteAttempt={handleCompleteAttempt}
            />
          ) : !roadmap ? (
            <HeroLanding
              onStartWizard={handleOpenWizard}
              onLoadDemo={handleLoadDemo}
              onNavigateTab={handleNavigateTab}
            />
          ) : (
            <DashboardView
              roadmap={roadmap}
              stats={stats}
              onUpdateRoadmap={(newRoadmap) => setRoadmap(newRoadmap)}
              onOpenPomodoro={() => setShowPomodoro(true)}
              onPrint={() => setShowPrint(true)}
              onOpenWizard={handleOpenWizard}
            />
          )}
        </main>

        <Footer
          onNavigateTab={handleNavigateTab}
          onOpenQueryModal={() => setShowQueryModal(true)}
          onOpenAITutor={() => window.dispatchEvent(new CustomEvent('open-ai-tutor'))}
        />

        {showPomodoro && <PomodoroModal onClose={() => setShowPomodoro(false)} />}
        {showPrint && roadmap && <PrintView roadmap={roadmap} onClose={() => setShowPrint(false)} />}
        <StudentQueryModal
          isOpen={showQueryModal}
          onClose={() => setShowQueryModal(false)}
          onOpenAITutor={() => window.dispatchEvent(new CustomEvent('open-ai-tutor'))}
        />
        <AIBotWidget subjects={roadmap?.subjects} />
      </div>
    </div>
  );
}

export default App;
