import React, { useState, useMemo } from 'react';
import {
  Zap,
  Search,
  BookOpen,
  Clock,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  Calculator,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { JEE_SHORTCUTS, JEEShortcut } from '../data/jeeShortcuts';
import { TiltCard3D } from './TiltCard3D';

export const ShortcutsVault: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<'All' | 'Physics' | 'Chemistry' | 'Mathematics'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Bookmarked shortcuts in localStorage
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('examflow_bookmarked_shortcuts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('examflow_bookmarked_shortcuts', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleCopy = (shortcut: JEEShortcut) => {
    const text = `${shortcut.title} (${shortcut.subject} - ${shortcut.topic})\nFormula/Rule: ${shortcut.formulaOrRule}\nTakeaway: ${shortcut.keyTakeaway}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(shortcut.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const filteredShortcuts = useMemo(() => {
    return JEE_SHORTCUTS.filter((s) => {
      const matchSubject = selectedSubject === 'All' || s.subject === selectedSubject;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.topic.toLowerCase().includes(q) ||
        s.formulaOrRule.toLowerCase().includes(q) ||
        s.explanation.toLowerCase().includes(q);
      return matchSubject && matchQuery;
    });
  }, [selectedSubject, searchQuery]);

  // Interactive Live Calculator Tool for Quick Practice
  const [calcType, setCalcType] = useState<'cube' | 'rolling' | 'debroglie' | 'magnetic'>('cube');
  const [cubeR, setCubeR] = useState<number>(6);
  const [rollingShape, setRollingShape] = useState<'solid_sphere' | 'disc' | 'hollow_sphere' | 'ring'>('solid_sphere');
  const [rollingAngle, setRollingAngle] = useState<number>(30);
  const [voltageV, setVoltageV] = useState<number>(100);
  const [unpairedN, setUnpairedN] = useState<number>(3);

  // Derived calculations
  const cubeRes = {
    body: ((5 / 6) * cubeR).toFixed(2),
    face: ((3 / 4) * cubeR).toFixed(2),
    edge: ((7 / 12) * cubeR).toFixed(2),
  };

  const rollingK2R2 =
    rollingShape === 'solid_sphere' ? 2 / 5 : rollingShape === 'disc' ? 1 / 2 : rollingShape === 'hollow_sphere' ? 2 / 3 : 1;
  const rollingAcc = ((9.8 * Math.sin((rollingAngle * Math.PI) / 180)) / (1 + rollingK2R2)).toFixed(2);

  const lambdaE = (12.27 / Math.sqrt(Math.max(1, voltageV))).toFixed(3);
  const magMoment = Math.sqrt(unpairedN * (unpairedN + 2)).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
          <Zap className="w-6 h-6" />
          <span className="text-xs font-bold uppercase tracking-wider">Speed & Accuracy Booster</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          JEE Shortcuts & Formula Hacks Vault
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm max-w-3xl leading-relaxed">
          High-yield quick-solve formulas, symmetry shortcuts, and 10-second tricks curated for JEE Main & JEE Advanced.
          Turn 4-minute manual derivations into instant answers.
        </p>
      </div>

      {/* Interactive Quick Solver Widget */}
      <div className="p-6 bg-gradient-to-r from-indigo-900/90 to-slate-900 text-white rounded-3xl border border-indigo-700/50 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-800/80 pb-4">
          <div className="flex items-center space-x-2.5">
            <Calculator className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold">Interactive JEE Formula Quick-Calculator</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-800/90 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setCalcType('cube')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                calcType === 'cube' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Cube Resistor
            </button>
            <button
              onClick={() => setCalcType('rolling')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                calcType === 'rolling' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Rolling Incline
            </button>
            <button
              onClick={() => setCalcType('debroglie')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                calcType === 'debroglie' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              de Broglie λ
            </button>
            <button
              onClick={() => setCalcType('magnetic')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                calcType === 'magnetic' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Spin Magnetic μ
            </button>
          </div>
        </div>

        {calcType === 'cube' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div>
              <label className="text-xs text-indigo-200 block mb-1 font-semibold">Single Resistor Value (R in Ω):</label>
              <input
                type="number"
                min="1"
                max="1000"
                value={cubeR}
                onChange={(e) => setCubeR(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-indigo-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Body Diagonal (5/6 R)</span>
              <span className="text-xl font-extrabold text-indigo-300 tabular-nums">{cubeRes.body} Ω</span>
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Face Diagonal (3/4 R)</span>
              <span className="text-xl font-extrabold text-indigo-300 tabular-nums">{cubeRes.face} Ω</span>
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Single Edge (7/12 R)</span>
              <span className="text-xl font-extrabold text-indigo-300 tabular-nums">{cubeRes.edge} Ω</span>
            </div>
          </div>
        )}

        {calcType === 'rolling' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div>
              <label className="text-xs text-indigo-200 block mb-1 font-semibold">Body Geometry:</label>
              <select
                value={rollingShape}
                onChange={(e) => setRollingShape(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-indigo-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="solid_sphere">Solid Sphere (K²/R² = 2/5)</option>
                <option value="disc">Solid Cylinder / Disc (K²/R² = 1/2)</option>
                <option value="hollow_sphere">Hollow Sphere (K²/R² = 2/3)</option>
                <option value="ring">Ring / Thin Hoop (K²/R² = 1)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-indigo-200 block mb-1 font-semibold">Incline Angle (θ degrees):</label>
              <input
                type="number"
                min="5"
                max="85"
                value={rollingAngle}
                onChange={(e) => setRollingAngle(Number(e.target.value) || 30)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-indigo-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Rolling Acceleration (a = g sinθ / (1 + K²/R²))</span>
              <span className="text-2xl font-extrabold text-emerald-400 tabular-nums">{rollingAcc} m/s²</span>
            </div>
          </div>
        )}

        {calcType === 'debroglie' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="text-xs text-indigo-200 block mb-1 font-semibold">Accelerating Potential (V in Volts):</label>
              <input
                type="number"
                min="1"
                max="100000"
                value={voltageV}
                onChange={(e) => setVoltageV(Number(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-indigo-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Electron de Broglie Wavelength (λ = 12.27 / √V)</span>
              <span className="text-2xl font-extrabold text-amber-300 tabular-nums">{lambdaE} Å</span>
              <span className="text-xs text-slate-400 block mt-0.5">({(Number(lambdaE) / 10).toFixed(4)} nm)</span>
            </div>
          </div>
        )}

        {calcType === 'magnetic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="text-xs text-indigo-200 block mb-1 font-semibold">Number of Unpaired Electrons (n):</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setUnpairedN(n)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      unpairedN === n ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 bg-slate-800/60 rounded-2xl border border-indigo-800/60 text-center">
              <span className="text-xs text-slate-400 block">Spin-Only Magnetic Moment (μ = √(n(n+2)))</span>
              <span className="text-2xl font-extrabold text-rose-300 tabular-nums">{magMoment} BM</span>
              <span className="text-xs text-slate-400 block mt-0.5">Notice the integer {unpairedN}.xx matches n!</span>
            </div>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Subject segmented buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl w-full sm:w-auto">
          {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedSubject === sub
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search shortcut, topic, or formula..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Shortcuts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredShortcuts.map((shortcut) => {
          const isBookmarked = bookmarkedIds.includes(shortcut.id);
          const isCopied = copiedId === shortcut.id;
          const isExpanded = expandedId === shortcut.id;

          return (
            <TiltCard3D key={shortcut.id} className="h-full">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{shortcut.subject}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-600 dark:text-slate-400 truncate">{shortcut.topic}</span>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                        {shortcut.title}
                      </h3>
                    </div>
                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        onClick={() => toggleBookmark(shortcut.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title={isBookmarked ? 'Bookmarked' : 'Save to Pocket Revision'}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-amber-500 fill-amber-500" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleCopy(shortcut)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Copy Shortcut"
                      >
                        {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Formula Box */}
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-400 mb-1">Shortcut Formula / Rule:</p>
                    <p className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300 break-words leading-relaxed">
                      {shortcut.formulaOrRule}
                    </p>
                  </div>

                  {/* Time Saved Metric */}
                  <div className="flex items-center justify-between text-xs py-1 border-y border-slate-100 dark:border-slate-800 tabular-nums">
                    <div className="flex items-center space-x-1.5 text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Standard: {shortcut.standardMethodTime}</span>
                    </div>
                    <div className="flex items-center space-x-1 font-bold text-emerald-600 dark:text-emerald-400">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Shortcut: {shortcut.shortcutTime}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {shortcut.explanation}
                  </p>

                  {/* Expandable Example Walkthrough */}
                  {isExpanded && (
                    <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 space-y-2 text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">Example JEE Problem:</p>
                      <p className="text-slate-700 dark:text-slate-300 italic">{shortcut.exampleProblem.question}</p>
                      <p className="text-indigo-900 dark:text-indigo-200 font-semibold pt-1">
                        Quick Application: {shortcut.exampleProblem.quickSolution}
                      </p>
                      <div className="flex items-center space-x-2 pt-1 font-bold text-emerald-600 dark:text-emerald-400">
                        <span>Direct Answer:</span>
                        <span>{shortcut.exampleProblem.finalAnswer}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    💡 {shortcut.keyTakeaway}
                  </span>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : shortcut.id)}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>{isExpanded ? 'Hide Example' : 'See Example'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
};
