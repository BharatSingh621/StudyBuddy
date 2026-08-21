export type UserRole = 'student' | 'teacher' | 'admin';

export type ProfileStatus =
  | 'draft'
  | 'pending_approval'
  | 'needs_correction'
  | 'approved'
  | 'rejected'
  | 'disabled';

export type MatchType = 'PERFECT_MATCH' | 'MENTOR_MATCH' | 'NO_MATCH';
export type MatchStatus = 'recommended' | 'accepted' | 'active' | 'declined' | 'disabled';

export type SessionStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export type TransactionType =
  | 'SESSION_COMPLETED'
  | 'HELP_STUDENT'
  | 'UPLOAD_RESOURCE'
  | 'RESOURCE_UNLOCK'
  | 'ADMIN_BONUS'
  | 'ADMIN_REVERSAL';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  grade?: string;
  section?: string;
  status: ProfileStatus;
  reviewerId?: string;
  reviewerName?: string;
  reviewTimestamp?: string;
  reviewComment?: string;
  strengths: string[]; // subjects good at
  needsHelp: string[]; // subjects needing help
  availability: string[]; // e.g. ["Mon 4-6 PM", "Wed 4-6 PM", "Sat Morning"]
  topicInterests?: string[];
  learningPreference?: string; // e.g., "Visual & Practice", "Discussion-based", "Step-by-step"
  active: boolean;
  createdAt: string;
  lastActive?: string;
}

export interface SubjectMaster {
  id: string;
  name: string;
  code: string;
  category: 'STEM' | 'Languages' | 'Social Sciences' | 'Arts & Others';
  icon: string;
  active: boolean;
  grades: string[];
}

export interface StudyMatch {
  id: string;
  student1Id: string; // The requester or current student
  student2Id: string; // The match peer
  student1Name: string;
  student2Name: string;
  student1Grade?: string;
  student2Grade?: string;
  matchType: MatchType;
  score: number; // 0 - 100
  explanations: string[];
  status: MatchStatus;
  canHelpSubject?: string;
  needsHelpSubject?: string;
  createdAt: string;
  acceptedAt?: string;
}

export interface StudySession {
  id: string;
  matchId?: string;
  title: string;
  subject: string;
  topic: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  hostStudentId: string;
  hostStudentName: string;
  participantStudentId: string;
  participantStudentName: string;
  status: SessionStatus;
  problemSolved?: boolean;
  completionNotes?: string;
  sharedNotes?: string;
  brainBucksAwarded: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface BrainBucksTransaction {
  id: string;
  studentId: string;
  studentName: string;
  type: TransactionType;
  amount: number; // positive or negative
  reason: string;
  relatedRecordId?: string;
  createdBy: string; // 'System' | Admin Name
  createdAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: 'NOTES' | 'FLASHCARDS' | 'WORKSHEET' | 'REVISION_GUIDE' | 'STUDY_TIPS';
  description: string;
  content: string;
  tags: string[];
  uploaderId: string;
  uploaderName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REPORTED';
  unlockCostBB: number;
  unlocksCount: number;
  createdAt: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  targetType: 'PROFILE' | 'MATCH' | 'SESSION' | 'BRAIN_BUCKS' | 'RESOURCE' | 'SETTINGS' | 'USER';
  details: string;
  timestamp: string;
}

export interface SystemSettings {
  schoolName: string;
  schoolEmailDomain: string;
  brainBucksRewards: {
    helpStudent: number;
    completeSession: number;
    uploadResource: number;
    resourceUnlockCreator: number;
  };
  requireTeacherApproval: boolean;
  academicYear: string;
  enableAiExplanations: boolean;
}
