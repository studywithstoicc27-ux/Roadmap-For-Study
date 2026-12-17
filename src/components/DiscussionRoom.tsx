import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  ThumbsUp,
  Sparkles,
  Send,
  Plus,
  Search,
  CheckCircle2,
  Share2,
  BookOpen,
} from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';

interface DiscussionReply {
  id: string;
  author: string;
  role: 'student' | 'ai_tutor' | 'mentor';
  content: string;
  createdAt: string;
  upvotes: number;
}

interface DiscussionThread {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  author: string;
  question: string;
  tags: string[];
  upvotes: number;
  replies: DiscussionReply[];
  createdAt: string;
}

export const DiscussionRoom: React.FC = () => {
  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<'All' | 'Physics' | 'Chemistry' | 'Mathematics'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAskModal, setShowAskModal] = useState(false);

  // New thread form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Physics');
  const [newChapter, setNewChapter] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newTags, setNewTags] = useState('');
  const [submittingThread, setSubmittingThread] = useState(false);

  // Active reply box states
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [replyAuthorMap, setReplyAuthorMap] = useState<Record<string, string>>({});
  const [aiSolvingMap, setAiSolvingMap] = useState<Record<string, boolean>>({});

  const fetchDiscussions = async () => {
    try {
      const res = await fetch('/api/discussions');
      const data = await res.json();
      if (Array.isArray(data)) {
        setThreads(data);
      }
    } catch (err) {
      console.error('Error fetching discussions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const handleUpvote = async (threadId: string) => {
    // Optimistic UI update
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, upvotes: t.upvotes + 1 } : t))
    );
    try {
      await fetch(`/api/discussions/${threadId}/upvote`, { method: 'POST' });
    } catch {}
  };

  const handlePostReply = async (threadId: string) => {
    const content = replyTextMap[threadId]?.trim();
    if (!content) return;
    const author = replyAuthorMap[threadId]?.trim() || 'Fellow Aspirant';

    try {
      const res = await fetch(`/api/discussions/${threadId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, content, role: 'student' }),
      });
      const newReply = await res.json();
      if (res.ok) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, replies: [...(t.replies || []), newReply] } : t
          )
        );
        setReplyTextMap((prev) => ({ ...prev, [threadId]: '' }));
      }
    } catch (err) {
      console.error('Error posting reply', err);
    }
  };

  const handleTriggerAISolution = async (threadId: string) => {
    setAiSolvingMap((prev) => ({ ...prev, [threadId]: true }));
    try {
      const res = await fetch(`/api/discussions/${threadId}/ai-solution`, {
        method: 'POST',
      });
      const aiReply = await res.json();
      if (res.ok) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, replies: [...(t.replies || []), aiReply] } : t
          )
        );
      }
    } catch (err) {
      console.error('Error triggering AI solution', err);
    } finally {
      setAiSolvingMap((prev) => ({ ...prev, [threadId]: false }));
    }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newQuestion.trim()) return;

    setSubmittingThread(true);
    try {
      const tags = newTags
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter((t) => t.length > 0);

      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          subject: newSubject,
          chapter: newChapter || 'General Preparation',
          author: newAuthor || 'JEE Aspirant',
          question: newQuestion,
          tags,
        }),
      });
      const created = await res.json();
      if (res.ok) {
        setThreads((prev) => [created, ...prev]);
        setNewTitle('');
        setNewChapter('');
        setNewQuestion('');
        setNewTags('');
        setShowAskModal(false);
      }
    } catch (err) {
      console.error('Error creating discussion', err);
    } finally {
      setSubmittingThread(false);
    }
  };

  const filteredThreads = threads.filter((t) => {
    const matchSub = selectedSubject === 'All' || t.subject === selectedSubject;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.question.toLowerCase().includes(q) ||
      t.chapter.toLowerCase().includes(q) ||
      t.tags?.some((tag) => tag.toLowerCase().includes(q));
    return matchSub && matchQuery;
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
            <MessageSquare className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Peer Collaboration & AI Guidance</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            JEE Doubt & Discussion Hub
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm max-w-2xl">
            Ask difficult questions, share solving shortcuts with fellow aspirants, and get 1-click step-by-step master solutions from the AI Tutor.
          </p>
        </div>

        <button
          onClick={() => setShowAskModal(true)}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Ask Doubt in Discussion</span>
        </button>
      </div>

      {/* Ask Doubt Modal */}
      {showAskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 max-w-2xl w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Post a New JEE Question or Doubt</h2>
              <button
                onClick={() => setShowAskModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateThread} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Question Headline / Core Dilemma *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How to find work done by variable force with path trajectory..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Subject</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Strategy">Exam Strategy</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Chapter</label>
                  <input
                    type="text"
                    placeholder="e.g. Rotational Motion"
                    value={newChapter}
                    onChange={(e) => setNewChapter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Your Name / Handle</label>
                  <input
                    type="text"
                    placeholder="e.g. Aryan S."
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Full Problem Description / What part are you stuck on? *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Paste the problem statement, initial equation, or conceptual question here..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. WorkEnergy, PYQ2024, Friction"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAskModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingThread}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  {submittingThread ? 'Posting...' : 'Post to Discussion Hub'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl w-full sm:w-auto">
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

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search discussions or questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Threads List */}
      <div className="space-y-6">
        {loading ? (
          <div className="py-12 text-center text-sm font-semibold text-slate-500">
            Loading student discussion threads...
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No discussions found matching your filter.</p>
            <button
              onClick={() => setShowAskModal(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
            >
              Be the first to post a question!
            </button>
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isSolvingAI = aiSolvingMap[thread.id] || false;
            const hasAISolution = thread.replies?.some((r) => r.role === 'ai_tutor');

            return (
              <TiltCard3D key={thread.id}>
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm hover:shadow-md transition-all space-y-6">
                  {/* Thread Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{thread.subject}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-slate-600 dark:text-slate-400">{thread.chapter}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-400">Posted by {thread.author}</span>
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                        {thread.title}
                      </h2>
                    </div>

                    {/* Upvote & Action Buttons */}
                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => handleUpvote(thread.id)}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="tabular-nums">{thread.upvotes}</span>
                      </button>

                      {!hasAISolution && (
                        <button
                          onClick={() => handleTriggerAISolution(thread.id)}
                          disabled={isSolvingAI}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${isSolvingAI ? 'animate-spin' : ''}`} />
                          <span>{isSolvingAI ? 'AI Solving...' : '1-Click AI Solution'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Question Body */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/60">
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                      {thread.question}
                    </p>
                  </div>

                  {/* Tags */}
                  {thread.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-xs">
                      {thread.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-slate-500 dark:text-slate-400 font-semibold"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Replies List */}
                  <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>{thread.replies?.length || 0} Answers / Explanations</span>
                    </div>

                    <div className="space-y-3">
                      {thread.replies?.map((reply) => {
                        const isAI = reply.role === 'ai_tutor';
                        return (
                          <div
                            key={reply.id}
                            className={`p-4 md:p-5 rounded-2xl border text-xs space-y-2 ${
                              isAI
                                ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/70'
                                : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`font-extrabold ${
                                    isAI ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'
                                  }`}
                                >
                                  {reply.author}
                                </span>
                                {isAI && (
                                  <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                                    ✓ Verified Master Solution
                                  </span>
                                )}
                              </div>
                              <span className="text-slate-400 text-[11px]">
                                {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line text-sm font-normal">
                              {reply.content}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Peer Reply Input */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <input
                        type="text"
                        placeholder="Your name..."
                        value={replyAuthorMap[thread.id] || ''}
                        onChange={(e) => setReplyAuthorMap({ ...replyAuthorMap, [thread.id]: e.target.value })}
                        className="w-full sm:w-40 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="Add your explanation, shortcut, or peer insight..."
                        value={replyTextMap[thread.id] || ''}
                        onChange={(e) => setReplyTextMap({ ...replyTextMap, [thread.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handlePostReply(thread.id);
                        }}
                        className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => handlePostReply(thread.id)}
                        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            );
          })
        )}
      </div>
    </div>
  );
};
