import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Search,
  FolderOpen,
  Plus,
  X,
  BookOpen,
  Sparkles,
  Check,
  CheckCircle2,
  XCircle,
  Brain,
} from 'lucide-react';
import { StudyMaterial, Subject, PDFQuizResponse } from '../types';
import { getOrCreateStudentId } from '../lib/storage';

interface StudyMaterialsViewProps {
  subjects?: Subject[];
}

const DEFAULT_SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science', 'General'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const StudyMaterialsView: React.FC<StudyMaterialsViewProps> = ({ subjects = [] }) => {
  const [studentId] = useState<string>(() => getOrCreateStudentId());
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('All');

  // Upload Form State
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0]?.name || 'Physics');
  const [chapter, setChapter] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Preview & Delete confirmation state
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // AI PDF Practice Quiz state
  const [quizMaterial, setQuizMaterial] = useState<StudyMaterial | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<PDFQuizResponse | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleGeneratePdfQuiz = async (item: StudyMaterial) => {
    setQuizMaterial(item);
    setQuizLoading(true);
    setQuizError(null);
    setQuizData(null);
    setQuizAnswers({});
    setQuizSubmitted(false);

    try {
      const res = await fetch('/api/ai/pdf-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, materialId: item.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate quiz from PDF');
      setQuizData(data);
    } catch (err: any) {
      setQuizError(err.message || 'Could not create quiz from this PDF.');
    } finally {
      setQuizLoading(false);
    }
  };

  const subjectOptions = Array.from(
    new Set([
      ...subjects.map(s => s.name),
      ...DEFAULT_SUBJECTS,
    ])
  );

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/materials');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load study materials');
      setMaterials(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Unable to load PDF materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please select a valid PDF (.pdf) file.');
      setSelectedFile(null);
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setUploadError('PDF file size must be under 20 MB.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Please select a PDF file to upload.');
      return;
    }
    if (!title.trim()) {
      setUploadError('Please enter a title for the study material.');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read PDF file'));
        reader.readAsDataURL(selectedFile);
      });

      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          subject,
          chapter: chapter.trim() || 'Full Syllabus',
          description: description.trim(),
          fileName: selectedFile.name,
          fileBase64,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload PDF');

      setMaterials(prev => [data, ...prev]);
      setTitle('');
      setChapter('');
      setDescription('');
      setSelectedFile(null);
      setShowUploadForm(false);
      setUploadSuccess(`"${data.title}" has been added to Study Materials!`);
      setTimeout(() => setUploadSuccess(null), 4000);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete material');
      setMaterials(prev => prev.filter(m => m.id !== id));
      setConfirmDeleteId(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete PDF');
    } finally {
      setDeletingId(null);
    }
  };

  const availableSubjects = ['All', ...Array.from(new Set(materials.map(m => m.subject)))];

  const filteredMaterials = materials.filter((m) => {
    const matchesSubject = selectedSubjectFilter === 'All' || m.subject === selectedSubjectFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.chapter.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.fileName.toLowerCase().includes(q);
    return matchesSubject && matchesQuery;
  });

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-indigo-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
            <BookOpen className="w-3.5 h-3.5 text-indigo-300" />
            <span>Study Materials & PDF Library</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Notes, Formula Sheets & Question Banks
          </h1>
          <p className="text-indigo-200 text-sm max-w-2xl">
            Upload chapter PDFs, concise formula sheets, and past papers so students can preview online or download with one click.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center space-x-4 mr-2 text-xs text-indigo-200">
            <div className="text-right">
              <div className="text-lg font-extrabold text-white tabular-nums">{materials.length}</div>
              <div>PDFs Available</div>
            </div>
          </div>
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="px-5 py-3 bg-white text-indigo-950 hover:bg-indigo-50 font-extrabold rounded-2xl text-xs shadow-lg transition-all flex items-center space-x-2 cursor-pointer"
          >
            {showUploadForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showUploadForm ? 'Close Upload Form' : 'Add PDF Material'}</span>
          </button>
        </div>
      </div>

      {/* Upload Success Banner */}
      {uploadSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-semibold flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {/* Upload PDF Form */}
      {showUploadForm && (
        <form
          onSubmit={handleUpload}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200 dark:border-indigo-800/70 p-6 md:p-8 shadow-lg space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Upload New Study Material (PDF)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">PDF files uploaded here are immediately available for all students to preview and download.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Material Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Rotational Dynamics Complete Formula Sheet"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subject *</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {subjectOptions.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Chapter / Tag</label>
                <input
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g. Chapter 1 / PYQs"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of what students will find inside this PDF..."
              rows={2}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Select PDF File (Max 20 MB) *</label>
            <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800/40 hover:border-indigo-500 transition-all cursor-pointer">
              <FileText className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-2" />
              {selectedFile ? (
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedFile.name}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    Ready to upload · {formatBytes(selectedFile.size)}
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Click to browse a PDF file</p>
                  <p className="text-xs text-slate-400 mt-1">Only .pdf documents up to 20 MB</p>
                </div>
              )}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {uploadError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium">
              {uploadError}
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center space-x-2 cursor-pointer"
            >
              {uploading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Uploading PDF...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Publish PDF Material</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Search & Subject Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search PDFs by title, chapter, or subject..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
          {availableSubjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubjectFilter(sub)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                selectedSubjectFilter === sub
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Materials Grid */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading study materials...</div>
      ) : filteredMaterials.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <FolderOpen className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {materials.length === 0 ? 'No PDF Study Materials Yet' : 'No Matching PDFs Found'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {materials.length === 0
                ? 'Upload your first PDF note, formula sheet, or sample paper so students can preview and download it anytime.'
                : 'Try adjusting your search query or switching the subject filter.'}
            </p>
          </div>
          {materials.length === 0 && (
            <button
              onClick={() => setShowUploadForm(true)}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md transition-all inline-flex items-center space-x-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Your First PDF</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between gap-5 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {item.subject}
                    </span>
                    <span className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.chapter}
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base leading-snug">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span className="truncate max-w-[65%]" title={item.fileName}>{item.fileName}</span>
                  <span className="font-semibold shrink-0">{formatBytes(item.fileSizeBytes)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/materials/${item.id}/file?download=1`}
                    download={item.fileName}
                    className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                  <button
                    onClick={() => setPreviewMaterial(item)}
                    className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs transition-all flex items-center space-x-1 cursor-pointer"
                    title="Preview PDF in browser"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleGeneratePdfQuiz(item)}
                    className="py-2.5 px-3 bg-violet-100 dark:bg-violet-950/70 hover:bg-violet-200 dark:hover:bg-violet-900 text-violet-700 dark:text-violet-300 font-bold rounded-xl text-xs transition-all flex items-center space-x-1 cursor-pointer border border-violet-200 dark:border-violet-800"
                    title="Generate an AI practice quiz from this PDF"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>AI Quiz</span>
                  </button>
                </div>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">Remove this PDF?</span>
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                      >
                        {deletingId === item.id ? 'Removing...' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(item.id)}
                    className="w-full py-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete PDF</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* In-App PDF Preview Modal */}
      {previewMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 bg-slate-950 text-white flex items-center justify-between gap-4 border-b border-slate-800">
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-600 text-white shrink-0">
                    {previewMaterial.subject}
                  </span>
                  <h3 className="font-extrabold text-sm sm:text-base truncate">{previewMaterial.title}</h3>
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {previewMaterial.fileName} · {formatBytes(previewMaterial.fileSizeBytes)}
                </p>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <a
                  href={`/api/materials/${previewMaterial.id}/file?download=1`}
                  download={previewMaterial.fileName}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download PDF</span>
                </a>
                <button
                  onClick={() => setPreviewMaterial(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              <iframe
                src={`/api/materials/${previewMaterial.id}/file`}
                title={previewMaterial.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* AI PDF Practice Quiz Modal */}
      {quizMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-violet-950 via-indigo-900 to-indigo-950 text-white flex items-center justify-between gap-4 border-b border-indigo-800">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-violet-500/30 border border-violet-400/30 flex items-center justify-center shrink-0">
                  <Brain className="w-5 h-5 text-violet-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base truncate">
                    {quizData?.quizTitle || `AI Practice Quiz: ${quizMaterial.title}`}
                  </h3>
                  <p className="text-xs text-indigo-200 truncate">
                    {quizData?.topicSummary || `${quizMaterial.subject} · ${quizMaterial.chapter}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setQuizMaterial(null)}
                className="p-2 rounded-xl bg-indigo-900/50 hover:bg-indigo-800 text-indigo-200 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {quizLoading ? (
                <div className="py-16 text-center space-y-3">
                  <Sparkles className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Reading "{quizMaterial.title}" & crafting practice questions...
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">This usually takes just a few seconds.</p>
                </div>
              ) : quizError ? (
                <div className="space-y-4">
                  <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-2xl text-xs">
                    {quizError}
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleGeneratePdfQuiz(quizMaterial)}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              ) : quizData && quizData.questions.length > 0 ? (
                <>
                  {quizSubmitted && (
                    <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          Quiz Score
                        </p>
                        <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                          {quizData.questions.filter((q) => quizAnswers[q.id] === q.correctAnswer).length} /{' '}
                          {quizData.questions.length} Correct
                        </p>
                      </div>
                      <button
                        onClick={() => handleGeneratePdfQuiz(quizMaterial)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>New Question Set</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-5">
                    {quizData.questions.map((q, qIdx) => {
                      const chosen = quizAnswers[q.id];
                      const isCorrect = chosen === q.correctAnswer;
                      return (
                        <div
                          key={q.id}
                          className="p-5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              Question {qIdx + 1} of {quizData.questions.length}
                            </span>
                            {quizSubmitted && (
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center space-x-1 ${
                                  isCorrect
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200'
                                }`}
                              >
                                {isCorrect ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                              </span>
                            )}
                          </div>

                          <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">{q.question}</p>

                          <div className="space-y-2">
                            {q.options.map((opt, oIdx) => {
                              const isSelected = chosen === oIdx;
                              const isRightOpt = oIdx === q.correctAnswer;
                              let cls =
                                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                              if (!quizSubmitted && isSelected) {
                                cls = 'bg-indigo-600 border-indigo-600 text-white font-semibold';
                              } else if (quizSubmitted && isRightOpt) {
                                cls =
                                  'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-bold';
                              } else if (quizSubmitted && isSelected && !isRightOpt) {
                                cls = 'bg-rose-100 dark:bg-rose-900/60 border-rose-500 text-rose-950 dark:text-rose-100 font-bold';
                              }

                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={quizSubmitted}
                                  onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center space-x-2.5 cursor-pointer disabled:cursor-default ${cls}`}
                                >
                                  <span className="font-bold shrink-0">{String.fromCharCode(65 + oIdx)}.</span>
                                  <span className="flex-1">{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {quizSubmitted && q.explanation && (
                            <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-bold text-indigo-700 dark:text-indigo-300">Explanation: </span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!quizSubmitted && (
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        disabled={Object.keys(quizAnswers).length < quizData.questions.length}
                        onClick={() => setQuizSubmitted(true)}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                      >
                        Check Answers ({Object.keys(quizAnswers).length}/{quizData.questions.length})
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

