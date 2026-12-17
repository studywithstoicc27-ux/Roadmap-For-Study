import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Copy,
  Check,
  Star,
  Printer,
  Sparkles,
  Calculator,
  BookOpen,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
  Filter,
  Layers,
  X,
  ExternalLink,
  Zap,
} from 'lucide-react';
import {
  FORMULA_CHEAT_SHEET,
  PHYSICAL_CONSTANTS,
  FormulaItem,
  PhysicalConstant,
} from '../data/formulaCheatSheet';
import { TiltCard3D } from './TiltCard3D';

export const FormulaCheatSheetView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<'All' | 'Physics' | 'Chemistry' | 'Mathematics' | 'Pinned'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [highYieldOnly, setHighYieldOnly] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('examflow_pinned_formulas');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'formula' | 'latex' | 'all' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showConstantsModal, setShowConstantsModal] = useState(false);
  const [showCalculatorModal, setShowCalculatorModal] = useState(false);

  // Active Interactive Calculator State
  const [calcTab, setCalcTab] = useState<'projectile' | 'debroglie' | 'quadratic' | 'nernst'>('projectile');

  // Projectile state
  const [projU, setProjU] = useState<number>(20);
  const [projTheta, setProjTheta] = useState<number>(45);

  // de Broglie state
  const [deBroglieV, setDeBroglieV] = useState<number>(100);

  // Quadratic state
  const [quadA, setQuadA] = useState<number>(1);
  const [quadB, setQuadB] = useState<number>(-5);
  const [quadC, setQuadC] = useState<number>(6);

  // Nernst state
  const [nernstE0, setNernstE0] = useState<number>(1.1);
  const [nernstN, setNernstN] = useState<number>(2);
  const [nernstQ, setNernstQ] = useState<number>(0.01);

  // Persist pinned formulas
  useEffect(() => {
    try {
      localStorage.setItem('examflow_pinned_formulas', JSON.stringify(pinnedIds));
    } catch {}
  }, [pinnedIds]);

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleCopy = async (id: string, text: string, type: 'formula' | 'latex') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setCopiedType(type);
      showToast(type === 'latex' ? 'LaTeX copied to clipboard!' : 'Formula copied to clipboard!');
      setTimeout(() => {
        setCopiedId(null);
        setCopiedType(null);
      }, 2000);
    } catch {
      showToast('Could not access clipboard');
    }
  };

  const handleCopyAllVisible = async () => {
    if (filteredFormulas.length === 0) return;
    const header = `# JEE Exam Formula Quick-Reference Cheat Sheet\nSubject: ${selectedSubject} | Category: ${selectedCategory} | Total Formulas: ${filteredFormulas.length}\nGenerated via ExamFlow\n\n`;
    const body = filteredFormulas
      .map(
        (f, idx) =>
          `${idx + 1}. [${f.subject.toUpperCase()} - ${f.category}] ${f.name}\n` +
          `   Formula: ${f.formulaDisplay}\n` +
          `   LaTeX: ${f.latex}\n` +
          (f.examTip ? `   Exam Tip: ${f.examTip}\n` : '') +
          `   Variables: ${f.variables.map((v) => `${v.symbol} = ${v.meaning}`).join('; ')}\n`
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(header + body);
      setCopiedType('all');
      showToast(`Copied all ${filteredFormulas.length} formulas to clipboard!`);
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      showToast('Could not access clipboard');
    }
  };

  // Derive categories available for selected subject
  const availableCategories = useMemo(() => {
    const list = FORMULA_CHEAT_SHEET.filter((f) => {
      if (selectedSubject === 'All') return true;
      if (selectedSubject === 'Pinned') return pinnedIds.includes(f.id);
      return f.subject === selectedSubject;
    }).map((f) => f.category);
    return ['All', ...Array.from(new Set(list))];
  }, [selectedSubject, pinnedIds]);

  // Filter formulas
  const filteredFormulas = useMemo(() => {
    return FORMULA_CHEAT_SHEET.filter((f) => {
      // Subject filter
      if (selectedSubject === 'Pinned') {
        if (!pinnedIds.includes(f.id)) return false;
      } else if (selectedSubject !== 'All' && f.subject !== selectedSubject) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'All' && f.category !== selectedCategory) {
        return false;
      }

      // High Yield filter
      if (highYieldOnly && !f.highFrequency) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = f.name.toLowerCase().includes(query);
        const matchesSubject = f.subject.toLowerCase().includes(query);
        const matchesCategory = f.category.toLowerCase().includes(query);
        const matchesFormula = f.formulaDisplay.toLowerCase().includes(query);
        const matchesLatex = f.latex.toLowerCase().includes(query);
        const matchesDescription = f.description.toLowerCase().includes(query);
        const matchesExamTip = f.examTip ? f.examTip.toLowerCase().includes(query) : false;
        const matchesVariables = f.variables.some(
          (v) => v.symbol.toLowerCase().includes(query) || v.meaning.toLowerCase().includes(query)
        );

        return (
          matchesName ||
          matchesSubject ||
          matchesCategory ||
          matchesFormula ||
          matchesLatex ||
          matchesDescription ||
          matchesExamTip ||
          matchesVariables
        );
      }

      return true;
    });
  }, [selectedSubject, selectedCategory, highYieldOnly, searchQuery, pinnedIds]);

  // Dynamic calculator computations
  const projectileResults = useMemo(() => {
    const rad = (projTheta * Math.PI) / 180;
    const g = 9.8;
    const time = (2 * projU * Math.sin(rad)) / g;
    const maxH = (projU * projU * Math.sin(rad) * Math.sin(rad)) / (2 * g);
    const range = (projU * projU * Math.sin(2 * rad)) / g;
    return {
      time: time.toFixed(2),
      maxH: maxH.toFixed(2),
      range: range.toFixed(2),
    };
  }, [projU, projTheta]);

  const deBroglieResults = useMemo(() => {
    if (deBroglieV <= 0) return { lambdaNm: '0.00', lambdaA: '0.00' };
    const lambdaNm = 1.227 / Math.sqrt(deBroglieV);
    const lambdaA = lambdaNm * 10;
    return {
      lambdaNm: lambdaNm.toFixed(3),
      lambdaA: lambdaA.toFixed(2),
    };
  }, [deBroglieV]);

  const quadraticResults = useMemo(() => {
    const a = quadA;
    const b = quadB;
    const c = quadC;
    if (a === 0) return { d: 0, nature: 'Linear Equation (a = 0)', root1: (-c / b).toFixed(2), root2: 'N/A', sum: 'N/A', prod: 'N/A' };
    const D = b * b - 4 * a * c;
    let nature = '';
    let root1 = '';
    let root2 = '';
    if (D > 0) {
      nature = 'Real and Distinct';
      root1 = ((-b + Math.sqrt(D)) / (2 * a)).toFixed(3);
      root2 = ((-b - Math.sqrt(D)) / (2 * a)).toFixed(3);
    } else if (D === 0) {
      nature = 'Real and Equal';
      root1 = (-b / (2 * a)).toFixed(3);
      root2 = root1;
    } else {
      nature = 'Complex Conjugate Roots';
      const real = (-b / (2 * a)).toFixed(3);
      const imag = (Math.sqrt(-D) / (2 * Math.abs(a))).toFixed(3);
      root1 = `${real} + ${imag}i`;
      root2 = `${real} - ${imag}i`;
    }
    return {
      d: D,
      nature,
      root1,
      root2,
      sum: (-b / a).toFixed(3),
      prod: (c / a).toFixed(3),
    };
  }, [quadA, quadB, quadC]);

  const nernstResults = useMemo(() => {
    if (nernstN <= 0 || nernstQ <= 0) return { eCell: '0.00', logQ: '0.00' };
    const logQ = Math.log10(nernstQ);
    const drop = (0.0591 / nernstN) * logQ;
    const eCell = nernstE0 - drop;
    return {
      eCell: eCell.toFixed(4),
      logQ: logQ.toFixed(2),
      drop: drop.toFixed(4),
    };
  }, [nernstE0, nernstN, nernstQ]);

  const getSubjectColorBadge = (subject: string) => {
    switch (subject) {
      case 'Physics':
        return 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Chemistry':
        return 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Mathematics':
        return 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-2 text-sm font-bold border border-slate-700 dark:border-slate-300 transition-all">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white p-6 sm:p-8 md:p-10 shadow-xl border border-indigo-800/50">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
              <Zap className="w-3.5 h-3.5 text-indigo-300" />
              <span>Full PCM Quick-Reference Vault</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              Formula Cheat Sheet
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Instant recall formulas across Physics, Chemistry, and Mathematics for JEE Main & Advanced.
              Complete with Unicode math, LaTeX syntax, variable definitions, and exam traps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowCalculatorModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Formula Calculators</span>
            </button>
            <button
              onClick={() => setShowConstantsModal(true)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs sm:text-sm border border-slate-700 transition-all flex items-center space-x-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Physical Constants</span>
            </button>
            <button
              onClick={handleCopyAllVisible}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs sm:text-sm border border-slate-700 transition-all flex items-center space-x-2 cursor-pointer"
              title="Copy entire filtered sheet as Markdown to clipboard"
            >
              {copiedType === 'all' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>Copy Full Sheet</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs sm:text-sm border border-slate-700 transition-all cursor-pointer"
              title="Print cheat sheet"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by formula name, concept, variable, or keyword (e.g. 'King', 'Bohr', 'Lorentz', 'Nernst', 'tangent', 'van der Waals')..."
            className="w-full pl-12 pr-10 py-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Subject Filter Row & Meta */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          {/* Subject Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Physics', 'Chemistry', 'Mathematics', 'Pinned'] as const).map((sub) => {
              const isActive = selectedSubject === sub;
              const count =
                sub === 'All'
                  ? FORMULA_CHEAT_SHEET.length
                  : sub === 'Pinned'
                  ? pinnedIds.length
                  : FORMULA_CHEAT_SHEET.filter((f) => f.subject === sub).length;

              return (
                <button
                  key={sub}
                  onClick={() => {
                    setSelectedSubject(sub);
                    setSelectedCategory('All');
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sub === 'Pinned' && <Star className={`w-3.5 h-3.5 ${isActive ? 'fill-white text-white' : 'text-amber-500'}`} />}
                  <span>{sub === 'Pinned' ? 'Pinned Deck' : sub}</span>
                  <span
                    className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-md ${
                      isActive
                        ? 'bg-indigo-800 text-indigo-100'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* High Yield & Count Indicator */}
          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setHighYieldOnly(!highYieldOnly)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer border ${
                highYieldOnly
                  ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>High-Yield Only</span>
            </button>
            <span className="text-xs font-semibold text-slate-500">
              Showing <span className="font-bold text-slate-900 dark:text-white">{filteredFormulas.length}</span> formulas
            </span>
          </div>
        </div>

        {/* Sub-Category Filter Pills */}
        {availableCategories.length > 2 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2 overflow-x-auto scrollbar-none pb-1 text-xs">
            <span className="text-slate-400 font-semibold shrink-0 flex items-center space-x-1">
              <Filter className="w-3 h-3" />
              <span>Unit:</span>
            </span>
            {availableCategories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Formulas Grid */}
      {filteredFormulas.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No formulas found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {selectedSubject === 'Pinned'
              ? 'You have not pinned any formulas yet! Click the star icon on any formula card to build your personalized revision deck.'
              : `No matching formulas found for "${searchQuery}". Try searching for standard concepts like "kinematics", "resonance", "quadratic", or "colligative".`}
          </p>
          {(searchQuery || selectedCategory !== 'All' || highYieldOnly) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setHighYieldOnly(false);
              }}
              className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFormulas.map((formula) => {
            const isPinned = pinnedIds.includes(formula.id);
            const isCopiedFormula = copiedId === formula.id && copiedType === 'formula';
            const isCopiedLatex = copiedId === formula.id && copiedType === 'latex';

            return (
              <TiltCard3D key={formula.id} className="h-full">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full space-y-4 group">
                  {/* Top Bar: Subject, Category, Pin */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${getSubjectColorBadge(
                            formula.subject
                          )}`}
                        >
                          {formula.subject}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {formula.category}
                        </span>
                        {formula.highFrequency && (
                          <span className="hidden sm:inline-flex items-center space-x-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Top JEE 10-Yr</span>
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => togglePin(formula.id, e)}
                        className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                          isPinned
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/80 hover:bg-amber-100'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={isPinned ? 'Remove from Pinned Deck' : 'Pin to My Revision Deck'}
                      >
                        <Star className={`w-4 h-4 ${isPinned ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>

                    {/* Formula Name & Concept */}
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {formula.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {formula.description}
                      </p>
                    </div>

                    {/* Primary Formula Display Box */}
                    <div className="relative p-4 rounded-2xl bg-slate-900 text-white font-mono text-xs sm:text-sm shadow-inner overflow-x-auto scrollbar-thin flex items-center justify-between border border-slate-800">
                      <div className="pr-4 tracking-wide font-semibold text-indigo-200 selection:bg-indigo-600">
                        {formula.formulaDisplay}
                      </div>

                      {/* Instant Copy Button inside the box */}
                      <button
                        onClick={() => handleCopy(formula.id, formula.formulaDisplay, 'formula')}
                        className={`shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                          isCopiedFormula
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white'
                        }`}
                        title="Copy formula text"
                      >
                        {isCopiedFormula ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-white" />
                            <span className="text-[11px]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[11px]">Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Variable Definitions */}
                    {formula.variables && formula.variables.length > 0 && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1.5 text-xs">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          Variables & Notation:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-700 dark:text-slate-300">
                          {formula.variables.map((v, i) => (
                            <div key={i} className="flex items-baseline space-x-1.5">
                              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                                {v.symbol}:
                              </span>
                              <span className="text-slate-600 dark:text-slate-300 truncate">
                                {v.meaning}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Exam Trap Warning Callout */}
                    {formula.examTip && (
                      <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl flex items-start space-x-2.5 text-xs">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-amber-900 dark:text-amber-200 leading-relaxed">
                          <strong className="font-bold">Exam Trap: </strong>
                          {formula.examTip}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">
                      {formula.unitOrResultType || 'Core Formula'}
                    </span>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopy(formula.id, formula.latex, 'latex')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                          isCopiedLatex
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                        title="Copy LaTeX mathematical expression"
                      >
                        {isCopiedLatex ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>LaTeX</span>
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}

      {/* Physical Constants Modal */}
      {showConstantsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    JEE Standard Physical Constants
                  </h3>
                  <p className="text-xs text-slate-500">
                    High-frequency constants with official values and JEE numerical shortcuts.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowConstantsModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PHYSICAL_CONSTANTS.map((c) => (
                  <div
                    key={c.symbol}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {c.name}
                      </span>
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                        {c.symbol}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-slate-700 dark:text-slate-200 font-semibold">
                      {c.value} {c.unit}
                    </div>
                    {c.jeeApprox && (
                      <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 p-2 rounded-lg font-mono">
                        💡 JEE Shortcut: {c.jeeApprox}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowConstantsModal(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold rounded-xl text-xs cursor-pointer"
              >
                Close Constants Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Calculator Modal */}
      {showCalculatorModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Interactive Formula Calculators
                  </h3>
                  <p className="text-xs text-slate-500">
                    Instantly solve high-frequency JEE numerical models.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCalculatorModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab strip inside modal */}
            <div className="flex items-center space-x-2 px-6 pt-4 border-b border-slate-100 dark:border-slate-800 overflow-x-auto text-xs font-bold pb-3">
              <button
                onClick={() => setCalcTab('projectile')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  calcTab === 'projectile'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Projectile Motion
              </button>
              <button
                onClick={() => setCalcTab('debroglie')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  calcTab === 'debroglie'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                de Broglie Electron
              </button>
              <button
                onClick={() => setCalcTab('quadratic')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  calcTab === 'quadratic'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Quadratic Solver
              </button>
              <button
                onClick={() => setCalcTab('nernst')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  calcTab === 'nernst'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Nernst Equation
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {calcTab === 'projectile' && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-500">
                    Calculates Range, Maximum Height, and Flight Time with g = 9.8 m/s².
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Initial Velocity u (m/s)
                      </label>
                      <input
                        type="number"
                        value={projU}
                        onChange={(e) => setProjU(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Launch Angle θ (degrees)
                      </label>
                      <input
                        type="number"
                        value={projTheta}
                        onChange={(e) => setProjTheta(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-4 bg-indigo-50 dark:bg-indigo-950/60 rounded-2xl border border-indigo-200 dark:border-indigo-800/80 text-center">
                    <div>
                      <span className="text-slate-400 text-xs block">Range (R)</span>
                      <span className="text-lg font-black text-indigo-700 dark:text-indigo-300 font-mono">
                        {projectileResults.range} m
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs block">Max Height (H)</span>
                      <span className="text-lg font-black text-indigo-700 dark:text-indigo-300 font-mono">
                        {projectileResults.maxH} m
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs block">Flight Time (T)</span>
                      <span className="text-lg font-black text-indigo-700 dark:text-indigo-300 font-mono">
                        {projectileResults.time} s
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {calcTab === 'debroglie' && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-500">
                    Calculates de Broglie wavelength for an electron accelerated through potential V: λ = 1.227 / √V nm.
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Accelerating Potential V (Volts)
                    </label>
                    <input
                      type="number"
                      value={deBroglieV}
                      onChange={(e) => setDeBroglieV(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4 bg-purple-50 dark:bg-purple-950/60 rounded-2xl border border-purple-200 dark:border-purple-800/80 text-center">
                    <div>
                      <span className="text-slate-400 text-xs block">Wavelength (nm)</span>
                      <span className="text-lg font-black text-purple-700 dark:text-purple-300 font-mono">
                        {deBroglieResults.lambdaNm} nm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs block">Wavelength (Ångströms)</span>
                      <span className="text-lg font-black text-purple-700 dark:text-purple-300 font-mono">
                        {deBroglieResults.lambdaA} Å
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {calcTab === 'quadratic' && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-500">
                    Solves ax² + bx + c = 0, calculates Discriminant D, nature of roots, sum and product.
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        a (x²)
                      </label>
                      <input
                        type="number"
                        value={quadA}
                        onChange={(e) => setQuadA(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        b (x)
                      </label>
                      <input
                        type="number"
                        value={quadB}
                        onChange={(e) => setQuadB(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        c (const)
                      </label>
                      <input
                        type="number"
                        value={quadC}
                        onChange={(e) => setQuadC(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-200 dark:border-emerald-800/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">Discriminant D:</span>
                      <span className="font-bold text-emerald-800 dark:text-emerald-300">{quadraticResults.d}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Nature:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{quadraticResults.nature}</span>
                    </div>
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">Roots (α, β):</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {quadraticResults.root1}, {quadraticResults.root2}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">Sum (α + β):</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{quadraticResults.sum}</span>
                    </div>
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">Product (αβ):</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{quadraticResults.prod}</span>
                    </div>
                  </div>
                </div>
              )}

              {calcTab === 'nernst' && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-500">
                    Calculates cell potential at 298 K: E_cell = E°_cell - (0.0591 / n) log₁₀ Q.
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        E°_cell (V)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={nernstE0}
                        onChange={(e) => setNernstE0(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        n (e⁻)
                      </label>
                      <input
                        type="number"
                        value={nernstN}
                        onChange={(e) => setNernstN(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Reaction Q
                      </label>
                      <input
                        type="number"
                        step="0.001"
                        value={nernstQ}
                        onChange={(e) => setNernstQ(Number(e.target.value) || 0.001)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 dark:bg-amber-950/60 rounded-2xl border border-amber-200 dark:border-amber-800/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">log₁₀ Q:</span>
                      <span className="font-bold text-amber-800 dark:text-amber-300">{nernstResults.logQ}</span>
                    </div>
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-slate-500">Nernst Potential Drop:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{nernstResults.drop} V</span>
                    </div>
                    <div className="flex items-center justify-between font-mono text-sm pt-2 border-t border-amber-200 dark:border-amber-800">
                      <span className="font-bold text-slate-700 dark:text-slate-200">Net E_cell:</span>
                      <span className="font-black text-amber-700 dark:text-amber-300 text-base">
                        {nernstResults.eCell} V
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowCalculatorModal(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold rounded-xl text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
