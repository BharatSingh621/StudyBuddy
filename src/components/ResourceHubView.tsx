import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  FolderDown,
  Plus,
  Lock,
  Unlock,
  Coins,
  FileText,
  CheckCircle2,
  Download,
  Filter,
  Eye,
  X,
  BookOpen,
} from 'lucide-react';

export const ResourceHubView: React.FC = () => {
  const {
    currentUser,
    resources,
    subjects,
    unlockResource,
    uploadResource,
    getBalance,
    settings,
  } = useStudyBuddy();

  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewingResource, setPreviewingResource] = useState<any | null>(null);

  // New Resource Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [grade, setGrade] = useState(currentUser.grade || 'Grade 10');
  const [type, setType] = useState<'notes' | 'cheatsheet' | 'practice_test' | 'summary' | 'flashcards'>('notes');
  const [description, setDescription] = useState('');
  const [costBB, setCostBB] = useState(3);
  const [content, setContent] = useState('');

  const currentBalance = getBalance(currentUser.id);

  const filteredResources = resources.filter((r) => {
    if (filterSubject !== 'ALL' && r.subject !== filterSubject) return false;
    if (filterType !== 'ALL' && r.type !== filterType) return false;
    return true;
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    uploadResource({
      title,
      subject,
      grade,
      type,
      description,
      unlockCostBB: Number(costBB),
      authorStudentId: currentUser.id,
      authorDisplayName: currentUser.name,
      contentPreview: content || description,
      fileUrl: '#',
      fileSizeBytes: '1.2 MB',
      isTeacherApproved: currentUser.role === 'teacher' || currentUser.role === 'admin',
    });

    setShowUploadModal(false);
    setTitle('');
    setDescription('');
    setContent('');
  };

  const handleUnlock = (resId: string, cost: number) => {
    if (currentBalance < cost) {
      alert(`Insufficient Brain Bucks! You need ${cost} BB (Current: ${currentBalance} BB). Complete study sessions or help peers to earn more.`);
      return;
    }
    unlockResource(resId);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 mb-2">
              <FolderDown className="w-3.5 h-3.5" />
              Verified Academic Library
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Study Resource Hub
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Teacher-verified study sheets, unit summaries, and student notes. Unlock using Brain Bucks or upload your own to earn recognition.
            </p>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Upload Study Material
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-6 border-t border-slate-100">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Formats</option>
            <option value="notes">Lecture Notes</option>
            <option value="cheatsheet">Formula Cheatsheets</option>
            <option value="practice_test">Practice Problems</option>
            <option value="summary">Chapter Summaries</option>
            <option value="flashcards">Flashcards</option>
          </select>

          <div className="text-xs text-slate-500 ml-auto flex items-center gap-1.5">
            <span>Your Balance:</span>
            <strong className="text-amber-700 font-extrabold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {currentBalance} BB
            </strong>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {filteredResources.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No resources found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your subject or type filters, or upload your own notes to start sharing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((res) => {
            const isUnlocked = res.unlockedByStudentIds.includes(currentUser.id) || res.authorStudentId === currentUser.id;
            const isAuthor = res.authorStudentId === currentUser.id;

            return (
              <div
                key={res.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 uppercase tracking-wide">
                      {res.type.replace('_', ' ')}
                    </span>
                    {res.isTeacherApproved && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-indigo-600" />
                        Teacher Approved
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">{res.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {res.subject} • {res.grade}
                  </p>

                  <p className="text-xs text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
                    {res.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-400">
                    By <strong className="text-slate-700">{res.authorDisplayName}</strong>
                  </div>

                  {isUnlocked ? (
                    <button
                      onClick={() => setPreviewingResource(res)}
                      className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Material
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnlock(res.id, res.unlockCostBB)}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Unlock ({res.unlockCostBB} BB)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Material Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <FolderDown className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Upload Study Material</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resource Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Physics Optics Complete Formulas & Ray Diagrams"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Format Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="notes">Lecture Notes</option>
                    <option value="cheatsheet">Formula Cheatsheet</option>
                    <option value="practice_test">Practice Problems</option>
                    <option value="summary">Chapter Summary</option>
                    <option value="flashcards">Flashcards</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Summary Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize what topics, chapters, and problem sets this document covers..."
                  required
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Document Text / Key Notes Content
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste formulas, key bullet points, or document transcript here..."
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl font-mono text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Grade Target</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                    <option value="Grade 11">Grade 11</option>
                    <option value="Grade 12">Grade 12</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unlock Cost (BB)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={costBB}
                    onChange={(e) => setCostBB(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                >
                  Publish Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resource Viewer Modal */}
      {previewingResource && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 uppercase">
                  {previewingResource.type}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{previewingResource.title}</h3>
                <p className="text-xs text-slate-500">
                  {previewingResource.subject} • {previewingResource.grade} • Contributed by {previewingResource.authorDisplayName}
                </p>
              </div>
              <button
                onClick={() => setPreviewingResource(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                {previewingResource.contentPreview || previewingResource.description}
              </pre>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <span className="text-xs text-slate-400">File size: {previewingResource.fileSizeBytes || '1.2 MB'}</span>
              <button
                onClick={() => {
                  alert('Document downloaded to your local study folder.');
                  setPreviewingResource(null);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Download Study Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
