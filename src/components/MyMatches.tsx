import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Users,
  Sparkles,
  Calendar,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Trash2,
} from 'lucide-react';

interface MyMatchesProps {
  onScheduleSessionWith: (buddyId: string, subject: string) => void;
  onStartInstantSession: (buddyId: string, subject: string) => void;
  setActiveTab: (tab: string) => void;
}

export const MyMatches: React.FC<MyMatchesProps> = ({
  onScheduleSessionWith,
  onStartInstantSession,
  setActiveTab,
}) => {
  const { currentUser, matches, users, acceptMatch, disableMatch } = useStudyBuddy();
  const [filterTab, setFilterTab] = useState<'all' | 'accepted' | 'recommended'>('all');

  const myMatches = matches.filter(
    (m) =>
      (m.student1Id === currentUser.id || m.student2Id === currentUser.id) &&
      m.status !== 'disabled'
  );

  const filtered = myMatches.filter((m) => {
    if (filterTab === 'accepted') return m.status === 'accepted';
    if (filterTab === 'recommended') return m.status === 'recommended';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 mb-2">
              <Users className="w-3.5 h-3.5" />
              Peer Network Directory
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              My StudyBuddy Matches
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Active peer connections and recommended academic partnerships.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('find-buddy')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Discover New Matches
          </button>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-2 mt-6 pt-6 border-t border-slate-100">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterTab === 'all'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Matches ({myMatches.length})
          </button>
          <button
            onClick={() => setFilterTab('accepted')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterTab === 'accepted'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Connected ({myMatches.filter((m) => m.status === 'accepted').length})
          </button>
          <button
            onClick={() => setFilterTab('recommended')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterTab === 'recommended'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            AI Suggestions ({myMatches.filter((m) => m.status === 'recommended').length})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No matches found in this category</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Use the AI matching engine to evaluate peers and establish your first StudyBuddy connection.
          </p>
          <button
            onClick={() => setActiveTab('find-buddy')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Scan Peer Network
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((match) => {
            const partnerId =
              match.student1Id === currentUser.id ? match.student2Id : match.student1Id;
            const partnerName =
              match.student1Id === currentUser.id ? match.student2Name : match.student1Name;
            const partner = users.find((u) => u.id === partnerId);
            const isPerfect = match.matchType === 'PERFECT_MATCH';

            return (
              <div
                key={match.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          partner?.avatar ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(partnerName)}`
                        }
                        alt={partnerName}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                      />
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{partnerName}</h3>
                        <p className="text-xs text-slate-500">
                          {partner?.grade || 'Grade 10'} • {partner?.section || 'Section A'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-black text-indigo-700">{match.score}%</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full block mt-0.5 ${
                          isPerfect
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isPerfect ? 'Perfect Match' : 'Mentor Match'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-slate-600">
                        <strong className="text-slate-800">Strengths:</strong>{' '}
                        {partner?.strengths.join(', ') || 'N/A'}
                      </div>
                      <div className="text-slate-600 mt-1">
                        <strong className="text-slate-800">Support Needed:</strong>{' '}
                        {partner?.needsHelp.join(', ') || 'N/A'}
                      </div>
                    </div>

                    {match.explanations && match.explanations.length > 0 && (
                      <p className="text-[11px] text-slate-500 italic">
                        "{match.explanations[0]}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  {match.status === 'recommended' ? (
                    <button
                      onClick={() => acceptMatch(match.id)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                    >
                      Accept Match
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          onScheduleSessionWith(
                            partnerId,
                            match.canHelpSubject || partner?.strengths[0] || 'Study Session'
                          )
                        }
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" /> Schedule
                      </button>
                      <button
                        onClick={() =>
                          onStartInstantSession(
                            partnerId,
                            match.canHelpSubject || partner?.strengths[0] || 'Live Study'
                          )
                        }
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" /> Live (+5 BB)
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (confirm(`Remove match with ${partnerName}?`)) {
                        disableMatch(match.id, 'User removed connection');
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove connection"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
