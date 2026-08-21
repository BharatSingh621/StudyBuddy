import React, { useState, useEffect } from 'react';
import { useStudyBuddy } from '../lib/store';
import { runAiMatching, MatchingResult } from '../lib/aiMatching';
import {
  Sparkles,
  Users,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Zap,
  ArrowRight,
  BookOpen,
  Clock,
  ShieldCheck,
  Award,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface FindStudyBuddyProps {
  onScheduleSessionWith: (buddyId: string, subject: string) => void;
  onStartInstantSession: (buddyId: string, subject: string) => void;
  setActiveTab: (tab: string) => void;
}

export const FindStudyBuddy: React.FC<FindStudyBuddyProps> = ({
  onScheduleSessionWith,
  onStartInstantSession,
  setActiveTab,
}) => {
  const { currentUser, users, matches, saveMatchRecommendation, acceptMatch, subjects, settings } =
    useStudyBuddy();

  const [isLoading, setIsLoading] = useState(false);
  const [matchingResults, setMatchingResults] = useState<MatchingResult[]>([]);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('ALL');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>('ALL');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [matchingSource, setMatchingSource] = useState<string>('gemini_ai');

  // Trigger matching on mount or when user clicks re-run
  const triggerMatching = async () => {
    setIsLoading(true);
    try {
      const results = await runAiMatching(
        currentUser,
        users,
        settings.enableAiExplanations
      );
      setMatchingResults(results);
    } catch (err) {
      console.error('Error running matching:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    triggerMatching();
  }, [currentUser.id, currentUser.strengths, currentUser.needsHelp, users]);

  const filteredResults = matchingResults.filter((item) => {
    const candidate = users.find((u) => u.id === item.candidateId);
    if (!candidate) return false;

    if (selectedGradeFilter !== 'ALL' && candidate.grade !== selectedGradeFilter) {
      return false;
    }

    if (selectedSubjectFilter !== 'ALL') {
      const hasSubject =
        candidate.strengths.includes(selectedSubjectFilter) ||
        candidate.needsHelp.includes(selectedSubjectFilter);
      if (!hasSubject) return false;
    }

    return true;
  });

  const getExistingMatchStatus = (candidateId: string) => {
    const existing = matches.find(
      (m) =>
        (m.student1Id === currentUser.id && m.student2Id === candidateId) ||
        (m.student1Id === candidateId && m.student2Id === currentUser.id)
    );
    return existing ? existing.status : null;
  };

  const handleAcceptAndConnect = (result: MatchingResult) => {
    const existing = matches.find(
      (m) =>
        (m.student1Id === currentUser.id && m.student2Id === result.candidateId) ||
        (m.student1Id === result.candidateId && m.student2Id === currentUser.id)
    );

    if (existing) {
      acceptMatch(existing.id);
    } else {
      saveMatchRecommendation({
        id: `match-${Date.now()}`,
        student1Id: currentUser.id,
        student2Id: result.candidateId,
        student1Name: currentUser.name,
        student2Name: result.candidateName,
        student1Grade: currentUser.grade,
        student2Grade: result.candidateGrade,
        matchType: result.matchType,
        score: result.score,
        explanations: result.explanations,
        status: 'accepted',
        canHelpSubject: result.canHelpSubject,
        needsHelpSubject: result.needsHelpSubject,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        acceptedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Core Formula */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              AI Matching Engine v1.0
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Find Your StudyBuddy
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Evaluating approved peers using mutual subject synergy, cohort pacing, schedule overlap, and verified session outcomes.
            </p>
          </div>

          <button
            onClick={triggerMatching}
            disabled={isLoading}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Scanning Peer Network...' : 'Re-run AI Matching'}
          </button>
        </div>

        {/* Filters Bar */}
        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </div>

          {/* Subject Filter */}
          <select
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.name}>
                {sub.name}
              </option>
            ))}
          </select>

          {/* Grade Filter */}
          <select
            value={selectedGradeFilter}
            onChange={(e) => setSelectedGradeFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Grades</option>
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
            <option value="Grade 11">Grade 11</option>
            <option value="Grade 12">Grade 12</option>
          </select>

          <span className="text-xs text-slate-400 ml-auto font-medium">
            Showing <strong className="text-slate-700">{filteredResults.length}</strong> compatible match candidates
          </span>
        </div>
      </div>

      {/* Matching Results List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Evaluating Student Subject Matrices...</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Our AI engine is checking strengths and support needs across verified student profiles to find reciprocal matches.
          </p>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No matching peers found for selected filters</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try adjusting your subject or grade filters, or update your profile strengths and needs to broaden compatibility.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredResults.map((result) => {
            const candidate = users.find((u) => u.id === result.candidateId);
            if (!candidate) return null;

            const isExpanded = expandedMatchId === result.candidateId;
            const matchStatus = getExistingMatchStatus(result.candidateId);
            const isPerfectMatch = result.matchType === 'PERFECT_MATCH';

            return (
              <div
                key={result.candidateId}
                className={`bg-white rounded-2xl border transition-all shadow-xs overflow-hidden ${
                  isPerfectMatch
                    ? 'border-indigo-200 ring-1 ring-indigo-500/10'
                    : 'border-slate-200/90'
                }`}
              >
                {/* Card Top Row */}
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {/* User Info & Score */}
                    <div className="flex items-start gap-4">
                      <img
                        src={
                          candidate.avatar ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(candidate.name)}`
                        }
                        alt={candidate.name}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shrink-0 shadow-xs"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">{candidate.name}</h3>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {candidate.grade || 'Student'} • {candidate.section || 'General'}
                          </span>
                          {/* Match Type Badge */}
                          <span
                            className={`text-xs font-extrabold px-3 py-0.5 rounded-full flex items-center gap-1 ${
                              isPerfectMatch
                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xs'
                                : 'bg-amber-100 text-amber-900 border border-amber-200'
                            }`}
                          >
                            <Sparkles className="w-3 h-3" />
                            {isPerfectMatch ? 'Perfect Study Match' : 'Mentor Match'}
                          </span>
                        </div>

                        {/* Mutual Exchange Formula Line */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold">
                            <span>Can teach:</span>
                            <strong className="text-emerald-700">{candidate.strengths.join(', ')}</strong>
                          </div>
                          <span className="text-slate-400 font-bold">⇄</span>
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200 font-semibold">
                            <span>Needs help:</span>
                            <strong className="text-sky-700">{candidate.needsHelp.join(', ')}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Compatibility Score Circle / Gauge */}
                    <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-2 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-2xl sm:text-3xl font-black tracking-tight text-indigo-700">
                          {result.score}%
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          AI Synergy Fit
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Explainable AI Recommendations Section */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setExpandedMatchId(isExpanded ? null : result.candidateId)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 mb-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isExpanded ? 'Hide AI Compatibility Analysis' : 'Why this StudyBuddy was recommended'}
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {isExpanded && (
                      <div className="bg-indigo-50/60 rounded-xl p-3.5 border border-indigo-100 space-y-1.5 animate-in fade-in duration-150">
                        {result.explanations.map((exp, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                            <span className="text-indigo-600 font-bold shrink-0 mt-0.5">•</span>
                            <span>{exp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Availability:</span>
                      <strong className="text-slate-700 truncate max-w-xs">
                        {candidate.availability?.join('; ') || 'Flexible'}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      {matchStatus === 'accepted' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Connected StudyBuddy
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAcceptAndConnect(result)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                        >
                          Connect StudyBuddy
                        </button>
                      )}

                      <button
                        onClick={() =>
                          onScheduleSessionWith(
                            candidate.id,
                            result.canHelpSubject || candidate.strengths[0] || 'Mathematics'
                          )
                        }
                        className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        Schedule Session
                      </button>

                      <button
                        onClick={() =>
                          onStartInstantSession(
                            candidate.id,
                            result.canHelpSubject || candidate.strengths[0] || 'Study Session'
                          )
                        }
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        Study Now (+5 BB)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
