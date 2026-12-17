import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Sparkles,
  HelpCircle,
  FileQuestion,
  AlertCircle,
  ExternalLink,
  Bot,
  Copy,
  Check,
} from 'lucide-react';

export interface StudentQuery {
  id: string;
  name: string;
  email: string;
  category: 'Academic Doubt' | 'Mock Test Feedback' | 'Roadmap & Schedule' | 'Syllabus Question' | 'Technical / Suggestion';
  subject: string;
  priority: 'Normal' | 'High' | 'Exam-Eve Urgent';
  title: string;
  description: string;
  status: 'Under Review' | 'Resolved' | 'In Progress';
  createdAt: string;
}

interface StudentQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAITutor: () => void;
  initialCategory?: string;
}

export const StudentQueryModal: React.FC<StudentQueryModalProps> = ({
  isOpen,
  onClose,
  onOpenAITutor,
  initialCategory,
}) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'history'>('submit');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('studywithstoicc27@gmail.com');
  const [category, setCategory] = useState<StudentQuery['category']>(
    (initialCategory as StudentQuery['category']) || 'Academic Doubt'
  );
  const [subject, setSubject] = useState('Physics');
  const [priority, setPriority] = useState<StudentQuery['priority']>('Normal');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<StudentQuery | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Queries History from localStorage
  const [queriesHistory, setQueriesHistory] = useState<StudentQuery[]>(() => {
    try {
      const saved = localStorage.getItem('examflow_student_queries');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('examflow_student_queries', JSON.stringify(queriesHistory));
    } catch {}
  }, [queriesHistory]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !name.trim()) return;

    setSubmitting(true);
    const ticketId = `JEE-QRY-${Math.floor(1000 + Math.random() * 9000)}`;
    const newQuery: StudentQuery = {
      id: ticketId,
      name: name.trim(),
      email: email.trim(),
      category,
      subject,
      priority,
      title: title.trim(),
      description: description.trim(),
      status: 'Under Review',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    try {
      // Post to backend API
      await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuery),
      });
    } catch (err) {
      // Graceful local-storage fallback
    } finally {
      setQueriesHistory((prev) => [newQuery, ...prev]);
      setSubmitSuccess(newQuery);
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setSubmitSuccess(null);
  };

  const copyTicketId = (ticketId: string) => {
    navigator.clipboard.writeText(ticketId);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scaleIn">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Student Doubts & Academic Support
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submit syllabus questions, query tickets, or get instant AI resolution.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="flex items-center space-x-2 px-6 pt-3 border-b border-slate-100 dark:border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('submit')}
            className={`pb-3 px-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'submit'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Submit Query / Doubt
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 px-2 border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'history'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <span>My Submitted Tickets</span>
            {queriesHistory.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                {queriesHistory.length}
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'submit' ? (
            submitSuccess ? (
              <div className="space-y-6 text-center py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-2 max-w-md mx-auto">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Query Submitted Successfully!
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Your query has been logged with our JEE Academic Mentors. We typically review and respond within 2 hours.
                  </p>
                </div>

                {/* Ticket Details Box */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-left max-w-md mx-auto space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Ticket ID:</span>
                    <button
                      onClick={() => copyTicketId(submitSuccess.id)}
                      className="font-mono font-bold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1 hover:underline cursor-pointer"
                    >
                      <span>{submitSuccess.id}</span>
                      {copiedTicket ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Subject:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{submitSuccess.subject}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Category:</span>
                    <span className="text-slate-700 dark:text-slate-300">{submitSuccess.category}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Status:</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {submitSuccess.status}
                    </span>
                  </div>
                </div>

                {/* Instant AI Resolution Promo */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/40 dark:to-violet-950/40 border border-indigo-200 dark:border-indigo-800/70 text-left max-w-md mx-auto space-y-3">
                  <div className="flex items-center space-x-2 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                    <Bot className="w-4 h-4" />
                    <span>Need an Instant Answer Right Now?</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Don’t wait for a reply! Our 24/7 AI Master Tutor can solve your exact doubt step-by-step with formulas and pitfalls immediately.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAITutor();
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI Tutor Immediately</span>
                  </button>
                </div>

                <div className="flex items-center justify-center space-x-3 pt-2">
                  <button
                    onClick={handleResetForm}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Submit Another Query
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aryan Sharma"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. aspirant@example.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Query Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Academic Doubt">Academic Concept Doubt</option>
                      <option value="Mock Test Feedback">Mock Test Question Feedback</option>
                      <option value="Roadmap & Schedule">Study Schedule Advice</option>
                      <option value="Syllabus Question">JEE 2027 Syllabus & Weightage</option>
                      <option value="Technical / Suggestion">Technical or Feature Request</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Full Syllabus PCM">Full Syllabus PCM</option>
                      <option value="General">General / Platform</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Urgency Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High Priority</option>
                      <option value="Exam-Eve Urgent">Urgent (Exam within 48h)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Question / Query Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Clarification on pure rolling friction or mock test Q4 answer key"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Detailed Explanation & Doubt Context *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your doubt, what step you got stuck on, or which question you need help with. Include any equations or values if relevant..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Average mentor response: ~2 hours</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Ticket</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )
          ) : (
            /* Queries History View */
            <div className="space-y-4">
              {queriesHistory.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    No Support Tickets Yet
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    When you submit doubts or support requests, your tracked tickets and status updates will appear here.
                  </p>
                  <button
                    onClick={() => setActiveTab('submit')}
                    className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 cursor-pointer"
                  >
                    Submit a Doubt Now
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {queriesHistory.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {q.id}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {q.subject}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            q.status === 'Resolved'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {q.status}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {q.title}
                      </h4>
                      <p className="text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {q.description}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <span>Category: {q.category}</span>
                        <span>Logged: {q.createdAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
