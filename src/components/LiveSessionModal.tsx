import React, { useState, useEffect, useRef } from 'react';
import { useStudyBuddy } from '../lib/store';
import { getSupabase } from '../lib/supabase';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Coins,
  Sparkles,
  MessageSquare,
  FileText,
  X,
  Volume2,
  CheckSquare,
  Square,
  Send,
  HelpCircle,
  Share2,
  Zap,
} from 'lucide-react';

interface LiveSessionModalProps {
  sessionId: string;
  onClose: () => void;
}

export const LiveSessionModal: React.FC<LiveSessionModalProps> = ({ sessionId, onClose }) => {
  const {
    currentUser,
    sessions,
    updateLiveSessionNotes,
    completeStudySession,
    settings,
  } = useStudyBuddy();

  const session = sessions.find((s) => s.id === sessionId);

  // Timer state
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<25 | 45 | 15>(25);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const channelRef = useRef<any>(null);

  // Collaborative Scratchpad Notes
  const [notes, setNotes] = useState(
    session?.sharedNotes ||
      `# Collaborative Study Notes\n**Topic:** ${session?.topic || 'General Topic'}\n\n- Key Formula / Definition:\n- Step 1 Proof:\n- Solution Verification:\n`
  );

  // Objective Checklist
  const [checklist, setChecklist] = useState([
    { id: '1', text: 'Clarify core formula or concept definition', done: true },
    { id: '2', text: 'Work through 2 sample practice problems together', done: true },
    { id: '3', text: 'Verify solution steps and clarify edge cases', done: false },
    { id: '4', text: 'Summarize key takeaways in shared notes', done: false },
  ]);

  // Session Reactions / Micro-Chat
  const [messages, setMessages] = useState<
    { id: string; sender: string; text: string; time: string; isSystem?: boolean }
  >([
    {
      id: 'm1',
      sender: 'System',
      text: 'Live Study Room connected. Real-time collaboration active.',
      time: 'Just now',
      isSystem: true,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [problemSolvedVerified, setProblemSolvedVerified] = useState(true);
  const [completionNotes, setCompletionNotes] = useState('');
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);

  // Supabase Real-time collaboration channel subscription
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    try {
      const channel = sb.channel(`study_session_${sessionId}`, {
        config: { broadcast: { self: false } },
      });

      channel
        .on('broadcast', { event: 'notes_update' }, ({ payload }) => {
          if (payload && typeof payload.notes === 'string') {
            setNotes(payload.notes);
            updateLiveSessionNotes(sessionId, payload.notes);
          }
        })
        .on('broadcast', { event: 'new_message' }, ({ payload }) => {
          if (payload && payload.message) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === payload.message.id)) return prev;
              return [...prev, payload.message];
            });
          }
        })
        .on('broadcast', { event: 'checklist_update' }, ({ payload }) => {
          if (payload && payload.checklist) {
            setChecklist(payload.checklist);
          }
        })
        .on('broadcast', { event: 'timer_sync' }, ({ payload }) => {
          if (payload) {
            if (typeof payload.secondsLeft === 'number') setSecondsLeft(payload.secondsLeft);
            if (typeof payload.isTimerRunning === 'boolean') setIsTimerRunning(payload.isTimerRunning);
          }
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setIsSupabaseConnected(true);
          }
        });

      channelRef.current = channel;

      return () => {
        if (channelRef.current) {
          sb.removeChannel(channelRef.current);
        }
      };
    } catch (err) {
      console.warn('Supabase realtime init error:', err);
    }
  }, [sessionId]);

  // Timer countdown
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsLeft]);

  // Sync notes back to store and broadcast via Supabase
  const handleNotesChange = (val: string) => {
    setNotes(val);
    updateLiveSessionNotes(sessionId, val);

    if (channelRef.current && isSupabaseConnected) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'notes_update',
        payload: { notes: val, senderId: currentUser.id },
      });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSetTimerMode = (minutes: 25 | 45 | 15) => {
    setTimerMode(minutes);
    const newSecs = minutes * 60;
    setSecondsLeft(newSecs);
    setIsTimerRunning(false);

    if (channelRef.current && isSupabaseConnected) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'timer_sync',
        payload: { secondsLeft: newSecs, isTimerRunning: false },
      });
    }
  };

  const handleToggleTimer = () => {
    const nextRunning = !isTimerRunning;
    setIsTimerRunning(nextRunning);

    if (channelRef.current && isSupabaseConnected) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'timer_sync',
        payload: { secondsLeft, isTimerRunning: nextRunning },
      });
    }
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;

    const newMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sender: currentUser.name,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    if (!textToSend) setChatInput('');

    // Broadcast message to peer via Supabase
    if (channelRef.current && isSupabaseConnected) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'new_message',
        payload: { message: newMsg },
      });
    }

    // Simulate partner response if questioning
    if (text.includes('?') && !isSupabaseConnected) {
      setTimeout(() => {
        const partnerName =
          session?.hostStudentId === currentUser.id
            ? session?.participantStudentName
            : session?.hostStudentName;
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-reply`,
            sender: partnerName || 'StudyBuddy Partner',
            text: 'Great question! Look at line 2 in the shared notes, that explains the substitution.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 1200);
    }
  };

  const toggleChecklistItem = (id: string) => {
    const updated = checklist.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
    setChecklist(updated);

    if (channelRef.current && isSupabaseConnected) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'checklist_update',
        payload: { checklist: updated },
      });
    }
  };

  const handleCompleteAndReward = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // fallback if canvas not available
    }

    completeStudySession(
      sessionId,
      problemSolvedVerified,
      completionNotes || `Verified problem resolution in ${session?.subject} (${session?.topic})`
    );
    onClose();
  };

  if (!session) return null;

  const partnerName =
    session.hostStudentId === currentUser.id
      ? session.participantStudentName
      : session.hostStudentName;

  const isCompleted = session.status === 'completed';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[95vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-500/30 text-sky-300 uppercase tracking-wide border border-indigo-400/30">
                  {session.subject}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {isSupabaseConnected ? 'Supabase Realtime Live' : 'Live Room Sync'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight mt-0.5">
                {session.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSupabaseConnected && (
              <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700/50 text-[11px] text-indigo-300 font-medium">
                <Zap className="w-3 h-3 text-indigo-400" />
                Supabase Channel
              </div>
            )}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Studying with <strong className="text-white">{partnerName}</strong>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-y-auto flex-1 bg-slate-50/50">
          {/* Left 2 Cols: Shared Scratchpad & Objectives */}
          <div className="lg:col-span-2 space-y-4">
            {/* Live Study Timer Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                    {formatTime(secondsLeft)}
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Focused Study Timer
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => handleSetTimerMode(25)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                    timerMode === 25 ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
                  }`}
                >
                  25m
                </button>
                <button
                  onClick={() => handleSetTimerMode(45)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                    timerMode === 45 ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
                  }`}
                >
                  45m
                </button>
                <button
                  onClick={() => handleSetTimerMode(15)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                    timerMode === 15 ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-600'
                  }`}
                >
                  15m
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleTimer}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                    isTimerRunning
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  {isTimerRunning ? 'Pause Timer' : 'Start Focus Timer'}
                </button>
                <button
                  onClick={() => {
                    handleSetTimerMode(timerMode);
                  }}
                  className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Shared Collaborative Scratchpad */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col flex-1">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Live Collaborative Scratchpad
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Real-time Sync
                </span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                disabled={isCompleted}
                rows={10}
                placeholder="Type formulas, notes, step-by-step proofs, and shared review material here..."
                className="w-full text-xs font-mono bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 resize-none leading-relaxed"
              />
            </div>

            {/* Session Objective Checklist */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  Session Goal Checklist
                </h4>
                <span className="text-xs font-semibold text-emerald-600">
                  {checklist.filter((c) => c.done).length}/{checklist.length} Completed
                </span>
              </div>

              <div className="space-y-2">
                {checklist.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleChecklistItem(item.id)}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      item.done
                        ? 'bg-emerald-50/70 text-emerald-900 line-through'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right 1 Col: Live Micro-Chat & Completion Panel */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* Real-time Interaction Stream */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex-1 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                  Study Room Chat
                </h4>
                <span className="text-[11px] text-slate-400">Academic only</span>
              </div>

              {/* Chat messages */}
              <div className="space-y-2.5 overflow-y-auto max-h-56 flex-1 pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`text-xs p-2.5 rounded-xl ${
                      m.isSystem
                        ? 'bg-indigo-50 text-indigo-900 border border-indigo-100 font-medium'
                        : m.sender === currentUser.name
                        ? 'bg-slate-900 text-white ml-4'
                        : 'bg-slate-100 text-slate-800 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5 text-[10px] opacity-70">
                      <span className="font-bold">{m.sender}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="leading-snug">{m.text}</p>
                  </div>
                ))}
              </div>

              {/* Quick Academic Reactions */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleSendMessage('Got it! Makes total sense.')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 rounded-lg"
                >
                  👍 Got it!
                </button>
                <button
                  onClick={() => handleSendMessage('Can we redo step 2 together?')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 rounded-lg"
                >
                  🔁 Redo Step 2
                </button>
                <button
                  onClick={() => handleSendMessage('Problem solved! Ready to verify.')}
                  className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-lg border border-emerald-200"
                >
                  🎉 Problem Solved
                </button>
              </div>

              {/* Chat Input */}
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask partner or clarify formula..."
                  className="flex-1 text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={() => handleSendMessage()}
                  className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Complete & Verify Card */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-400 text-amber-950 font-black">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Reward Guarantee</h4>
                  <p className="text-[11px] text-indigo-200">
                    +{settings.brainBucksRewards.completeSession} BB automatically awarded to both students on verification.
                  </p>
                </div>
              </div>

              {isCompleted ? (
                <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-xl p-3 text-center">
                  <span className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Verified & Completed!
                  </span>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Reward points recorded in ledger.
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => setShowCompletionDialog(true)}
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-extrabold text-sm rounded-xl transition-all shadow-md shadow-amber-950/30 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Completed & Claim +5 BB
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Completion Confirmation Modal */}
        {showCompletionDialog && (
          <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                <Coins className="w-6 h-6" />
              </div>

              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900">
                  Verify & Complete Study Session
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Did both students successfully solve the academic questions in {session.subject}?
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={problemSolvedVerified}
                    onChange={(e) => setProblemSolvedVerified(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Verified: Academic Problem was solved successfully</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Brief Outcome / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="e.g. Mastered proof for question 4 and compound angles."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setShowCompletionDialog(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Continue Studying
                </button>
                <button
                  onClick={handleCompleteAndReward}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-200 cursor-pointer"
                >
                  Confirm & Disburse BB
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
