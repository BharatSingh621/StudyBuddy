/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StudyBuddyProvider, useStudyBuddy } from './lib/store';
import { Navbar } from './components/Navbar';
import { AuthView } from './components/AuthView';
import { StudentDashboard } from './components/StudentDashboard';
import { FindStudyBuddy } from './components/FindStudyBuddy';
import { MyMatches } from './components/MyMatches';
import { SessionsView } from './components/SessionsView';
import { BrainBucksView } from './components/BrainBucksView';
import { LeaderboardView } from './components/LeaderboardView';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LiveSessionModal } from './components/LiveSessionModal';
import { ProfileModal } from './components/ProfileModal';

const AppContent: React.FC = () => {
  const { currentUser, isLoggedIn, scheduleSession, users } = useStudyBuddy();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [liveSessionId, setLiveSessionId] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  // If not logged in, render the school login & signup screen
  if (!isLoggedIn) {
    return (
      <AuthView
        onLoginSuccess={() => {
          if (currentUser.role === 'admin') setActiveTab('admin-dashboard');
          else if (currentUser.role === 'teacher') setActiveTab('teacher-dashboard');
          else setActiveTab('dashboard');
        }}
      />
    );
  }

  const handleStartInstantSession = (partnerId: string, subject: string) => {
    const partner = users.find((u) => u.id === partnerId);
    if (!partner) return;

    // Create and immediately launch an active live session
    const newSession = {
      title: `Instant ${subject} Study Room`,
      subject: subject || 'General Academic Focus',
      topic: 'Live Problem Solving & Peer Review',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: 25,
      hostStudentId: currentUser.id,
      hostStudentName: currentUser.name,
      participantStudentId: partner.id,
      participantStudentName: partner.name,
      status: 'in_progress' as const,
      sharedNotes: `# Collaborative Live Study Notes\n**Subject:** ${subject}\n**Host:** ${currentUser.name} & **Partner:** ${partner.name}\n\n- Problem Statement:\n- Formulas / Concepts:\n- Solution Verification:\n`,
    };

    const created = scheduleSession(newSession);

    setTimeout(() => {
      setLiveSessionId(created.id);
    }, 100);
  };

  const handleScheduleSessionWith = (_partnerId: string, _subject: string) => {
    setActiveTab('sessions');
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top App Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Student Views */}
        {activeTab === 'dashboard' && currentUser.role === 'student' && (
          <StudentDashboard
            setActiveTab={setActiveTab}
            onOpenProfile={() => setShowProfileModal(true)}
            onStartSession={(sessId) => setLiveSessionId(sessId)}
          />
        )}

        {activeTab === 'find-buddy' && (
          <FindStudyBuddy
            onScheduleSessionWith={handleScheduleSessionWith}
            onStartInstantSession={handleStartInstantSession}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'matches' && (
          <MyMatches
            onScheduleSessionWith={handleScheduleSessionWith}
            onStartInstantSession={handleStartInstantSession}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionsView onStartLiveSession={(sessId) => setLiveSessionId(sessId)} />
        )}

        {activeTab === 'brain-bucks' && <BrainBucksView />}

        {activeTab === 'leaderboard' && <LeaderboardView />}

        {/* Teacher & Staff Views */}
        {(activeTab === 'teacher-dashboard' ||
          activeTab === 'pending-approvals' ||
          activeTab === 'teacher-students' ||
          activeTab === 'teacher-reports' ||
          (currentUser.role === 'teacher' && activeTab === 'dashboard')) && (
          <TeacherDashboard />
        )}

        {/* School District Admin Views */}
        {(activeTab === 'admin-dashboard' ||
          activeTab === 'admin-users' ||
          activeTab === 'admin-subjects' ||
          activeTab === 'admin-reports' ||
          activeTab === 'admin-audit' ||
          activeTab === 'admin-settings' ||
          (currentUser.role === 'admin' && activeTab === 'dashboard')) && (
          <AdminDashboard />
        )}
      </main>

      {/* Live Study Session Modal Room */}
      {liveSessionId && (
        <LiveSessionModal
          sessionId={liveSessionId}
          onClose={() => setLiveSessionId(null)}
        />
      )}

      {/* Profile & Academic Preferences Modal */}
      {showProfileModal && (
        <ProfileModal onClose={() => setShowProfileModal(false)} />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong className="text-gray-900 font-semibold">StudyBuddy</strong> • Peer Learning & Academic Recognition Network (Grades 6–12)
          </p>
          <p className="text-gray-400">
            AI Mutual Matching & Brain Bucks Verification Ledger
          </p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <StudyBuddyProvider>
      <AppContent />
    </StudyBuddyProvider>
  );
}
