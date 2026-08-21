import React, { createContext, useContext, useState, useEffect, useMemo, useRef, ReactNode } from 'react';
import { getSupabase } from './supabase';
import {
  UserProfile,
  SubjectMaster,
  StudyMatch,
  StudySession,
  BrainBucksTransaction,
  LearningResource,
  AuditLogEntry,
  SystemSettings,
  UserRole,
  ProfileStatus,
  TransactionType,
} from '../types';
import {
  INITIAL_SETTINGS,
  INITIAL_SUBJECTS,
  INITIAL_USERS,
  INITIAL_MATCHES,
  INITIAL_SESSIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_RESOURCES,
  INITIAL_AUDIT_LOGS,
} from './mockData';

interface StudyBuddyContextType {
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  users: UserProfile[];
  subjects: SubjectMaster[];
  matches: StudyMatch[];
  sessions: StudySession[];
  transactions: BrainBucksTransaction[];
  resources: LearningResource[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
  activeLiveSessionId: string | null;
  unlockedResourceIds: string[];
  isLoggedIn: boolean;
  
  // Helpers & Actions
  login: (userId: string) => void;
  logout: () => void;
  switchRoleOrUser: (userId: string) => void;
  getBalance: (studentId: string) => number;
  updateCurrentUserProfile: (data: Partial<UserProfile>) => void;
  submitProfileForApproval: (userId: string, data: Partial<UserProfile>) => void;
  reviewProfile: (userId: string, status: ProfileStatus, comment?: string) => void;
  toggleUserActive: (userId: string) => void;
  
  // Matching
  saveMatchRecommendation: (match: StudyMatch) => void;
  acceptMatch: (matchId: string) => void;
  disableMatch: (matchId: string, reason?: string) => void;
  
  // Sessions & Live Study
  scheduleSession: (session: Omit<StudySession, 'id' | 'createdAt' | 'brainBucksAwarded'>) => StudySession;
  startLiveSession: (sessionId: string) => void;
  closeLiveSession: () => void;
  updateLiveSessionNotes: (sessionId: string, notes: string) => void;
  completeStudySession: (sessionId: string, problemSolved: boolean, notes: string) => void;
  cancelSession: (sessionId: string) => void;
  
  // Resources
  uploadResource: (data: Omit<LearningResource, 'id' | 'uploaderId' | 'uploaderName' | 'status' | 'unlocksCount' | 'createdAt'>) => void;
  reviewResource: (resourceId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => void;
  unlockResourceWithBrainBucks: (resourceId: string) => boolean;
  
  // Admin & Master Data
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  addSubject: (subject: Omit<SubjectMaster, 'id'>) => void;
  toggleSubjectActive: (subjectId: string) => void;
  issueAdminRewardOrAdjustment: (studentId: string, amount: number, reason: string, isBonus: boolean) => void;
  awardBrainBucks: (studentId: string, amount: number, reason: string, type?: TransactionType) => void;
  approveStudentProfile: (userId: string) => void;
  rejectStudentProfile: (userId: string, comment?: string) => void;
  requestProfileCorrection: (userId: string, comment?: string) => void;
  deleteSubject: (subjectId: string) => void;
  resetToDemoData: () => void;
  addAuditLog: (action: string, targetType: AuditLogEntry['targetType'], details: string) => void;
  resetToDefaults: () => void;
}

const StudyBuddyContext = createContext<StudyBuddyContextType | undefined>(undefined);

const STORAGE_PREFIX = 'studybuddy_v1_';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn(`Failed to parse stored ${key}`, e);
  }
  return fallback;
}

function saveStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to save ${key}`, e);
  }
}

export const StudyBuddyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserProfile[]>(() => loadStored('users', INITIAL_USERS));
  const [currentUserId, setCurrentUserId] = useState<string>(() => loadStored('current_user_id', 'user-aarav'));
  const [subjects, setSubjects] = useState<SubjectMaster[]>(() => loadStored('subjects', INITIAL_SUBJECTS));
  const [matches, setMatches] = useState<StudyMatch[]>(() => loadStored('matches', INITIAL_MATCHES));
  const [sessions, setSessions] = useState<StudySession[]>(() => loadStored('sessions', INITIAL_SESSIONS));
  const [transactions, setTransactions] = useState<BrainBucksTransaction[]>(() => loadStored('transactions', INITIAL_TRANSACTIONS));
  const [resources, setResources] = useState<LearningResource[]>(() => loadStored('resources', INITIAL_RESOURCES));
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => loadStored('audit_logs', INITIAL_AUDIT_LOGS));
  const [settings, setSettings] = useState<SystemSettings>(() => loadStored('settings', INITIAL_SETTINGS));
  const [unlockedResourceIds, setUnlockedResourceIds] = useState<string[]>(() => loadStored('unlocked_resources', ['res-1']));
  const [activeLiveSessionId, setActiveLiveSessionId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => loadStored('is_logged_in', true));
  const globalChannelRef = useRef<any>(null);

  // Global Supabase Realtime multi-client channel
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    try {
      const channel = sb.channel('studybuddy_global', {
        config: { broadcast: { self: false } },
      });

      channel
        .on('broadcast', { event: 'new_session' }, ({ payload }) => {
          if (payload?.session) {
            setSessions((prev) => [payload.session, ...prev.filter((s) => s.id !== payload.session.id)]);
          }
        })
        .on('broadcast', { event: 'update_session' }, ({ payload }) => {
          if (payload?.session) {
            setSessions((prev) => prev.map((s) => (s.id === payload.session.id ? payload.session : s)));
          }
        })
        .on('broadcast', { event: 'new_transaction' }, ({ payload }) => {
          if (payload?.transaction) {
            setTransactions((prev) => [payload.transaction, ...prev.filter((t) => t.id !== payload.transaction.id)]);
          }
        })
        .subscribe();

      globalChannelRef.current = channel;

      return () => {
        if (globalChannelRef.current) {
          sb.removeChannel(globalChannelRef.current);
        }
      };
    } catch (err) {
      console.warn('Supabase global channel init error:', err);
    }
  }, []);

  const broadcastGlobal = (event: string, payload: any) => {
    if (globalChannelRef.current) {
      try {
        globalChannelRef.current.send({
          type: 'broadcast',
          event,
          payload,
        });
      } catch (err) {
        console.warn('Failed to broadcast global event:', err);
      }
    }
  };

  // Sync to storage
  useEffect(() => saveStored('users', users), [users]);
  useEffect(() => saveStored('current_user_id', currentUserId), [currentUserId]);
  useEffect(() => saveStored('subjects', subjects), [subjects]);
  useEffect(() => saveStored('matches', matches), [matches]);
  useEffect(() => saveStored('sessions', sessions), [sessions]);
  useEffect(() => saveStored('transactions', transactions), [transactions]);
  useEffect(() => saveStored('resources', resources), [resources]);
  useEffect(() => saveStored('audit_logs', auditLogs), [auditLogs]);
  useEffect(() => saveStored('settings', settings), [settings]);
  useEffect(() => saveStored('unlocked_resources', unlockedResourceIds), [unlockedResourceIds]);
  useEffect(() => saveStored('is_logged_in', isLoggedIn), [isLoggedIn]);

  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0];
  }, [users, currentUserId]);

  const setCurrentUser = (user: UserProfile) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id);
      if (exists) {
        return prev.map((u) => (u.id === user.id ? { ...u, ...user } : u));
      }
      return [...prev, user];
    });
    setCurrentUserId(user.id);
    setIsLoggedIn(true);
  };

  const login = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUserId(userId);
    }
    setIsLoggedIn(true);
  };

  const logout = () => {
    const sb = getSupabase();
    if (sb) {
      sb.auth.signOut().catch((e) => console.warn('Supabase signout:', e));
    }
    setIsLoggedIn(false);
  };

  const getBalance = (studentId: string): number => {
    return transactions
      .filter((t) => t.studentId === studentId)
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const addAuditLog = (action: string, targetType: AuditLogEntry['targetType'], details: string) => {
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action,
      targetType,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const switchRoleOrUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUserId(userId);
      setIsLoggedIn(true);
    }
  };

  const updateCurrentUserProfile = (data: Partial<UserProfile>) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return { ...u, ...data };
        }
        return u;
      })
    );
    addAuditLog('UPDATED_PROFILE', 'PROFILE', `Updated profile fields for ${currentUser.name}`);
  };

  const submitProfileForApproval = (userId: string, data: Partial<UserProfile>) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            ...data,
            status: settings.requireTeacherApproval ? 'pending_approval' : 'approved',
          };
        }
        return u;
      })
    );
    addAuditLog(
      'SUBMITTED_PROFILE_APPROVAL',
      'PROFILE',
      `Student ${users.find((u) => u.id === userId)?.name || userId} submitted profile for verification.`
    );
  };

  const reviewProfile = (userId: string, status: ProfileStatus, comment?: string) => {
    const target = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            status,
            reviewerId: currentUser.id,
            reviewerName: currentUser.name,
            reviewTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            reviewComment: comment || (status === 'approved' ? 'Profile verified.' : 'Changes requested.'),
          };
        }
        return u;
      })
    );
    addAuditLog(
      status === 'approved' ? 'APPROVED_PROFILE' : status === 'needs_correction' ? 'REQUESTED_CORRECTION' : 'REJECTED_PROFILE',
      'PROFILE',
      `${currentUser.name} reviewed ${target?.name}'s profile to status: ${status}. Comment: ${comment || 'N/A'}`
    );
  };

  const toggleUserActive = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextState = !target.active;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: nextState, status: nextState ? 'approved' : 'disabled' } : u))
    );
    addAuditLog(
      nextState ? 'ACTIVATED_USER' : 'DISABLED_USER',
      'USER',
      `${currentUser.name} set user ${target.name} active state to ${nextState}`
    );
  };

  const saveMatchRecommendation = (match: StudyMatch) => {
    setMatches((prev) => {
      // Check if active or duplicate match exists between these two
      const filtered = prev.filter(
        (m) =>
          !(
            (m.student1Id === match.student1Id && m.student2Id === match.student2Id) ||
            (m.student1Id === match.student2Id && m.student2Id === match.student1Id)
          )
      );
      return [match, ...filtered];
    });
    addAuditLog('GENERATED_MATCH', 'MATCH', `AI Matching identified ${match.matchType} between ${match.student1Name} and ${match.student2Name} (Score: ${match.score}%)`);
  };

  const acceptMatch = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === matchId) {
          return {
            ...m,
            status: 'accepted',
            acceptedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          };
        }
        return m;
      })
    );
    const target = matches.find((m) => m.id === matchId);
    if (target) {
      addAuditLog('ACCEPTED_MATCH', 'MATCH', `${currentUser.name} confirmed study match with ${target.student2Name}`);
    }
  };

  const disableMatch = (matchId: string, reason?: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id === matchId) {
          return { ...m, status: 'disabled' };
        }
        return m;
      })
    );
    addAuditLog('DISABLED_MATCH', 'MATCH', `${currentUser.name} disabled match #${matchId}. Reason: ${reason || 'User/Teacher action'}`);
  };

  const scheduleSession = (sessionData: Omit<StudySession, 'id' | 'createdAt' | 'brainBucksAwarded'>): StudySession => {
    const newSession: StudySession = {
      ...sessionData,
      id: `sess-${Date.now()}`,
      brainBucksAwarded: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setSessions((prev) => [newSession, ...prev]);
    broadcastGlobal('new_session', { session: newSession });
    addAuditLog(
      'SCHEDULED_SESSION',
      'SESSION',
      `Study session scheduled: "${newSession.title}" for ${newSession.date} at ${newSession.time} (${newSession.hostStudentName} & ${newSession.participantStudentName})`
    );
    return newSession;
  };

  const startLiveSession = (sessionId: string) => {
    setActiveLiveSessionId(sessionId);
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId && s.status === 'scheduled' ? { ...s, status: 'in_progress' } : s))
    );
  };

  const closeLiveSession = () => {
    setActiveLiveSessionId(null);
  };

  const updateLiveSessionNotes = (sessionId: string, notes: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, sharedNotes: notes } : s))
    );
  };

  const completeStudySession = (sessionId: string, problemSolved: boolean, notes: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;

    const completedTimestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updatedSession: StudySession = {
      ...target,
      status: 'completed',
      problemSolved,
      completionNotes: notes,
      completedAt: completedTimestamp,
      brainBucksAwarded: true,
    };

    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? updatedSession : s))
    );
    broadcastGlobal('update_session', { session: updatedSession });

    // Award Brain Bucks exactly once if not already awarded
    if (!target.brainBucksAwarded) {
      const rewardAmount = settings.brainBucksRewards.completeSession;
      const tx1: BrainBucksTransaction = {
        id: `tx-${Date.now()}-1`,
        studentId: target.hostStudentId,
        studentName: target.hostStudentName,
        type: 'SESSION_COMPLETED',
        amount: rewardAmount,
        reason: `Completed verified study session: ${target.title}`,
        relatedRecordId: target.id,
        createdBy: 'System',
        createdAt: completedTimestamp,
      };

      const tx2: BrainBucksTransaction = {
        id: `tx-${Date.now()}-2`,
        studentId: target.participantStudentId,
        studentName: target.participantStudentName,
        type: 'SESSION_COMPLETED',
        amount: rewardAmount,
        reason: `Completed verified study session: ${target.title}`,
        relatedRecordId: target.id,
        createdBy: 'System',
        createdAt: completedTimestamp,
      };

      setTransactions((prev) => [tx1, tx2, ...prev]);
      broadcastGlobal('new_transaction', { transaction: tx1 });
      broadcastGlobal('new_transaction', { transaction: tx2 });
      addAuditLog(
        'COMPLETED_SESSION',
        'SESSION',
        `Study session "${target.title}" verified as completed. Awarded +${rewardAmount} BB to ${target.hostStudentName} & ${target.participantStudentName}.`
      );
    }
    setActiveLiveSessionId(null);
  };

  const cancelSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'cancelled' } : s))
    );
    if (activeLiveSessionId === sessionId) {
      setActiveLiveSessionId(null);
    }
    addAuditLog('CANCELLED_SESSION', 'SESSION', `${currentUser.name} cancelled session #${sessionId}`);
  };

  const uploadResource = (
    data: Omit<LearningResource, 'id' | 'uploaderId' | 'uploaderName' | 'status' | 'unlocksCount' | 'createdAt'>
  ) => {
    const newRes: LearningResource = {
      ...data,
      id: `res-${Date.now()}`,
      uploaderId: currentUser.id,
      uploaderName: currentUser.name,
      status: currentUser.role === 'teacher' || currentUser.role === 'admin' ? 'APPROVED' : 'PENDING',
      unlocksCount: 0,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setResources((prev) => [newRes, ...prev]);
    addAuditLog('UPLOADED_RESOURCE', 'RESOURCE', `${currentUser.name} uploaded study resource "${newRes.title}" (${newRes.subject})`);
  };

  const reviewResource = (resourceId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => {
    const target = resources.find((r) => r.id === resourceId);
    if (!target) return;

    setResources((prev) =>
      prev.map((r) =>
        r.id === resourceId
          ? {
              ...r,
              status,
              reviewedBy: currentUser.name,
              reviewNotes: notes || (status === 'APPROVED' ? 'Approved for school sharing' : 'Content rejected'),
            }
          : r
      )
    );

    if (status === 'APPROVED') {
      const reward = settings.brainBucksRewards.uploadResource;
      const tx: BrainBucksTransaction = {
        id: `tx-${Date.now()}`,
        studentId: target.uploaderId,
        studentName: target.uploaderName,
        type: 'UPLOAD_RESOURCE',
        amount: reward,
        reason: `Approved study resource: ${target.title}`,
        relatedRecordId: target.id,
        createdBy: currentUser.name,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      };
      setTransactions((prev) => [tx, ...prev]);
      addAuditLog('APPROVED_RESOURCE', 'RESOURCE', `${currentUser.name} approved resource "${target.title}" and awarded +${reward} BB to ${target.uploaderName}`);
    } else {
      addAuditLog('REJECTED_RESOURCE', 'RESOURCE', `${currentUser.name} rejected resource "${target.title}". Reason: ${notes || 'N/A'}`);
    }
  };

  const unlockResourceWithBrainBucks = (resourceId: string): boolean => {
    const target = resources.find((r) => r.id === resourceId);
    if (!target) return false;
    if (unlockedResourceIds.includes(resourceId) || target.uploaderId === currentUser.id) return true;

    const currentBal = getBalance(currentUser.id);
    if (currentBal < target.unlockCostBB) {
      return false; // Insufficient funds
    }

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    // Deduct from reader
    const txDeduct: BrainBucksTransaction = {
      id: `tx-${Date.now()}-unlock`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      type: 'RESOURCE_UNLOCK',
      amount: -target.unlockCostBB,
      reason: `Unlocked premium resource: ${target.title}`,
      relatedRecordId: target.id,
      createdBy: 'System',
      createdAt: timestamp,
    };

    // Credit to uploader
    const creatorReward = settings.brainBucksRewards.resourceUnlockCreator;
    const txCredit: BrainBucksTransaction = {
      id: `tx-${Date.now()}-creator`,
      studentId: target.uploaderId,
      studentName: target.uploaderName,
      type: 'RESOURCE_UNLOCK',
      amount: creatorReward,
      reason: `Peer unlocked your study resource: ${target.title}`,
      relatedRecordId: target.id,
      createdBy: 'System',
      createdAt: timestamp,
    };

    setTransactions((prev) => [txDeduct, txCredit, ...prev]);
    setUnlockedResourceIds((prev) => [...prev, resourceId]);
    setResources((prev) =>
      prev.map((r) => (r.id === resourceId ? { ...r, unlocksCount: r.unlocksCount + 1 } : r))
    );

    addAuditLog('UNLOCKED_RESOURCE', 'BRAIN_BUCKS', `${currentUser.name} unlocked "${target.title}" for ${target.unlockCostBB} BB (Creator ${target.uploaderName} received +${creatorReward} BB)`);
    return true;
  };

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addAuditLog('UPDATED_SETTINGS', 'SETTINGS', `${currentUser.name} updated system configuration settings.`);
  };

  const addSubject = (sub: Omit<SubjectMaster, 'id'>) => {
    const newSub: SubjectMaster = {
      ...sub,
      id: `sub-${Date.now()}`,
    };
    setSubjects((prev) => [...prev, newSub]);
    addAuditLog('ADDED_SUBJECT', 'SETTINGS', `Added new academic subject: ${newSub.name} (${newSub.code})`);
  };

  const toggleSubjectActive = (subjectId: string) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, active: !s.active } : s))
    );
    addAuditLog('TOGGLED_SUBJECT', 'SETTINGS', `Modified active status for subject #${subjectId}`);
  };

  const issueAdminRewardOrAdjustment = (
    studentId: string,
    amount: number,
    reason: string,
    isBonus: boolean
  ) => {
    const target = users.find((u) => u.id === studentId);
    if (!target) return;

    const tx: BrainBucksTransaction = {
      id: `tx-${Date.now()}`,
      studentId,
      studentName: target.name,
      type: isBonus ? 'ADMIN_BONUS' : 'ADMIN_REVERSAL',
      amount: isBonus ? Math.abs(amount) : -Math.abs(amount),
      reason,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    setTransactions((prev) => [tx, ...prev]);
    addAuditLog(
      isBonus ? 'ADMIN_BONUS_AWARDED' : 'ADMIN_REVERSAL_APPLIED',
      'BRAIN_BUCKS',
      `Admin ${currentUser.name} issued ${isBonus ? '+' : '-'}${Math.abs(amount)} BB to ${target.name}. Reason: ${reason}`
    );
  };

  const resetToDefaults = () => {
    setUsers(INITIAL_USERS);
    setCurrentUserId('user-aarav');
    setSubjects(INITIAL_SUBJECTS);
    setMatches(INITIAL_MATCHES);
    setSessions(INITIAL_SESSIONS);
    setTransactions(INITIAL_TRANSACTIONS);
    setResources(INITIAL_RESOURCES);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSettings(INITIAL_SETTINGS);
    setUnlockedResourceIds(['res-1']);
    setActiveLiveSessionId(null);
    localStorage.clear();
  };

  return (
    <StudyBuddyContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users,
        subjects,
        matches,
        sessions,
        transactions,
        resources,
        auditLogs,
        settings,
        activeLiveSessionId,
        unlockedResourceIds,
        isLoggedIn,
        login,
        logout,
        switchRoleOrUser,
        getBalance,
        updateCurrentUserProfile,
        submitProfileForApproval,
        reviewProfile,
        toggleUserActive,
        saveMatchRecommendation,
        acceptMatch,
        disableMatch,
        scheduleSession,
        startLiveSession,
        closeLiveSession,
        updateLiveSessionNotes,
        completeStudySession,
        cancelSession,
        uploadResource,
        reviewResource,
        unlockResourceWithBrainBucks,
        updateSettings,
        addSubject,
        toggleSubjectActive,
        issueAdminRewardOrAdjustment,
        awardBrainBucks: (studentId, amount, reason) =>
          issueAdminRewardOrAdjustment(studentId, amount, reason, true),
        approveStudentProfile: (userId) => reviewProfile(userId, 'approved', 'Profile verified.'),
        rejectStudentProfile: (userId, comment) => reviewProfile(userId, 'rejected', comment),
        requestProfileCorrection: (userId, comment) =>
          reviewProfile(userId, 'needs_correction', comment),
        deleteSubject: (subjectId) => toggleSubjectActive(subjectId),
        resetToDemoData: () => resetToDefaults(),
        addAuditLog,
        resetToDefaults,
      }}
    >
      {children}
    </StudyBuddyContext.Provider>
  );
};

export const useStudyBuddy = () => {
  const context = useContext(StudyBuddyContext);
  if (!context) {
    throw new Error('useStudyBuddy must be used within a StudyBuddyProvider');
  }
  return context;
};
