import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  Printer,
  Sun,
  Moon,
  Calendar,
  BookOpen,
  Zap,
  Target,
  MessageSquare,
  Box,
  Palette,
  Check,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { StudyRoadmap, NavigationTab } from '../types';

export type ThemePalette = 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';

export const THEME_CONFIGS: Record<ThemePalette, { name: string; hex: string; accentClass: string; bgSoft: string }> = {
  indigo: {
    name: 'Cosmic Indigo',
    hex: '#6366f1',
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    bgSoft: 'bg-indigo-50 dark:bg-indigo-950/60',
  },
  emerald: {
    name: 'Academic Emerald',
    hex: '#10b981',
    accentClass: 'text-emerald-600 dark:text-emerald-400',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-950/60',
  },
  amber: {
    name: 'Solar Amber',
    hex: '#f59e0b',
    accentClass: 'text-amber-600 dark:text-amber-400',
    bgSoft: 'bg-amber-50 dark:bg-amber-950/60',
  },
  rose: {
    name: 'Ruby Sprint',
    hex: '#f43f5e',
    accentClass: 'text-rose-600 dark:text-rose-400',
    bgSoft: 'bg-rose-50 dark:bg-rose-950/60',
  },
  slate: {
    name: 'Minimal Slate',
    hex: '#64748b',
    accentClass: 'text-slate-600 dark:text-slate-400',
    bgSoft: 'bg-slate-100 dark:bg-slate-800',
  },
};

interface NavbarProps {
  roadmap: StudyRoadmap | null;
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onOpenWizard: () => void;
  onLoadDemo: () => void;
  onOpenPomodoro: () => void;
  onPrint: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  themePalette: ThemePalette;
  setThemePalette: (val: ThemePalette) => void;
  threeDEnabled: boolean;
  setThreeDEnabled: (val: boolean) => void;
  onOpenQueryModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  roadmap,
  activeTab,
  setActiveTab,
  onOpenWizard,
  onLoadDemo,
  onOpenPomodoro,
  onPrint,
  darkMode,
  setDarkMode,
  themePalette,
  setThemePalette,
  threeDEnabled,
  setThreeDEnabled,
  onOpenQueryModal,
}) => {
  const [showPaletteMenu, setShowPaletteMenu] = useState(false);

  const getPrimaryBtnColor = () => {
    switch (themePalette) {
      case 'emerald':
        return 'bg-emerald-600 hover:bg-emerald-700';
      case 'amber':
        return 'bg-amber-600 hover:bg-amber-700';
      case 'rose':
        return 'bg-rose-600 hover:bg-rose-700';
      case 'slate':
        return 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600';
      default:
        return 'bg-indigo-600 hover:bg-indigo-700';
    }
  };

  const navItemClass = (tab: typeof activeTab) => {
    const isActive = activeTab === tab;
    if (isActive) {
      return `${getPrimaryBtnColor()} text-white shadow-xs`;
    }
    return 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Wordmark */}
          <div
            className="flex items-center space-x-2.5 cursor-pointer shrink-0"
            onClick={() => setActiveTab('roadmap')}
          >
            <div className={`w-9 h-9 rounded-xl ${getPrimaryBtnColor()} flex items-center justify-center text-white shadow-sm`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                ExamFlow
              </span>
              <span className="hidden sm:inline-block ml-1.5 px-2 py-0.5 text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md">
                JEE 2027
              </span>
            </div>
          </div>

          {/* Center Navigation Tabs (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('roadmap')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${navItemClass('roadmap')}`}
            >
              {roadmap ? 'Roadmap' : 'Home'}
            </button>
            <button
              onClick={() => setActiveTab('mock')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${navItemClass('mock')}`}
            >
              Mock Tests
            </button>
            <button
              onClick={() => setActiveTab('formulas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${navItemClass('formulas')}`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Formula Sheet</span>
            </button>
            <button
              onClick={() => setActiveTab('shortcuts')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${navItemClass('shortcuts')}`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>JEE Shortcuts</span>
            </button>
            <button
              onClick={() => setActiveTab('imptopics')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${navItemClass('imptopics')}`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Imp Topics</span>
            </button>
            <button
              onClick={() => setActiveTab('materials')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${navItemClass('materials')}`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>PDF Library</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {!roadmap ? (
              <button
                onClick={onLoadDemo}
                className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
              >
                Load Demo Plan
              </button>
            ) : (
              <>
                <button
                  onClick={onOpenPomodoro}
                  className="hidden xl:flex items-center space-x-1 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
                  title="Focus Pomodoro Timer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Timer</span>
                </button>
                <button
                  onClick={onPrint}
                  className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
                  title="Print Study Schedule"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onOpenWizard}
                  className={`hidden sm:flex items-center space-x-1 px-3 py-1.5 ${getPrimaryBtnColor()} text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>New Plan</span>
                </button>
              </>
            )}

            {/* Help / Any Queries Doubts Button */}
            {onOpenQueryModal && (
              <button
                onClick={onOpenQueryModal}
                className="flex items-center space-x-1 px-2.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border border-indigo-200/60 dark:border-indigo-800/60"
                title="Have Any Queries or Doubts?"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Doubts?</span>
              </button>
            )}

            {/* 3D Visual Depth Toggle */}
            <button
              onClick={() => setThreeDEnabled(!threeDEnabled)}
              className={`p-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1 ${
                threeDEnabled
                  ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title={threeDEnabled ? '3D Spatial Depth: Active (Click to pause)' : '3D Spatial Depth: Paused (Click to activate)'}
            >
              <Box className="w-4 h-4" />
              <span className="hidden md:inline text-[11px]">{threeDEnabled ? '3D' : '2D'}</span>
            </button>

            {/* Palette Switcher Button */}
            <div className="relative">
              <button
                onClick={() => setShowPaletteMenu(!showPaletteMenu)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="Change Theme Color Palette"
              >
                <Palette className="w-4 h-4" />
              </button>

              {showPaletteMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 shadow-xl z-50 space-y-1">
                  <p className="px-2.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Color Palette
                  </p>
                  {(Object.keys(THEME_CONFIGS) as ThemePalette[]).map((pal) => {
                    const cfg = THEME_CONFIGS[pal];
                    const isSelected = themePalette === pal;
                    return (
                      <button
                        key={pal}
                        onClick={() => {
                          setThemePalette(pal);
                          setShowPaletteMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: cfg.hex }}
                          />
                          <span>{cfg.name}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-500" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Strip */}
        <div className="lg:hidden flex items-center space-x-1.5 pb-2.5 overflow-x-auto text-xs font-bold scrollbar-none">
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer ${navItemClass('roadmap')}`}
          >
            {roadmap ? 'Roadmap' : 'Home'}
          </button>
          <button
            onClick={() => setActiveTab('mock')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer ${navItemClass('mock')}`}
          >
            Mock Tests
          </button>
          <button
            onClick={() => setActiveTab('formulas')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer flex items-center space-x-1 ${navItemClass('formulas')}`}
          >
            <FileText className="w-3 h-3" />
            <span>Formulas</span>
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer flex items-center space-x-1 ${navItemClass('shortcuts')}`}
          >
            <Zap className="w-3 h-3" />
            <span>Shortcuts</span>
          </button>
          <button
            onClick={() => setActiveTab('imptopics')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer flex items-center space-x-1 ${navItemClass('imptopics')}`}
          >
            <Target className="w-3 h-3" />
            <span>Imp Topics</span>
          </button>
          <button
            onClick={() => setActiveTab('materials')}
            className={`px-3 py-1.5 rounded-lg shrink-0 cursor-pointer flex items-center space-x-1 ${navItemClass('materials')}`}
          >
            <BookOpen className="w-3 h-3" />
            <span>PDFs</span>
          </button>
        </div>
      </div>
    </header>
  );
};
