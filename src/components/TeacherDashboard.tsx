import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Coins,
  Users,
  Calendar,
  FolderDown,
  HelpCircle,
  MessageSquare,
  Search,
  Filter,
  Eye,
  X,
  Award,
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const {
    users,
    sessions,
    resources,
    approveStudentProfile,
    rejectStudentProfile,
    requestProfileCorrection,
    awardBrainBucks,
    toggleTeacherResourceApproval,
    currentUser,
  } = useStudyBuddy();

  const [activeSubTab, setActiveSubTab] = useState<
    'approvals' | 'students' | 'sessions' | 'resources'
  >('approvals');
  const [selectedStudentForBonus, setSelectedStudentForBonus] = useState<string | null>(null);
  const [bonusAmount, setBonusAmount] = useState<number>(5);
  const [bonusReason, setBonusReason] = useState<string>('Exemplary peer tutoring and mentorship');

  const [reviewCommentModal, setReviewCommentModal] = useState<{
    userId: string;
    userName: string;
    action: 'correction' | 'reject';
  } | null>(null);
  const [reviewComment, setReviewComment] = useState('');

  const pendingStudents = users.filter(
    (u) => u.role === 'student' && u.status === 'pending_approval'
  );
  const approvedStudents = users.filter((u) => u.role === 'student' && u.status === 'approved');
  const needsCorrectionStudents = users.filter(
    (u) => u.role === 'student' && u.status === 'needs_correction'
  );

  const handleApprove = (userId: string) => {
    approveStudentProfile(userId);
  };

  const handleReviewActionSubmit = () => {
    if (!reviewCommentModal) return;
    if (reviewCommentModal.action === 'correction') {
      requestProfileCorrection(reviewCommentModal.userId, reviewComment);
    } else {
      rejectStudentProfile(reviewCommentModal.userId, reviewComment);
    }
    setReviewCommentModal(null);
    setReviewComment('');
  };

  const handleAwardBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForBonus) return;
    awardBrainBucks(
      selectedStudentForBonus,
      Number(bonusAmount),
      bonusReason,
      'ADMIN_BONUS'
    );
    setSelectedStudentForBonus(null);
    setBonusReason('Exemplary peer tutoring and mentorship');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-950/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-sky-200 mb-2 border border-white/20">
              <GraduationCap className="w-3.5 h-3.5 text-sky-300" />
              Teacher & Staff Verification Portal
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Classroom & Peer Network Oversight
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Verify student profiles for safe AI matching, supervise study session completions, and moderate learning materials.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-4 py-2 bg-indigo-500/20 border border-indigo-400/30 rounded-2xl text-xs text-sky-200">
              <span className="font-bold text-white text-base block">
                {pendingStudents.length}
              </span>
              Pending Profile Approvals
            </div>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-6 border-t border-white/10">
          <button
            onClick={() => setActiveSubTab('approvals')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'approvals'
                ? 'bg-white text-indigo-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Pending Approvals ({pendingStudents.length})
          </button>
          <button
            onClick={() => setActiveSubTab('students')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'students'
                ? 'bg-white text-indigo-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Student Roster ({approvedStudents.length})
          </button>
          <button
            onClick={() => setActiveSubTab('sessions')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'sessions'
                ? 'bg-white text-indigo-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            All Study Sessions ({sessions.length})
          </button>
          <button
            onClick={() => setActiveSubTab('resources')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'resources'
                ? 'bg-white text-indigo-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Resource Moderation ({resources.length})
          </button>
        </div>
      </div>

      {/* Sub Tab: Pending Approvals */}
      {activeSubTab === 'approvals' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Student Profiles Requiring Verification ({pendingStudents.length})
            </h3>
            <span className="text-xs text-slate-500">
              Approved students appear immediately in AI matching recommendations.
            </span>
          </div>

          {pendingStudents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h4 className="text-base font-bold text-slate-900">All student profiles verified!</h4>
              <p className="text-xs text-slate-500 mt-1">
                No students currently waiting in the approval queue.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingStudents.map((student) => (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-amber-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        student.avatar ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(student.name)}`
                      }
                      alt={student.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-base">{student.name}</h4>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {student.grade} • {student.section}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          ID: {student.studentId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{student.email}</p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                        <div className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold">
                          Can Help: <strong className="text-emerald-700">{student.strengths.join(', ') || 'None'}</strong>
                        </div>
                        <div className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200 font-semibold">
                          Needs Support: <strong className="text-sky-700">{student.needsHelp.join(', ') || 'None'}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(student.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve Profile
                    </button>
                    <button
                      onClick={() =>
                        setReviewCommentModal({
                          userId: student.id,
                          userName: student.name,
                          action: 'correction',
                        })
                      }
                      className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-xl border border-amber-200 cursor-pointer"
                    >
                      Request Correction
                    </button>
                    <button
                      onClick={() =>
                        setReviewCommentModal({
                          userId: student.id,
                          userName: student.name,
                          action: 'reject',
                        })
                      }
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub Tab: Student Roster & Bonus Recognition */}
      {activeSubTab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Active Student Roster</h3>
            <span className="text-xs text-slate-500">{approvedStudents.length} Active Students</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-3">Grade & ID</th>
                  <th className="py-3 px-3">Strengths</th>
                  <th className="py-3 px-3">Support Areas</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users
                  .filter((u) => u.role === 'student')
                  .map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={
                              student.avatar ||
                              `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(student.name)}`
                            }
                            alt={student.name}
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{student.name}</span>
                            <span className="text-[10px] text-slate-400">{student.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600">
                        {student.grade || 'N/A'} • {student.studentId}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        <span className="text-emerald-700 font-medium">
                          {student.strengths.join(', ') || '-'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        <span className="text-sky-700 font-medium">
                          {student.needsHelp.join(', ') || '-'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            student.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : student.status === 'pending_approval'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {student.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => setSelectedStudentForBonus(student.id)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-lg border border-amber-200 flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          Award Bonus BB
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub Tab: All Study Sessions */}
      {activeSubTab === 'sessions' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Supervised Study Sessions</h3>
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold px-2 py-0.5 bg-indigo-100 text-indigo-900 rounded">
                      {s.subject}
                    </span>
                    <strong className="text-slate-900">{s.title}</strong>
                    <span className="text-slate-400">({s.date} at {s.time})</span>
                  </div>
                  <p className="text-slate-500 mt-1">
                    Host: <strong className="text-slate-700">{s.hostStudentName}</strong> • Partner:{' '}
                    <strong className="text-slate-700">{s.participantStudentName}</strong> • Topic: {s.topic}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                    s.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : s.status === 'in_progress'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {s.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub Tab: Resource Moderation */}
      {activeSubTab === 'resources' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Curated Learning Material Moderation</h3>
          <div className="space-y-3">
            {resources.map((res) => (
              <div
                key={res.id}
                className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded uppercase text-[10px]">
                      {res.type}
                    </span>
                    <strong className="text-slate-900">{res.title}</strong>
                    <span className="text-slate-400">({res.subject} • {res.grade})</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{res.description}</p>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Uploaded by {res.authorDisplayName}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleTeacherResourceApproval(res.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                      res.isTeacherApproved
                        ? 'bg-indigo-100 text-indigo-900 hover:bg-indigo-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    {res.isTeacherApproved ? '✓ Approved' : 'Verify & Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Award Bonus Brain Bucks */}
      {selectedStudentForBonus && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-900">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Award Teacher Recognition</h3>
              </div>
              <button
                onClick={() => setSelectedStudentForBonus(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAwardBonus} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recipient Student
                </label>
                <p className="text-xs font-semibold text-slate-900 bg-slate-100 p-2.5 rounded-xl">
                  {users.find((u) => u.id === selectedStudentForBonus)?.name}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Brain Bucks Amount
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={bonusAmount}
                  onChange={(e) => setBonusAmount(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Official Commendation Reason
                </label>
                <input
                  type="text"
                  value={bonusReason}
                  onChange={(e) => setBonusReason(e.target.value)}
                  placeholder="e.g. Outstanding assistance during chemistry lab prep"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForBonus(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-xs"
                >
                  Disburse Recognition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Review Comment / Request Correction */}
      {reviewCommentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {reviewCommentModal.action === 'correction'
                  ? 'Request Profile Correction'
                  : 'Reject Profile Submission'}
              </h3>
              <button
                onClick={() => setReviewCommentModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs text-slate-600 mb-2">
                Provide feedback to <strong>{reviewCommentModal.userName}</strong> on what needs to be updated:
              </p>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="e.g. Please specify at least two subjects you can assist peers with and update your official school ID."
                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setReviewCommentModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleReviewActionSubmit}
                className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-xs"
              >
                Send Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
