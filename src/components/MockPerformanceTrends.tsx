import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Award,
  Target,
  BarChart2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { ExamAttempt } from '../types';
import { TiltCard3D } from './TiltCard3D';

interface MockPerformanceTrendsProps {
  attempts: ExamAttempt[];
}

// Realistic JEE Aspirant 8-Test Benchmark Progression for Demo / Zero-State Preview
const BENCHMARK_DEMO_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'demo-1',
    examId: 'mock-phy-all',
    examTitle: 'Physics Comprehensive Diagnostic',
    subject: 'Physics',
    score: 6,
    totalQuestions: 10,
    percentage: 60,
    passed: false,
    completedAt: '2026-11-20 14:30',
    subjectAccuracy: { physics: 60, chemistry: 55, mathematics: 50 },
  },
  {
    id: 'demo-2',
    examId: 'mock-chem-all',
    examTitle: 'Chemistry Chapter-wise Mock',
    subject: 'Chemistry',
    score: 7,
    totalQuestions: 10,
    percentage: 70,
    passed: true,
    completedAt: '2026-11-26 16:15',
    subjectAccuracy: { physics: 62, chemistry: 70, mathematics: 55 },
  },
  {
    id: 'demo-3',
    examId: 'mock-math-all',
    examTitle: 'Mathematics Calculus & Algebra Mock',
    subject: 'Mathematics',
    score: 6,
    totalQuestions: 10,
    percentage: 60,
    passed: false,
    completedAt: '2026-12-02 11:00',
    subjectAccuracy: { physics: 65, chemistry: 72, mathematics: 60 },
  },
  {
    id: 'demo-4',
    examId: 'mock-jee-full-1',
    examTitle: 'Full-Syllabus PCM Combined Mega Mock #1',
    subject: 'Full Syllabus PCM',
    score: 11,
    totalQuestions: 15,
    percentage: 73,
    passed: true,
    completedAt: '2026-12-06 18:20',
    subjectAccuracy: { physics: 80, chemistry: 75, mathematics: 65 },
  },
  {
    id: 'demo-5',
    examId: 'mock-mechanics-sprint',
    examTitle: 'Physics Mechanics Speed Sprint',
    subject: 'Physics',
    score: 8,
    totalQuestions: 10,
    percentage: 80,
    passed: true,
    completedAt: '2026-12-09 15:45',
    subjectAccuracy: { physics: 82, chemistry: 76, mathematics: 68 },
  },
  {
    id: 'demo-6',
    examId: 'mock-jee-full-2',
    examTitle: 'JEE Advanced Synthesis PCM Mock #1',
    subject: 'Full Syllabus PCM',
    score: 12,
    totalQuestions: 15,
    percentage: 80,
    passed: true,
    completedAt: '2026-12-12 10:30',
    subjectAccuracy: { physics: 85, chemistry: 80, mathematics: 75 },
  },
  {
    id: 'demo-7',
    examId: 'mock-ai-adaptive',
    examTitle: 'AI Weak Topic Adaptive Sprint (Math & Chem)',
    subject: 'Adaptive',
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    passed: true,
    completedAt: '2026-12-14 17:10',
    subjectAccuracy: { physics: 88, chemistry: 88, mathematics: 85 },
  },
  {
    id: 'demo-8',
    examId: 'mock-jee-full-3',
    examTitle: 'Full-Syllabus PCM Combined Mega Mock #2',
    subject: 'Full Syllabus PCM',
    score: 13,
    totalQuestions: 15,
    percentage: 87,
    passed: true,
    completedAt: '2026-12-16 09:15',
    subjectAccuracy: { physics: 90, chemistry: 85, mathematics: 86 },
  },
];

export const MockPerformanceTrends: React.FC<MockPerformanceTrendsProps> = ({ attempts }) => {
  const [useDemoData, setUseDemoData] = useState<boolean>(attempts.length === 0);
  const [activeChartTab, setActiveChartTab] = useState<'overall' | 'subject' | 'radar' | 'breakdown'>('overall');

  // Select active dataset
  const activeAttempts = useMemo(() => {
    if (!useDemoData && attempts.length > 0) {
      // Sort oldest to newest for chronological trendlines
      return [...attempts].reverse();
    }
    return BENCHMARK_DEMO_ATTEMPTS;
  }, [attempts, useDemoData]);

  // Transform attempts into Recharts time-series data
  const chartData = useMemo(() => {
    return activeAttempts.map((att, index) => {
      const dateLabel = att.completedAt
        ? att.completedAt.split(' ')[0].substring(5) // MM-DD
        : `T#${index + 1}`;

      const shortTitle =
        att.examTitle.length > 20 ? att.examTitle.substring(0, 18) + '...' : att.examTitle;

      // Extract or estimate subject accuracy
      let pAcc = att.subjectAccuracy?.physics;
      let cAcc = att.subjectAccuracy?.chemistry;
      let mAcc = att.subjectAccuracy?.mathematics;

      if (pAcc === undefined || cAcc === undefined || mAcc === undefined) {
        const sub = (att.subject || '').toLowerCase();
        if (sub.includes('phy')) {
          pAcc = att.percentage;
          cAcc = Math.max(40, att.percentage - 8);
          mAcc = Math.max(40, att.percentage - 12);
        } else if (sub.includes('chem')) {
          cAcc = att.percentage;
          pAcc = Math.max(40, att.percentage - 6);
          mAcc = Math.max(40, att.percentage - 10);
        } else if (sub.includes('math')) {
          mAcc = att.percentage;
          pAcc = Math.max(40, att.percentage - 4);
          cAcc = Math.max(40, att.percentage - 6);
        } else {
          // PCM Combined
          pAcc = Math.min(100, Math.round(att.percentage * 1.05));
          cAcc = att.percentage;
          mAcc = Math.max(30, Math.round(att.percentage * 0.95));
        }
      }

      return {
        testNum: index + 1,
        testId: att.id,
        date: dateLabel,
        fullDate: att.completedAt,
        title: shortTitle,
        fullTitle: att.examTitle,
        percentage: att.percentage,
        passingBenchmark: 70,
        score: att.score,
        total: att.totalQuestions,
        passed: att.passed,
        physics: pAcc,
        chemistry: cAcc,
        mathematics: mAcc,
      };
    });
  }, [activeAttempts]);

  // Aggregate statistics
  const stats = useMemo(() => {
    if (chartData.length === 0) {
      return {
        avgScore: 0,
        highestScore: 0,
        passRate: 0,
        totalTests: 0,
        trendDelta: 0,
        physicsAvg: 0,
        chemistryAvg: 0,
        mathAvg: 0,
      };
    }

    const totalTests = chartData.length;
    const scores = chartData.map((d) => d.percentage);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalTests);
    const highestScore = Math.max(...scores);
    const passedCount = chartData.filter((d) => d.passed).length;
    const passRate = Math.round((passedCount / totalTests) * 100);

    // Progression delta: compare average of first 2 vs last 2
    const firstSlice = scores.slice(0, Math.min(2, scores.length));
    const lastSlice = scores.slice(-Math.min(2, scores.length));
    const firstAvg = firstSlice.reduce((a, b) => a + b, 0) / firstSlice.length;
    const lastAvg = lastSlice.reduce((a, b) => a + b, 0) / lastSlice.length;
    const trendDelta = Math.round(lastAvg - firstAvg);

    // Subject averages
    const physicsAvg = Math.round(
      chartData.reduce((a, b) => a + b.physics, 0) / totalTests
    );
    const chemistryAvg = Math.round(
      chartData.reduce((a, b) => a + b.chemistry, 0) / totalTests
    );
    const mathAvg = Math.round(
      chartData.reduce((a, b) => a + b.mathematics, 0) / totalTests
    );

    return {
      avgScore,
      highestScore,
      passRate,
      totalTests,
      trendDelta,
      physicsAvg,
      chemistryAvg,
      mathAvg,
    };
  }, [chartData]);

  // Radar chart data for Subject Balance
  const radarData = useMemo(() => {
    return [
      {
        subject: 'Physics (Mechanics & Electrodynamics)',
        studentAccuracy: stats.physicsAvg,
        topTierBenchmark: 88,
      },
      {
        subject: 'Chemistry (Physical & Organic)',
        studentAccuracy: stats.chemistryAvg,
        topTierBenchmark: 85,
      },
      {
        subject: 'Mathematics (Calculus & Algebra)',
        studentAccuracy: stats.mathAvg,
        topTierBenchmark: 82,
      },
      {
        subject: 'Problem Solving Speed',
        studentAccuracy: Math.min(100, Math.round(stats.avgScore * 1.05)),
        topTierBenchmark: 85,
      },
      {
        subject: 'Numerical Accuracy',
        studentAccuracy: stats.passRate,
        topTierBenchmark: 90,
      },
    ];
  }, [stats]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700 text-xs backdrop-blur-md space-y-2 max-w-xs font-['Plus_Jakarta_Sans',sans-serif]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
            <span className="font-bold text-slate-200 truncate">{data.fullTitle}</span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                data.passed ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
              }`}
            >
              {data.passed ? 'PASSED' : 'NEEDS WORK'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Total Score:</span>
              <span className="font-mono font-bold text-white text-sm">
                {data.score} / {data.total} ({data.percentage}%)
              </span>
            </div>

            {data.physics !== undefined && (
              <div className="pt-1.5 border-t border-slate-800/80 space-y-1 font-mono text-[11px]">
                <div className="flex items-center justify-between text-blue-300">
                  <span>Physics Accuracy:</span>
                  <span className="font-bold">{data.physics}%</span>
                </div>
                <div className="flex items-center justify-between text-emerald-300">
                  <span>Chemistry Accuracy:</span>
                  <span className="font-bold">{data.chemistry}%</span>
                </div>
                <div className="flex items-center justify-between text-purple-300">
                  <span>Math Accuracy:</span>
                  <span className="font-bold">{data.mathematics}%</span>
                </div>
              </div>
            )}

            <div className="text-[10px] text-slate-500 pt-1">
              Date: {data.fullDate || data.date}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
      {/* Top Header & View Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Mock Test Score Trends & Subject-Wise Accuracy
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            D3 & Recharts visual progression tracking score velocity, passing thresholds, and subject balance over time.
          </p>
        </div>

        {/* Action Toggle: Live Attempts vs Benchmark Demo */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setUseDemoData(!useDemoData)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer border ${
              useDemoData
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
            }`}
            title={useDemoData ? 'Switching to live student test attempts' : 'Switching to 8-test benchmark model'}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{useDemoData ? 'Viewing Demo Benchmark' : 'Viewing Live Attempts'}</span>
          </button>
        </div>
      </div>

      {/* High-Level Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Average Score</span>
            {stats.trendDelta >= 0 ? (
              <span className="flex items-center text-emerald-600 dark:text-emerald-400 font-bold">
                <ArrowUpRight className="w-3.5 h-3.5" /> +{stats.trendDelta}%
              </span>
            ) : (
              <span className="flex items-center text-rose-600 dark:text-rose-400 font-bold">
                <ArrowDownRight className="w-3.5 h-3.5" /> {stats.trendDelta}%
              </span>
            )}
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {stats.avgScore}%
          </div>
          <span className="text-[11px] text-slate-400 block">
            Across {stats.totalTests} tests
          </span>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Highest Score</span>
            <Award className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
            {stats.highestScore}%
          </div>
          <span className="text-[11px] text-slate-400 block">
            Peak accuracy achieved
          </span>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Pass Consistency</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {stats.passRate}%
          </div>
          <span className="text-[11px] text-slate-400 block">
            Above 70% threshold
          </span>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Subject Accuracy</span>
            <Target className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="flex items-center space-x-2 text-xs font-mono font-bold pt-1">
            <span className="text-blue-600 dark:text-blue-400">P:{stats.physicsAvg}%</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">C:{stats.chemistryAvg}%</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-purple-600 dark:text-purple-400">M:{stats.mathAvg}%</span>
          </div>
          <span className="text-[11px] text-slate-400 block">
            Physics · Chemistry · Math
          </span>
        </div>
      </div>

      {/* Chart Tabs Strip */}
      <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3 overflow-x-auto text-xs font-bold scrollbar-none">
        <button
          onClick={() => setActiveChartTab('overall')}
          className={`px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1.5 ${
            activeChartTab === 'overall'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Score Velocity Curve</span>
        </button>

        <button
          onClick={() => setActiveChartTab('subject')}
          className={`px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1.5 ${
            activeChartTab === 'subject'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Subject-Wise Comparison (PCM)</span>
        </button>

        <button
          onClick={() => setActiveChartTab('radar')}
          className={`px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1.5 ${
            activeChartTab === 'radar'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Subject Balance Radar</span>
        </button>

        <button
          onClick={() => setActiveChartTab('breakdown')}
          className={`px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1.5 ${
            activeChartTab === 'breakdown'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span>Question Score Volume</span>
        </button>
      </div>

      {/* Main Chart Canvas Area */}
      <div className="h-72 sm:h-80 w-full pt-2">
        {activeChartTab === 'overall' && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[30, 100]}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={70}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                label={{
                  value: '70% Passing Benchmark',
                  position: 'insideTopRight',
                  fill: '#f59e0b',
                  fontSize: 10,
                  fontWeight: 'bold',
                }}
              />
              <Area
                type="monotone"
                dataKey="percentage"
                stroke="#6366f1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#scoreGradient)"
                name="Score Percentage"
                activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {activeChartTab === 'subject' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[30, 100]}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Line
                type="monotone"
                dataKey="physics"
                name="Physics"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#3b82f6' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="chemistry"
                name="Chemistry"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#10b981' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="mathematics"
                name="Mathematics"
                stroke="#a855f7"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#a855f7' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {activeChartTab === 'radar' && (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#475569" strokeOpacity={0.4} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }}
              />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#64748b' }} />
              <Radar
                name="My Mastery Score"
                dataKey="studentAccuracy"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.4}
              />
              <Radar
                name="JEE 99% Benchmark"
                dataKey="topTierBenchmark"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.15}
              />
              <Legend
                verticalAlign="bottom"
                wrapperStyle={{ paddingTop: '10px', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        )}

        {activeChartTab === 'breakdown' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Bar
                dataKey="score"
                name="Correct Answers"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="total"
                name="Total Questions"
                fill="#64748b"
                opacity={0.3}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Actionable Coach Insight Footer */}
      <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 flex items-start space-x-3 text-xs">
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-900 dark:text-white font-bold">Examiner Trend Insight: </strong>
          {stats.trendDelta >= 5 ? (
            <span>
              Outstanding upward velocity (+{stats.trendDelta}%). Your {stats.physicsAvg >= stats.mathAvg ? 'Physics' : 'Mathematics'} accuracy is strong.
              To reach the 99th percentile, prioritize rotational kinematics and coordination chemistry numericals.
            </span>
          ) : (
            <span>
              Consistent baseline established at {stats.avgScore}%. Focus on 15-minute speed drills in {stats.mathAvg < stats.physicsAvg ? 'Mathematics' : 'Chemistry'}
              to elevate your combined score past the 80% mark.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
