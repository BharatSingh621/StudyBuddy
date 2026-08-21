import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  Award,
  Sparkles,
  Calendar,
  HelpCircle,
  FolderDown,
  Info,
  Filter,
} from 'lucide-react';

export const BrainBucksView: React.FC = () => {
  const { currentUser, transactions, getBalance, settings } = useStudyBuddy();
  const [filterType, setFilterType] = useState<string>('ALL');

  const myTransactions = transactions.filter((t) => t.studentId === currentUser.id);
  const currentBalance = getBalance(currentUser.id);

  const totalEarned = myTransactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpent = myTransactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const filteredTx = myTransactions.filter((t) => {
    if (filterType === 'ALL') return true;
    return t.type === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Wallet Card */}
      <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-amber-900/10 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/15 backdrop-blur-md text-xs font-extrabold text-amber-100 mb-2 border border-white/20">
                <Coins className="w-3.5 h-3.5" />
                Virtual Academic Recognition Wallet
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                {currentBalance}{' '}
                <span className="text-xl font-bold text-amber-200">Brain Bucks</span>
              </h1>
              <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-md">
                Earned strictly through verified peer teaching, session completions, and helpful academic contributions.
              </p>
            </div>

            <div className="flex sm:flex-col gap-3 shrink-0">
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                  Lifetime Earned
                </span>
                <span className="text-xl font-extrabold text-white">+{totalEarned} BB</span>
              </div>
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                  Resource Unlocks
                </span>
                <span className="text-xl font-extrabold text-white">-{totalSpent} BB</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      </div>

      {/* Reward Model Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 font-extrabold text-sm">
            +{settings.brainBucksRewards.completeSession}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Complete Session</h4>
            <p className="text-[11px] text-slate-500">Verified study session completed</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-xl bg-sky-50 text-sky-700 font-extrabold text-sm">
            +{settings.brainBucksRewards.helpStudent}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Help a Peer</h4>
            <p className="text-[11px] text-slate-500">Teacher/peer verified tutoring</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-700 font-extrabold text-sm">
            +{settings.brainBucksRewards.uploadResource}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Share Resource</h4>
            <p className="text-[11px] text-slate-500">Notes verified & approved</p>
          </div>
        </div>
      </div>

      {/* Immutable Transaction History Ledger */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Immutable Ledger History</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Every Brain Bucks event is immutably recorded with verification timestamp and actor.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Event Types</option>
              <option value="SESSION_COMPLETED">Session Completed</option>
              <option value="HELP_STUDENT">Help Student</option>
              <option value="UPLOAD_RESOURCE">Upload Resource</option>
              <option value="RESOURCE_UNLOCK">Resource Unlock</option>
              <option value="ADMIN_BONUS">Admin Bonus</option>
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        {filteredTx.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl">
            <Coins className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">No transactions found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Date & Time</th>
                  <th className="py-3 px-3">Activity Type</th>
                  <th className="py-3 px-3">Reason / Description</th>
                  <th className="py-3 px-3">Verified By</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTx.map((tx) => {
                  const isPositive = tx.amount > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-3 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                        {tx.createdAt}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[10px] uppercase tracking-wide">
                          {tx.type.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 font-medium">{tx.reason}</td>
                      <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          {tx.createdBy}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold text-sm whitespace-nowrap">
                        <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                          {isPositive ? `+${tx.amount}` : tx.amount} BB
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
