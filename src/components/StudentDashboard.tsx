import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Sparkles,
  Coins,
  Users,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderDown,
  AlertCircle,
  Play,
  Trophy,
  Flame,
  BookOpen,
} from 'lucide-react';

interface StudentDashboardProps {
  setActiveTab: (tab: string) => void;
  onOpenProfile: () => void;
  onStartSession: (sessionId: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  setActiveTab,
  onOpenProfile,
  onStartSession,
}) => {
  const {
    currentUser,
    users,
    matches,
    sessions,
    transactions,
    getBalance,
    resources,
    settings,
  } = useStudyBuddy();

  const balance = getBalance(currentUser.id);
  const myMatches = matches.filter(
    (m) => m.student1Id === currentUser.id || m.student2Id === currentUser.id
  );
  const perfectMatchesCount = myMatches.filter((m) => m.matchType === 'PERFECT_MATCH').length;
  const mentorMatchesCount = myMatches.filter((m) => m.matchType === 'MENTOR_MATCH').length;

  const mySessions = sessions.filter(
    (s) => s.hostStudentId === currentUser.id || s.participantStudentId === currentUser.id
  );
  const completedSessions = mySessions.filter((s) => s.status === 'completed');
  const upcomingSessions = mySessions.filter(
    (s) => s.status === 'scheduled' || s.status === 'in_progress'
  );

  // Calculate current student's weekly leaderboard position
  const studentRankings = users
    .filter((u) => u.role === 'student')
    .map((u) => ({
      id: u.id,
      name: u.name,
      balance: getBalance(u.id),
    }))
    .sort((a, b) => b.balance - a.balance);

  const myRank = studentRankings.findIndex((s) => s.id === currentUser.id) + 1;

  const isApproved = currentUser.status === 'approved';

  return (
    <div className="space-y-6">
      {/* Profile Notice if not approved */}
      {!isApproved && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-900">
                {currentUser.status === 'pending_approval'
                  ? 'Your profile is awaiting teacher verification'
                  : currentUser.status === 'needs_correction'
                  ? 'Teacher requested changes on your profile'
                  : 'Complete your profile to unlock AI matching'}
              </h3>
              <p className="text-xs text-amber-700 mt-0.5">
                {currentUser.reviewComment
                  ? `Feedback: "${currentUser.reviewComment}"`
                  : 'School safety policy requires teacher or administrator approval before appearing in peer match results.'}
              </p>
            </div>
          </div>
          <button
            onClick={onOpenProfile}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors shrink-0 shadow-sm"
          >
            Review & Edit Profile
          </button>
        </div>
      )}

      {/* Hero / Vision Formula Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            School Peer Learning Network
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Welcome back, {currentUser.name}
          </h1>
          <p className="mt-2 text-gray-600 text-sm sm:text-base leading-relaxed">
            <strong className="text-gray-900 font-semibold">I can help you + You can help me = Perfect Study Match.</strong>{' '}
            Collaborate with peers in {currentUser.grade || 'your grade'}, solve challenging topics together, and earn verified Brain Bucks.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('find-buddy')}
              className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-white" />
              Find StudyBuddy
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-gray-50 text-gray-700 font-medium text-sm transition-colors border border-gray-200 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-gray-400" />
              My Study Sessions
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Brain Bucks Balance */}
        <div
          onClick={() => setActiveTab('brain-bucks')}
          className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Brain Bucks
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {balance}
            </span>
            <span className="text-xs font-semibold text-amber-600">BB</span>
          </div>
          <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
            <span className="text-green-600 font-medium">+{settings.brainBucksRewards.completeSession} BB</span> / verified session
          </p>
        </div>

        {/* Study Matches */}
        <div
          onClick={() => setActiveTab('matches')}
          className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Active Matches
            </span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {myMatches.length}
            </span>
            <span className="text-xs font-semibold text-indigo-600">Buddies</span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            <span className="text-indigo-600 font-medium">{perfectMatchesCount}</span> Perfect •{' '}
            <span className="text-gray-600 font-medium">{mentorMatchesCount}</span> Mentor
          </p>
        </div>

        {/* Completed Sessions */}
        <div
          onClick={() => setActiveTab('sessions')}
          className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Sessions Done
            </span>
            <div className="p-2 rounded-lg bg-green-50 text-green-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {completedSessions.length}
            </span>
            <span className="text-xs font-semibold text-green-600">Verified</span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {upcomingSessions.length} session(s) scheduled
          </p>
        </div>

        {/* Weekly Rank */}
        <div
          onClick={() => setActiveTab('leaderboard')}
          className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Weekly Rank
            </span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              #{myRank || 1}
            </span>
            <span className="text-xs font-semibold text-purple-600">Leaderboard</span>
          </div>
          <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Active Helper Status
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Upcoming Sessions & Recommended StudyBuddies */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active / Scheduled Sessions */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gray-50 text-indigo-600">
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">Study Sessions</h2>
              </div>
              <button
                onClick={() => setActiveTab('sessions')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="text-center py-8 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">No sessions scheduled right now</p>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  Find a StudyBuddy match or schedule a peer support session to start earning Brain Bucks!
                </p>
                <button
                  onClick={() => setActiveTab('find-buddy')}
                  className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Find a StudyBuddy
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSessions.map((session) => {
                  const isLive = session.status === 'in_progress';
                  const partnerName =
                    session.hostStudentId === currentUser.id
                      ? session.participantStudentName
                      : session.hostStudentName;

                  return (
                    <div
                      key={session.id}
                      className={`p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isLive
                          ? 'bg-indigo-50/50 border-indigo-200'
                          : 'bg-gray-50/50 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {session.subject}
                          </span>
                          {isLive && (
                            <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-100">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Live Room
                            </span>
                          )}
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {session.date} at {session.time} ({session.durationMinutes}m)
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900 mt-1.5">{session.title}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Partner: <strong className="text-gray-700 font-medium">{partnerName}</strong> • Topic: {session.topic}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => onStartSession(session.id)}
                          className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm ${
                            isLive
                              ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {isLive ? 'Rejoin Live Room' : 'Start / Join Session'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Academic Strengths & Needs Summary Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gray-50 text-indigo-600">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">Your Academic Profile</h2>
              </div>
              <button
                onClick={onOpenProfile}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Edit Preferences
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  I Can Help With (Strengths)
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {currentUser.strengths.length > 0 ? (
                    currentUser.strengths.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-md bg-white text-gray-800 text-xs font-medium border border-gray-200 shadow-2xs"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400 italic">No strengths selected</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  I Need Support In
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {currentUser.needsHelp.length > 0 ? (
                    currentUser.needsHelp.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-md bg-white text-gray-800 text-xs font-medium border border-gray-200 shadow-2xs"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400 italic">No support areas selected</span>
                  )}
                </div>
              </div>
            </div>

            {currentUser.availability && currentUser.availability.length > 0 && (
              <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-600">
                <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="font-semibold text-gray-700">Preferred Study Times:</span>
                <span className="truncate">{currentUser.availability.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Quick Resource Hub & Recent Brain Bucks Ledger */}
        <div className="space-y-6">
          {/* Quick Resource Hub Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gray-50 text-green-600">
                  <FolderDown className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900">Study Resources</h3>
              </div>
              <button
                onClick={() => setActiveTab('resources')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Browse Hub
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Verified notes and cheat sheets from top peers and teachers.
            </p>

            <div className="space-y-2">
              {resources.slice(0, 2).map((res) => (
                <div
                  key={res.id}
                  onClick={() => setActiveTab('resources')}
                  className="p-3 rounded-lg bg-gray-50 hover:bg-gray-100/70 transition-colors cursor-pointer border border-gray-200 flex items-center justify-between gap-2"
                >
                  <div className="truncate">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 block">
                      {res.type}
                    </span>
                    <p className="text-xs font-medium text-gray-800 truncate">{res.title}</p>
                  </div>
                  <span className="text-xs font-medium text-amber-800 shrink-0 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {res.unlockCostBB} BB
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Brain Bucks Activity */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gray-50 text-amber-600">
                  <Coins className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900">Recent Brain Bucks</h3>
              </div>
              <button
                onClick={() => setActiveTab('brain-bucks')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View Ledger
              </button>
            </div>

            <div className="space-y-2.5">
              {transactions
                .filter((t) => t.studentId === currentUser.id)
                .slice(0, 3)
                .map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between text-xs py-2 border-b border-gray-100 last:border-0"
                  >
                    <div className="pr-2">
                      <p className="font-medium text-gray-800 line-clamp-1">{tx.reason}</p>
                      <span className="text-[10px] text-gray-400">{tx.createdAt}</span>
                    </div>
                    <span
                      className={`font-semibold shrink-0 text-sm ${
                        tx.amount > 0 ? 'text-green-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} BB
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
