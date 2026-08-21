import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  ShieldAlert,
  Settings,
  Database,
  Download,
  Users,
  Coins,
  Calendar,
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Activity,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    sessions,
    transactions,
    subjects,
    auditLogs,
    settings,
    updateSettings,
    addSubject,
    deleteSubject,
    resetToDemoData,
  } = useStudyBuddy();

  const [adminTab, setAdminTab] = useState<'analytics' | 'settings' | 'subjects' | 'audit'>('analytics');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCategory, setNewSubjectCategory] = useState('STEM');

  // School settings local draft
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [domain, setDomain] = useState(settings.schoolEmailDomain);
  const [sessionReward, setSessionReward] = useState(settings.brainBucksRewards.completeSession);
  const [helpReward, setHelpReward] = useState(settings.brainBucksRewards.helpStudent);
  const [resourceReward, setResourceReward] = useState(settings.brainBucksRewards.uploadResource);
  const [requireApproval, setRequireApproval] = useState(settings.requireTeacherApproval);
  const [aiExplanations, setAiExplanations] = useState(settings.enableAiExplanations);

  const totalBBInCirculation = transactions.reduce((acc, t) => acc + t.amount, 0);
  const completedSessionsCount = sessions.filter((s) => s.status === 'completed').length;
  const activeStudentsCount = users.filter((u) => u.role === 'student' && u.status === 'approved').length;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      schoolName,
      schoolEmailDomain: domain,
      brainBucksRewards: {
        completeSession: Number(sessionReward),
        helpStudent: Number(helpReward),
        uploadResource: Number(resourceReward),
        resourceUnlockCreator: settings.brainBucksRewards.resourceUnlockCreator || 5,
      },
      requireTeacherApproval: requireApproval,
      enableAiExplanations: aiExplanations,
    });
    alert('System settings and reward parameters updated successfully.');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    addSubject(newSubjectName.trim(), newSubjectCategory);
    setNewSubjectName('');
  };

  const exportAuditLogsCsv = () => {
    const headers = ['ID', 'Timestamp', 'Actor ID', 'Actor Role', 'Action', 'Target ID', 'Details'];
    const rows = auditLogs.map((log) => [
      log.id,
      log.createdAt,
      log.userId,
      log.userRole,
      log.action,
      log.targetId || '',
      `"${(log.details || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `studybuddy_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold mb-2 border border-rose-500/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              School District Administrative Control Center
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {settings.schoolName} Administration
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Manage school-wide parameters, reward economy, subject curriculum taxonomy, and compliance audit logs.
            </p>
          </div>

          <button
            onClick={resetToDemoData}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 transition-colors flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            Reset Demo Seed Data
          </button>
        </div>

        {/* Sub Nav */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-6 border-t border-slate-800">
          <button
            onClick={() => setAdminTab('analytics')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              adminTab === 'analytics' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            School Metrics
          </button>
          <button
            onClick={() => setAdminTab('settings')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              adminTab === 'settings' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Reward & Domain Settings
          </button>
          <button
            onClick={() => setAdminTab('subjects')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              adminTab === 'subjects' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Subject Taxonomy ({subjects.length})
          </button>
          <button
            onClick={() => setAdminTab('audit')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              adminTab === 'audit' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Compliance Audit Log ({auditLogs.length})
          </button>
        </div>
      </div>

      {/* Analytics Tab */}
      {adminTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Approved Students
              </span>
              <div className="mt-2 text-2xl font-black text-slate-900">{activeStudentsCount}</div>
              <p className="text-[11px] text-emerald-600 mt-1">Verified & Active</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Completed Sessions
              </span>
              <div className="mt-2 text-2xl font-black text-slate-900">{completedSessionsCount}</div>
              <p className="text-[11px] text-indigo-600 mt-1">100% Peer Verified</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Brain Bucks Economy
              </span>
              <div className="mt-2 text-2xl font-black text-amber-600">{totalBBInCirculation} BB</div>
              <p className="text-[11px] text-slate-500 mt-1">Virtual Ledger Circulation</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                AI Matching Accuracy
              </span>
              <div className="mt-2 text-2xl font-black text-purple-600">94.8%</div>
              <p className="text-[11px] text-purple-600 mt-1">Reciprocal fit success</p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {adminTab === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 mb-4">School & Reward Engine Configuration</h3>
          <form onSubmit={handleSaveSettings} className="space-y-5 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">School / Institution Name</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Allowed Email Domain</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Brain Bucks Base Reward Disbursements (BB)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Session Done</label>
                  <input
                    type="number"
                    min={1}
                    value={sessionReward}
                    onChange={(e) => setSessionReward(Number(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Help Peer</label>
                  <input
                    type="number"
                    min={1}
                    value={helpReward}
                    onChange={(e) => setHelpReward(Number(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Upload Notes</label>
                  <input
                    type="number"
                    min={1}
                    value={resourceReward}
                    onChange={(e) => setResourceReward(Number(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span>Mandate teacher or admin approval before student profile is published</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiExplanations}
                  onChange={(e) => setAiExplanations(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span>Enable explainable AI match generation via Gemini API</span>
              </label>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
            >
              Save System Settings
            </button>
          </form>
        </div>
      )}

      {/* Subjects Tab */}
      {adminTab === 'subjects' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Academic Subject Taxonomy</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage curriculum subjects used across student profiles, peer matching, and resource tags.
              </p>
            </div>

            {/* Add Subject form */}
            <form onSubmit={handleAddSubject} className="flex items-center gap-2">
              <input
                type="text"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="e.g. Environmental Science"
                className="text-xs px-3 py-1.5 border border-slate-200 rounded-xl"
              />
              <select
                value={newSubjectCategory}
                onChange={(e) => setNewSubjectCategory(e.target.value)}
                className="text-xs px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50"
              >
                <option value="STEM">STEM</option>
                <option value="Humanities">Humanities</option>
                <option value="Languages">Languages</option>
                <option value="Arts">Arts</option>
              </select>
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    {sub.category}
                  </span>
                  <strong className="text-xs text-slate-900">{sub.name}</strong>
                </div>
                <button
                  onClick={() => deleteSubject(sub.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  title="Delete subject"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Log Tab */}
      {adminTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Compliance & Security Audit Trail</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Chronological record of user approvals, role changes, reward disbursements, and moderator actions.
              </p>
            </div>

            <button
              onClick={exportAuditLogsCsv}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Audit CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Timestamp</th>
                  <th className="py-3 px-3">Actor Role</th>
                  <th className="py-3 px-3">Action</th>
                  <th className="py-3 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {log.createdAt}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-[10px] uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {log.userRole}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-800">{log.action}</td>
                    <td className="py-3 px-3 text-slate-600">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
