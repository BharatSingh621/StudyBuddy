import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Sparkles,
  Coins,
  Users,
  Compass,
  Calendar,
  Trophy,
  UserCheck,
  ClipboardList,
  ShieldCheck,
  User,
  Settings,
  Menu,
  X,
  ChevronDown,
  RefreshCw,
  LogOut,
  CheckCircle,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenProfile: () => void;
  onOpenSettings?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenProfile,
  onOpenSettings,
}) => {
  const {
    currentUser,
    users,
    switchRoleOrUser,
    getBalance,
    resetToDefaults,
    settings,
    sessions,
    logout,
  } = useStudyBuddy();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserSwitcherOpen, setIsUserSwitcherOpen] = useState(false);

  const balance = getBalance(currentUser.id);
  const pendingApprovalsCount = users.filter((u) => u.status === 'pending_approval').length;
  const activeSessionsCount = sessions.filter((s) => s.status === 'in_progress').length;

  // Student Navigation (SRS Section 17.1)
  const studentNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Compass },
    { id: 'find-buddy', label: 'Find StudyBuddy', icon: Sparkles, badge: 'AI' },
    { id: 'matches', label: 'My Matches', icon: Users },
    { id: 'sessions', label: 'Sessions', icon: Calendar, badge: activeSessionsCount > 0 ? `${activeSessionsCount} Live` : undefined },
    { id: 'brain-bucks', label: 'Brain Bucks', icon: Coins },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  // Teacher Navigation (SRS Section 17.2)
  const teacherNavItems: NavItem[] = [
    { id: 'teacher-dashboard', label: 'Dashboard', icon: Compass },
    { id: 'pending-approvals', label: 'Pending Approvals', icon: UserCheck, badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined },
    { id: 'teacher-students', label: 'Students', icon: Users },
    { id: 'matches', label: 'Matches', icon: Sparkles },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'teacher-reports', label: 'Reports', icon: ClipboardList },
  ];

  // Admin Navigation (SRS Section 17.3)
  const adminNavItems: NavItem[] = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: Compass },
    { id: 'admin-users', label: 'Students & Teachers', icon: Users },
    { id: 'admin-subjects', label: 'Grades & Subjects', icon: ClipboardList },
    { id: 'matches', label: 'Matches', icon: Sparkles },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'admin-reports', label: 'Reports & CSV', icon: ClipboardList },
    { id: 'admin-audit', label: 'Audit Logs', icon: ShieldCheck },
    { id: 'admin-settings', label: 'Settings', icon: Settings },
  ];

  const currentNavItems: NavItem[] =
    currentUser.role === 'admin'
      ? adminNavItems
      : currentUser.role === 'teacher'
      ? teacherNavItems
      : studentNavItems;

  const getStatusBadge = () => {
    if (currentUser.role !== 'student') return null;
    switch (currentUser.status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Approved
          </span>
        );
      case 'pending_approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Pending Approval
          </span>
        );
      case 'needs_correction':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
            Correction Needed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            Draft
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                setActiveTab(
                  currentUser.role === 'admin'
                    ? 'admin-dashboard'
                    : currentUser.role === 'teacher'
                    ? 'teacher-dashboard'
                    : 'dashboard'
                )
              }
              className="flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"
            >
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-gray-900 tracking-tight text-base sm:text-lg">
                  StudyBuddy
                </span>
                <p className="text-[11px] text-gray-500 font-normal hidden sm:block">
                  Peer Learning Network
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Items */}
          <nav className="hidden lg:flex items-center gap-1">
            {currentNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mr-1.5 ${
                      isActive ? 'text-indigo-600' : 'text-gray-400'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`ml-1.5 text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        item.badge === 'AI'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Controls */}
          <div className="flex items-center gap-3">
            {/* Brain Bucks Wallet for Students */}
            {currentUser.role === 'student' && (
              <button
                onClick={() => setActiveTab('brain-bucks')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50/80 border border-amber-200 hover:bg-amber-100/80 transition-colors shadow-xs group cursor-pointer"
                title="Your Brain Bucks wallet balance"
              >
                <div className="w-5 h-5 rounded-md bg-amber-200 flex items-center justify-center text-amber-900 font-bold text-[11px]">
                  <Coins className="w-3.5 h-3.5 text-amber-800" />
                </div>
                <span className="font-bold text-amber-950 text-xs sm:text-sm">{balance}</span>
                <span className="text-amber-800 text-xs font-semibold hidden sm:inline">BB</span>
              </button>
            )}

            {/* Profile Status Badge */}
            <div className="hidden sm:block">{getStatusBadge()}</div>

            {/* User Profile / Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsUserSwitcherOpen(!isUserSwitcherOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors bg-white shadow-xs cursor-pointer"
              >
                <img
                  src={
                    currentUser.avatar ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.name)}`
                  }
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-lg object-cover border border-gray-200"
                />
                <div className="text-left hidden md:block pr-1">
                  <div className="text-xs font-bold text-gray-900 leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                    {currentUser.role} {currentUser.grade ? `• ${currentUser.grade}` : ''}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {/* Dropdown Menu */}
              {isUserSwitcherOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Logged In Account
                    </p>
                    <p className="text-sm font-bold text-gray-900">{currentUser.name}</p>
                    <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                  </div>

                  <div className="px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1.5">
                      Switch Role (Demo Profiles)
                    </p>
                    <div className="space-y-1">
                      {users.map((u) => {
                        const isSelected = u.id === currentUser.id;
                        return (
                          <button
                            key={u.id}
                            onClick={() => {
                              switchRoleOrUser(u.id);
                              setIsUserSwitcherOpen(false);
                              if (u.role === 'admin') setActiveTab('admin-dashboard');
                              else if (u.role === 'teacher') setActiveTab('teacher-dashboard');
                              else setActiveTab('dashboard');
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                                : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  u.role === 'admin'
                                    ? 'bg-amber-500'
                                    : u.role === 'teacher'
                                    ? 'bg-emerald-500'
                                    : 'bg-indigo-500'
                                }`}
                              />
                              <div className="truncate">
                                <span className="font-medium text-gray-900">{u.name}</span>
                                <span className="text-[10px] text-gray-400 block capitalize">
                                  {u.role} {u.grade ? `(${u.grade})` : ''}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                                Active
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="px-2 pt-2 border-t border-gray-100 flex flex-col gap-1">
                    {currentUser.role === 'student' && (
                      <button
                        onClick={() => {
                          setIsUserSwitcherOpen(false);
                          onOpenProfile();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 text-left cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        My Profile & Academic Needs
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Reset sample data back to default initial state?')) {
                          resetToDefaults();
                          setIsUserSwitcherOpen(false);
                        }
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-50 text-left cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
                      Reset Sample Data
                    </button>
                    <button
                      onClick={() => {
                        setIsUserSwitcherOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-500" />
                      Log Out of School
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-md">
          <div className="py-2 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">
              {currentUser.role} Menu
            </span>
            {getStatusBadge()}
          </div>
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer ${
                  isActive
                    ? 'text-indigo-700 bg-indigo-50 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-indigo-600' : 'text-gray-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-indigo-100 text-indigo-800">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 border-t border-gray-100">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
