import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Trophy,
  Medal,
  Award,
  Flame,
  Coins,
  Calendar,
  Sparkles,
  Users,
  CheckCircle2,
} from 'lucide-react';

export const LeaderboardView: React.FC = () => {
  const { users, getBalance, transactions, currentUser } = useStudyBuddy();
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'all_time'>('weekly');

  const students = users
    .filter((u) => u.role === 'student' && u.status === 'approved')
    .map((student) => {
      // Calculate eligible transactions based on timeframe
      const studentTx = transactions.filter((t) => t.studentId === student.id && t.amount > 0);
      const earned = studentTx.reduce((sum, t) => sum + t.amount, 0);
      const sessionsCount = studentTx.filter((t) => t.type === 'SESSION_COMPLETED').length;
      const peerHelpCount = studentTx.filter((t) => t.type === 'HELP_STUDENT').length;

      return {
        ...student,
        weeklyPoints: earned, // In a production setup, filter by week timestamp
        sessionsCount,
        peerHelpCount,
      };
    })
    .sort((a, b) => b.weeklyPoints - a.weeklyPoints);

  const topThree = students.slice(0, 3);
  const remaining = students.slice(3);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-bold text-purple-700 mb-2">
              <Trophy className="w-3.5 h-3.5" />
              Community Recognition
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Weekly Peer Leaderboard
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Recognizing helpful participation and peer teaching across school grades, not exam marks.
            </p>
          </div>

          {/* Timeframe selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                timeframe === 'weekly' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                timeframe === 'monthly' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setTimeframe('all_time')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                timeframe === 'all_time' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
              }`}
            >
              All Time
            </button>
          </div>
        </div>
      </div>

      {/* Podium for Top 3 */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* Rank 2 - Silver */}
          {topThree[1] && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center shadow-xs flex flex-col items-center order-2 md:order-1">
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-black text-sm flex items-center justify-center mb-2 border border-slate-300">
                2
              </div>
              <img
                src={
                  topThree[1].avatar ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topThree[1].name)}`
                }
                alt={topThree[1].name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 mb-3"
              />
              <h3 className="font-bold text-slate-900 text-base">{topThree[1].name}</h3>
              <p className="text-xs text-slate-500 mb-3">{topThree[1].grade || 'Grade 10'}</p>
              <div className="px-3.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                {topThree[1].weeklyPoints} BB Earned
              </div>
            </div>
          )}

          {/* Rank 1 - Gold (Elevated) */}
          {topThree[0] && (
            <div className="bg-gradient-to-b from-amber-50 to-white rounded-3xl border-2 border-amber-300 p-7 text-center shadow-lg flex flex-col items-center order-1 md:order-2 md:-translate-y-2">
              <div className="w-10 h-10 rounded-full bg-amber-400 text-amber-950 font-black text-base flex items-center justify-center mb-2 shadow-md shadow-amber-200">
                👑 1
              </div>
              <img
                src={
                  topThree[0].avatar ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topThree[0].name)}`
                }
                alt={topThree[0].name}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-amber-300 mb-3 shadow-sm"
              />
              <h3 className="font-extrabold text-slate-900 text-lg">{topThree[0].name}</h3>
              <p className="text-xs font-semibold text-amber-700 mb-3">
                {topThree[0].grade || 'Grade 10'} • Top Peer Contributor
              </p>
              <div className="px-4 py-1.5 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                <Coins className="w-4 h-4 fill-current" />
                {topThree[0].weeklyPoints} BB Earned
              </div>
            </div>
          )}

          {/* Rank 3 - Bronze */}
          {topThree[2] && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center shadow-xs flex flex-col items-center order-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 font-black text-sm flex items-center justify-center mb-2 border border-amber-200">
                3
              </div>
              <img
                src={
                  topThree[2].avatar ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topThree[2].name)}`
                }
                alt={topThree[2].name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-200 mb-3"
              />
              <h3 className="font-bold text-slate-900 text-base">{topThree[2].name}</h3>
              <p className="text-xs text-slate-500 mb-3">{topThree[2].grade || 'Grade 9'}</p>
              <div className="px-3.5 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold flex items-center gap-1 border border-amber-200">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                {topThree[2].weeklyPoints} BB Earned
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4">Complete Student Rankings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Rank</th>
                <th className="py-3 px-3">Student</th>
                <th className="py-3 px-3">Cohort</th>
                <th className="py-3 px-3">Strengths (Help Offered)</th>
                <th className="py-3 px-3 text-center">Sessions Done</th>
                <th className="py-3 px-3 text-right">Weekly BB</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student, idx) => {
                const isCurrent = student.id === currentUser.id;
                return (
                  <tr
                    key={student.id}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      isCurrent ? 'bg-indigo-50/50 font-semibold' : ''
                    }`}
                  >
                    <td className="py-3.5 px-3 font-bold text-slate-700">
                      {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : `#${idx + 1}`}
                    </td>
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
                          {isCurrent && (
                            <span className="text-[10px] text-indigo-600 font-bold">You</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">{student.grade || 'Grade 10'}</td>
                    <td className="py-3.5 px-3 text-slate-700">
                      <div className="flex flex-wrap gap-1">
                        {student.strengths.slice(0, 2).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-slate-700">
                      {student.sessionsCount}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-sm text-indigo-700">
                      {student.weeklyPoints} BB
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
