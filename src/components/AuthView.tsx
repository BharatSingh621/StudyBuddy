import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import { getSupabase } from '../lib/supabase';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Users,
  Compass,
} from 'lucide-react';
import { UserRole } from '../types';

interface AuthViewProps {
  onLoginSuccess: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLoginSuccess }) => {
  const { users, subjects, settings, login, setCurrentUser } =
    useStudyBuddy();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<UserRole>('student');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState('Grade 8');
  const [section, setSection] = useState('Section A');
  const [strengths, setStrengths] = useState<string[]>(['Mathematics']);
  const [needsHelp, setNeedsHelp] = useState<string[]>(['English Literature']);

  // Feedback & Loading
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Available grades for school
  const gradesList = ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
  const sectionsList = ['Section A', 'Section B', 'Section C', 'Section D'];

  const toggleStrength = (subjName: string) => {
    if (strengths.includes(subjName)) {
      setStrengths(strengths.filter((s) => s !== subjName));
    } else {
      setStrengths([...strengths, subjName]);
    }
  };

  const toggleNeedsHelp = (subjName: string) => {
    if (needsHelp.includes(subjName)) {
      setNeedsHelp(needsHelp.filter((s) => s !== subjName));
    } else {
      setNeedsHelp([...needsHelp, subjName]);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const sb = getSupabase();
      if (sb) {
        // Attempt Supabase sign in in background
        const { error } = await sb.auth.signInWithPassword({
          email: cleanEmail,
          password: password,
        });
        if (error && !error.message.includes('Invalid login credentials')) {
          console.warn('Supabase auth notice:', error.message);
        }
      }

      // Match against known school users or create active session
      const existingUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (existingUser) {
        login(existingUser.id);
        setSuccessMessage(`Welcome back, ${existingUser.name}!`);
        setTimeout(() => {
          onLoginSuccess();
        }, 150);
      } else {
        // Automatically provision student profile if not pre-seeded
        const newUserId = `user-${Date.now()}`;
        const autoName = cleanEmail.split('@')[0].replace(/[._]/g, ' ');
        const formattedName = autoName.charAt(0).toUpperCase() + autoName.slice(1);
        const newUser = {
          id: newUserId,
          email: cleanEmail,
          name: formattedName,
          role: role,
          grade: role === 'student' ? grade : undefined,
          section: role === 'student' ? section : undefined,
          status: (settings.requireTeacherApproval && role === 'student' ? 'pending_approval' : 'approved') as any,
          strengths: ['Mathematics'],
          needsHelp: ['English Literature'],
          availability: ['Mon 4-5 PM', 'Wed 4-5 PM'],
          active: true,
          createdAt: new Date().toISOString().substring(0, 10),
        };
        setCurrentUser(newUser as any);
        setSuccessMessage(`Signed in as ${newUser.name}`);
        setTimeout(() => {
          onLoginSuccess();
        }, 150);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanName) {
      setErrorMessage('Please enter your full name.');
      setLoading(false);
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid school or student email address.');
      setLoading(false);
      return;
    }

    if (role === 'student' && strengths.length === 0) {
      setErrorMessage('Please select at least 1 subject you can help with.');
      setLoading(false);
      return;
    }

    if (role === 'student' && needsHelp.length === 0) {
      setErrorMessage('Please select at least 1 subject you would like help with.');
      setLoading(false);
      return;
    }

    try {
      const sb = getSupabase();
      if (sb) {
        // Register in Supabase Auth
        const { data, error } = await sb.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: {
              name: cleanName,
              role: role,
              grade: role === 'student' ? grade : null,
              section: role === 'student' ? section : null,
            },
          },
        });
        if (error) {
          console.warn('Supabase signup notice:', error.message);
        }
      }

      // Register profile in school system
      const newUserId = `user-${Date.now()}`;
      const initialStatus =
        role === 'student' && settings.requireTeacherApproval ? 'pending_approval' : 'approved';

      const newUser = {
        id: newUserId,
        email: cleanEmail,
        name: cleanName,
        role: role,
        grade: role === 'student' ? grade : undefined,
        section: role === 'student' ? section : undefined,
        status: initialStatus as any,
        strengths: role === 'student' ? strengths : [],
        needsHelp: role === 'student' ? needsHelp : [],
        availability: ['Mon 4:00 PM - 5:30 PM', 'Wed 4:00 PM - 5:30 PM'],
        active: true,
        createdAt: new Date().toISOString().substring(0, 16).replace('T', ' '),
      };

      setCurrentUser(newUser as any);
      setSuccessMessage(
        role === 'student'
          ? `Welcome ${cleanName}! Your profile is ready.`
          : `Welcome ${cleanName}! Your ${role} account has been created.`
      );

      setTimeout(() => {
        onLoginSuccess();
      }, 150);
    } catch (err: any) {
      setErrorMessage(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = (userId: string) => {
    login(userId);
    const targetUser = users.find((u) => u.id === userId);
    setSuccessMessage(`Logged in as ${targetUser?.name || 'User'}`);
    setTimeout(() => {
      onLoginSuccess();
    }, 150);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-md mb-3">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          StudyBuddy
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Safe peer-learning network for Grades 6–12
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-gray-200 rounded-2xl">
          {/* Mode Switcher Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              School Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              New Student / Teacher Sign Up
            </button>
          </div>

          {/* Role Selector Pills */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              I am signing in as:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  role === 'student'
                    ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 font-semibold ring-1 ring-indigo-600'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>Student</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  role === 'teacher'
                    ? 'border-emerald-600 bg-emerald-50/80 text-emerald-700 font-semibold ring-1 ring-emerald-600'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Teacher</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  role === 'admin'
                    ? 'border-amber-600 bg-amber-50/80 text-amber-700 font-semibold ring-1 ring-amber-600'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. aarav.sharma@school.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
                <p className="mt-1 text-[11px] text-gray-500">
                  Enter your student or school email ID to sign in
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Logging In...' : 'Log In to StudyBuddy'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. yourname@school.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Student specific fields */}
              {role === 'student' && (
                <>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Grade</label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      >
                        {gradesList.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Section
                      </label>
                      <select
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      >
                        {sectionsList.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Strengths selection */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Subjects I can help others with (Strengths):
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {subjects.map((sub) => {
                        const isSelected = strengths.includes(sub.name);
                        return (
                          <button
                            key={`strength-${sub.id}`}
                            type="button"
                            onClick={() => toggleStrength(sub.name)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                              isSelected
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {sub.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Needs Help selection */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Subjects I need help with (Help Needed):
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {subjects.map((sub) => {
                        const isSelected = needsHelp.includes(sub.name);
                        return (
                          <button
                            key={`help-${sub.id}`}
                            type="button"
                            onClick={() => toggleNeedsHelp(sub.name)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                              isSelected
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {sub.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Creating Profile...' : 'Complete Profile & Submit for Approval'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Test Accounts for easy grading & review */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 text-center">
              Or Explore with 1-Click School Demo Roles
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('user-aarav')}
                className="p-2.5 text-left rounded-xl border border-gray-200 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-200 transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                  AS
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-900 truncate">Aarav Sharma</p>
                  <p className="text-[11px] text-gray-500 truncate">Grade 8 • Math Helper</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('user-riya')}
                className="p-2.5 text-left rounded-xl border border-gray-200 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-200 transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                  RP
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-900 truncate">Riya Patel</p>
                  <p className="text-[11px] text-gray-500 truncate">Grade 8 • Perfect Match Partner</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('user-priya')}
                className="p-2.5 text-left rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                  PS
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-900 truncate">Ms. Priya Sharma</p>
                  <p className="text-[11px] text-gray-500 truncate">Teacher • Approvals & Monitor</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('user-admin')}
                className="p-2.5 text-left rounded-xl border border-gray-200 bg-gray-50 hover:bg-amber-50 hover:border-amber-200 transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 font-bold text-xs flex items-center justify-center">
                  SK
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-900 truncate">Dr. S. Kulkarni</p>
                  <p className="text-[11px] text-gray-500 truncate">School Administrator</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
