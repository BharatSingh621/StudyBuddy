import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Calendar,
  Plus,
  Play,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  Users,
  Search,
  Filter,
  X,
} from 'lucide-react';

interface SessionsViewProps {
  onStartLiveSession: (sessionId: string) => void;
  onOpenScheduleModalWith?: (buddyId?: string, subject?: string) => void;
}

export const SessionsView: React.FC<SessionsViewProps> = ({
  onStartLiveSession,
}) => {
  const { currentUser, sessions, users, subjects, scheduleSession, cancelSession } =
    useStudyBuddy();

  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showNewModal, setShowNewModal] = useState(false);

  // New Session Form State
  const [partnerId, setPartnerId] = useState(
    users.find((u) => u.id !== currentUser.id && u.role === 'student')?.id || ''
  );
  const [subject, setSubject] = useState('Mathematics');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('16:30');
  const [duration, setDuration] = useState(45);

  const eligiblePartners = users.filter(
    (u) => u.id !== currentUser.id && u.role === 'student' && u.status === 'approved'
  );

  const mySessions =
    currentUser.role === 'student'
      ? sessions.filter(
          (s) => s.hostStudentId === currentUser.id || s.participantStudentId === currentUser.id
        )
      : sessions;

  const filteredSessions = mySessions.filter((s) => {
    if (filterStatus === 'ALL') return true;
    return s.status.toUpperCase() === filterStatus;
  });

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const partner = users.find((u) => u.id === partnerId);
    if (!partner) return;

    scheduleSession({
      title: title || `${subject} Study Session with ${partner.name}`,
      subject,
      topic: topic || 'General Topic Review',
      date,
      time,
      durationMinutes: Number(duration),
      hostStudentId: currentUser.id,
      hostStudentName: currentUser.name,
      participantStudentId: partner.id,
      participantStudentName: partner.name,
      status: 'scheduled',
      sharedNotes: `# Session: ${title || subject}\n- Objective:\n- Problem 1:\n- Solution Verification:\n`,
    });

    setShowNewModal(false);
    setTitle('');
    setTopic('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 mb-2">
              <Calendar className="w-3.5 h-3.5" />
              Collaborative Study Sessions
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Study Sessions
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Schedule, conduct, and verify peer academic sessions to earn Brain Bucks.
            </p>
          </div>

          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Schedule New Session
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-6 border-t border-slate-100">
          {['ALL', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
          <span className="text-xs text-slate-400 ml-auto font-medium">
            {filteredSessions.length} session(s) listed
          </span>
        </div>
      </div>

      {/* Session Cards List */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No study sessions found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Schedule a collaborative study session with an approved peer buddy.
          </p>
          <button
            onClick={() => setShowNewModal(true)}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Schedule a Session
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => {
            const isLive = session.status === 'in_progress';
            const isCompleted = session.status === 'completed';
            const partnerName =
              session.hostStudentId === currentUser.id
                ? session.participantStudentName
                : session.hostStudentName;

            return (
              <div
                key={session.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isLive
                    ? 'border-indigo-300 ring-2 ring-indigo-500/20 bg-indigo-50/20'
                    : isCompleted
                    ? 'border-slate-200/80 bg-white'
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                      {session.subject}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : isLive
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
                          : session.status === 'cancelled'
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {session.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {session.date} at {session.time} ({session.durationMinutes} mins)
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{session.title}</h3>

                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                    <span>
                      Partner: <strong className="text-slate-800">{partnerName}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Topic: <span className="text-slate-800 font-medium">{session.topic}</span>
                    </span>
                  </div>

                  {session.completionNotes && (
                    <div className="mt-2 text-xs text-emerald-800 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-100 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Verified Outcome:</strong> {session.completionNotes}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {isCompleted ? (
                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                      <Coins className="w-3.5 h-3.5 text-amber-600" />
                      +5 BB Awarded
                    </div>
                  ) : session.status === 'cancelled' ? (
                    <span className="text-xs text-slate-400 italic">Session cancelled</span>
                  ) : (
                    <>
                      <button
                        onClick={() => onStartLiveSession(session.id)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                          isLive
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                            : 'bg-amber-500 hover:bg-amber-600 text-white'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {isLive ? 'Rejoin Live Room' : 'Start Live Study'}
                      </button>

                      <button
                        onClick={() => {
                          if (confirm('Cancel this scheduled session?')) {
                            cancelSession(session.id);
                          }
                        }}
                        className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule New Session Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <Calendar className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Schedule Study Session</h3>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select StudyBuddy Peer
                </label>
                <select
                  value={partnerId}
                  onChange={(e) => setPartnerId(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                >
                  {eligiblePartners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.grade} • Strengths: {p.strengths.join(', ')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={25}>25 Minutes (Pomodoro)</option>
                    <option value={45}>45 Minutes (Standard)</option>
                    <option value={60}>60 Minutes (Deep Dive)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Session Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Trigonometric Proofs & Identity Practice"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Topic / Objectives</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Chapter 8 exercises 8.1 to 8.4"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs"
                >
                  Confirm & Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
