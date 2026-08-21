import { UserProfile, StudyMatch, MatchType } from '../types';

export interface MatchingResult {
  candidateId: string;
  candidateName: string;
  candidateGrade?: string;
  matchType: MatchType;
  score: number;
  explanations: string[];
  canHelpSubject?: string;
  needsHelpSubject?: string;
}

export async function runAiMatching(
  requester: UserProfile,
  candidates: UserProfile[],
  enableAi: boolean = true
): Promise<MatchingResult[]> {
  try {
    const res = await fetch('/api/ai/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requester, candidates, enableAi }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    const data = await res.json();
    return data.matches || [];
  } catch (err) {
    console.warn('AI Match endpoint error, running client heuristic:', err);
    return computeClientMatches(requester, candidates);
  }
}

export function computeClientMatches(
  requester: UserProfile,
  candidates: UserProfile[]
): MatchingResult[] {
  const eligible = candidates.filter(
    (c) => c.id !== requester.id && c.active !== false && c.status === 'approved'
  );

  const results: MatchingResult[] = [];

  for (const cand of eligible) {
    const requesterCanHelp = requester.strengths.filter((s) => cand.needsHelp.includes(s));
    const candCanHelp = cand.strengths.filter((s) => requester.needsHelp.includes(s));

    const isTwoWay = requesterCanHelp.length > 0 && candCanHelp.length > 0;
    const isOneWayCandHelps = candCanHelp.length > 0;
    const isOneWayReqHelps = requesterCanHelp.length > 0;

    if (!isTwoWay && !isOneWayCandHelps && !isOneWayReqHelps) {
      continue; // No match
    }

    let matchType: MatchType = isTwoWay ? 'PERFECT_MATCH' : 'MENTOR_MATCH';
    let score = isTwoWay ? 92 : 75;

    const explanations: string[] = [];

    if (isTwoWay) {
      explanations.push(`🌟 Perfect Match: ${cand.name} helps you in ${candCanHelp.join(', ')}, and you help ${cand.name} in ${requesterCanHelp.join(', ')}.`);
    } else if (isOneWayCandHelps) {
      explanations.push(`🎓 Mentor Match: ${cand.name} has proven expertise in ${candCanHelp.join(', ')}.`);
    } else {
      explanations.push(`🤝 Peer Mentor Opportunity: You can guide ${cand.name} in ${requesterCanHelp.join(', ')}.`);
    }

    if (requester.grade && cand.grade && requester.grade === cand.grade) {
      score += 3;
      explanations.push(`Same cohort (${requester.grade}) following matching curriculum milestones.`);
    }

    const commonSlots = (requester.availability || []).filter((slot) =>
      (cand.availability || []).includes(slot)
    );
    if (commonSlots.length > 0) {
      score += 3;
      explanations.push(`Compatible availability: ${commonSlots[0]}.`);
    }

    score = Math.min(99, Math.max(60, score));

    results.push({
      candidateId: cand.id,
      candidateName: cand.name,
      candidateGrade: cand.grade,
      matchType,
      score,
      explanations,
      canHelpSubject: candCanHelp[0] || cand.strengths[0] || 'Study Focus',
      needsHelpSubject: requesterCanHelp[0] || cand.needsHelp[0] || 'Peer Guidance',
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
