import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Image as ImageIcon,
  MessageSquare,
  HelpCircle,
  Lightbulb,
  Plus,
  History,
} from 'lucide-react';
import { ChatThreadSummary } from '../types';
import { getOrCreateStudentId } from '../lib/storage';

interface AIBotWidgetProps {
  onClose?: () => void;
  subjects?: Array<{ name: string }>;
}

interface DoubtResponse {
  title: string;
  stepByStep: string[];
  keyFormulas: string[];
  revisionSummary: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  isGreeting?: boolean;
}

const INITIAL_GREETING: ChatMessage = {
  role: 'assistant',
  text: 'Hi! I am your ExamFlow AI Tutor. Ask me any doubt about your syllabus, derivations, formulas, or numerical problems — all your chats are saved automatically.',
  isGreeting: true,
};

function cleanMathNotation(raw: string): string {
  return raw
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/\\\[|\\\]|\\\(|\\\)/g, '')
    .replace(/\$\$([^$]+)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\sqrt\s*/g, '√')
    .replace(/\\times\b/g, '×')
    .replace(/\\div\b/g, '÷')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\pm\b/g, '±')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\leq\b/g, '≤')
    .replace(/\\geq\b/g, '≥')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\omega\b/g, 'ω')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\lambda\b/g, 'λ')
    .replace(/\\mu\b/g, 'μ')
    .replace(/\\varepsilon_?0/g, 'ε₀')
    .replace(/\\epsilon_?0/g, 'ε₀')
    .replace(/\^2\b/g, '²')
    .replace(/\^\{2\}/g, '²')
    .replace(/\^3\b/g, '³')
    .replace(/\^\{3\}/g, '³');
}

function renderFormattedText(text: string): React.ReactNode {
  const cleaned = cleanMathNotation(text);
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-indigo-950 dark:text-indigo-200">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-100/80 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-mono text-[13px] font-semibold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const AIBotWidget: React.FC<AIBotWidgetProps> = ({ onClose, subjects = [] }) => {
  const [studentId] = useState<string>(() => getOrCreateStudentId());
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'doubt' | 'chat'>('chat');
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.name || 'Physics');

  // Doubt Solver state
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string | null>(null);
  const [answer, setAnswer] = useState<DoubtResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Stateful Chat + Saved History state
  const [threads, setThreads] = useState<ChatThreadSummary[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const hasLoadedInitialThreads = useRef(false);

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.name === selectedSubject)) {
      setSelectedSubject(subjects[0].name);
    }
  }, [subjects]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-ai-tutor', handleOpen);
    return () => window.removeEventListener('open-ai-tutor', handleOpen);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const fetchThreads = async (loadLatestIfEmpty = false) => {
    try {
      setThreadsLoading(true);
      const res = await fetch(`/api/ai/threads?studentId=${encodeURIComponent(studentId)}`);
      const data = await res.json();
      if (!res.ok) return;
      const list: ChatThreadSummary[] = Array.isArray(data.threads) ? data.threads : [];
      setThreads(list);
      if (loadLatestIfEmpty && list.length > 0 && !activeThreadId) {
        await loadThreadHistory(list[0].threadId);
      }
    } catch {
      // ignore background list errors
    } finally {
      setThreadsLoading(false);
    }
  };

  const loadThreadHistory = async (threadId: string) => {
    try {
      setHistoryLoading(true);
      setActiveThreadId(threadId);
      setShowHistoryDrawer(false);
      const res = await fetch(
        `/api/ai/threads/${encodeURIComponent(threadId)}/history?studentId=${encodeURIComponent(studentId)}&page=1`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load chat history');
      const loadedMessages: ChatMessage[] = Array.isArray(data.messages)
        ? data.messages.map((m: any) => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
          }))
        : [];
      setMessages(loadedMessages.length > 0 ? loadedMessages : [INITIAL_GREETING]);
    } catch (err: any) {
      setMessages([
        INITIAL_GREETING,
        { role: 'assistant', text: `Could not load chat history: ${err.message}`, isGreeting: true },
      ]);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !hasLoadedInitialThreads.current) {
      hasLoadedInitialThreads.current = true;
      fetchThreads(true);
    }
  }, [isOpen]);

  const handleStartNewChat = () => {
    setActiveThreadId(null);
    setMessages([INITIAL_GREETING]);
    setShowHistoryDrawer(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setImageBase64(base64Data);
      setImageMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() && !imageBase64) return;

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const res = await fetch('/api/ai/doubt-solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          question,
          subjectContext: selectedSubject,
          imageBase64,
          imageMimeType: imageMime,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get explanation');
      setAnswer(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    const updatedMessages: ChatMessage[] = [...messages, { role: 'user', text: userMsg }];
    setMessages(updatedMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          threadId: activeThreadId || undefined,
          message: userMsg,
          subjectContext: selectedSubject,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reach AI Tutor');

      if (data.threadId) {
        setActiveThreadId(data.threadId);
      }

      setMessages([
        ...updatedMessages,
        { role: 'assistant', text: data.reply || 'Let me know if you would like another example!' },
      ]);

      // Refresh thread list so newly created thread title/timestamp appears
      fetchThreads(false);
    } catch (err: any) {
      setMessages([
        ...updatedMessages,
        { role: 'assistant', text: `Sorry, I encountered an error: ${err.message}`, isGreeting: true },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/25 flex items-center space-x-2.5 transition-all transform hover:scale-105 cursor-pointer"
        >
          <Bot className="w-5 h-5 text-indigo-200 animate-pulse" />
          <span>Ask AI Tutor</span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
        </button>
      )}

      {/* AI Bot Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-950 text-white flex items-center justify-between border-b border-indigo-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base flex items-center space-x-2">
                    <span>ExamFlow AI Doubt Tutor</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30 font-semibold">
                      Fast · Saved
                    </span>
                  </h3>
                  <p className="text-xs text-indigo-200">
                    Instant answers with saved conversation history & step-by-step solver.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (onClose) onClose();
                }}
                className="p-2 rounded-xl bg-indigo-900/50 hover:bg-indigo-800 text-indigo-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Tabs & Controls */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setMode('chat')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                    mode === 'chat'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>AI Tutor Chat</span>
                </button>
                <button
                  onClick={() => setMode('doubt')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                    mode === 'doubt'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Step-by-Step Solver</span>
                </button>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                >
                  {subjects.length > 0 ? (
                    subjects.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Biology">Biology</option>
                      <option value="General">General Studies</option>
                    </>
                  )}
                </select>
                {mode === 'chat' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setShowHistoryDrawer(!showHistoryDrawer);
                        if (!showHistoryDrawer) fetchThreads(false);
                      }}
                      title="Saved chat history"
                      className={`px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer ${
                        showHistoryDrawer
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>Chats{threads.length > 0 ? ` (${threads.length})` : ''}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNewChat}
                      title="Start new conversation"
                      className="px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {mode === 'doubt' ? (
                <div className="space-y-6">
                  <form onSubmit={handleAskDoubt} className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Ask a specific question or attach a problem photo
                      </label>
                      <div className="flex items-center space-x-2">
                        <label className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer flex items-center space-x-1.5 transition-all">
                          <ImageIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>{imageBase64 ? 'Image Attached ✓' : 'Attach Photo'}</span>
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                        {imageBase64 && (
                          <button
                            type="button"
                            onClick={() => {
                              setImageBase64(null);
                              setImageMime(null);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 text-xs cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g. Derive the expression for electric field due to a dipole at axial point..."
                      className="w-full p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={loading || (!question.trim() && !imageBase64)}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center space-x-2 cursor-pointer"
                      >
                        {loading ? (
                          <>
                            <Sparkles className="w-4 h-4 animate-spin text-indigo-200" />
                            <span>AI Tutor is solving...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Get Step-by-Step Solution</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {error && (
                    <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs">
                      {error}
                    </div>
                  )}

                  {answer && (
                    <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in fade-in duration-300">
                      <div className="p-5 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl space-y-4">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{answer.title}</h4>
                        </div>

                        <div className="space-y-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                            Step-by-Step Solution
                          </h5>
                          <div className="space-y-2">
                            {answer.stepByStep?.map((step, idx) => (
                              <div
                                key={idx}
                                className="flex items-start space-x-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800"
                              >
                                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {answer.keyFormulas && answer.keyFormulas.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                              <Lightbulb className="w-3.5 h-3.5" />
                              <span>Key Formulas & Concepts</span>
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {answer.keyFormulas.map((f, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs font-mono font-semibold rounded-xl"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {answer.revisionSummary && (
                          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl">
                            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block mb-0.5">
                              Quick Revision Takeaway:
                            </span>
                            <p className="text-xs text-emerald-700 dark:text-emerald-400">{answer.revisionSummary}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Stateful Chat Mode with Saved Threads */
                <div className="space-y-3 flex flex-col h-[52vh]">
                  {showHistoryDrawer && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl max-h-40 overflow-y-auto space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
                        <span>Saved Doubt Threads</span>
                        {threadsLoading && <span>Refreshing...</span>}
                      </div>
                      {threads.length === 0 ? (
                        <p className="text-xs text-slate-400 px-1 py-2">No saved conversations yet. Ask your first question below!</p>
                      ) : (
                        threads.map((t) => (
                          <button
                            key={t.threadId}
                            type="button"
                            onClick={() => loadThreadHistory(t.threadId)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                              activeThreadId === t.threadId
                                ? 'bg-indigo-600 text-white font-bold'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <span className="truncate pr-2">{t.title || 'Saved Study Chat'}</span>
                            <span className="text-[10px] opacity-75 shrink-0">
                              {new Date(t.updatedAt).toLocaleDateString()}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                    {historyLoading ? (
                      <div className="flex items-center justify-center h-full text-xs text-slate-400 space-x-2">
                        <Sparkles className="w-4 h-4 animate-spin text-indigo-500" />
                        <span>Loading saved conversation...</span>
                      </div>
                    ) : (
                      messages.map((m, idx) => (
                        <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[85%] p-4 rounded-2xl ${
                              m.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700 shadow-xs'
                            }`}
                          >
                            <p
                              className={`whitespace-pre-wrap text-sm leading-relaxed ${
                                m.role === 'user' ? 'text-white' : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {m.role === 'assistant' ? renderFormattedText(m.text) : m.text}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl rounded-bl-none text-xs flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 animate-spin text-indigo-500" />
                          <span>AI Tutor is thinking...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={`Ask AI Tutor anything about ${selectedSubject}...`}
                      className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !chatInput.trim()}
                      className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
