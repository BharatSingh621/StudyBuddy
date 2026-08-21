import React, { useState } from 'react';
import { useStudyBuddy } from '../lib/store';
import {
  User,
  BookOpen,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface ProfileModalProps {
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const { currentUser, updateProfile, subjects } = useStudyBuddy();

  const [name, setName] = useState(currentUser.name);
  const [grade, setGrade] = useState(currentUser.grade || 'Grade 10');
  const [section, setSection] = useState(currentUser.section || 'Section A');
  const [studentId, setStudentId] = useState(currentUser.studentId || '');
  const [bio, setBio] = useState(currentUser.bio || '');

  const [selectedStrengths, setSelectedStrengths] = useState<string[]>(
    currentUser.strengths || []
  );
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>(currentUser.needsHelp || []);

  const availabilityOptions = [
    'Weekday After School (3:30 - 5:00 PM)',
    'Weekday Evenings (5:00 - 7:00 PM)',
    'Lunch Study Block (12:00 - 1:00 PM)',
    'Saturday Morning (10:00 AM - 12:00 PM)',
    'Sunday Afternoon (2:00 - 4:00 PM)',
  ];

  const [selectedAvailability, setSelectedAvailability] = useState<string[]>(
    currentUser.availability || [availabilityOptions[0]]
  );

  const toggleStrength = (subjectName: string) => {
    setSelectedStrengths((prev) =>
      prev.includes(subjectName)
        ? prev.filter((s) => s !== subjectName)
        : [...prev, subjectName]
    );
  };

  const toggleNeed = (subjectName: string) => {
    setSelectedNeeds((prev) =>
      prev.includes(subjectName)
        ? prev.filter((s) => s !== subjectName)
        : [...prev, subjectName]
    );
  };

  const toggleAvailability = (slot: string) => {
    setSelectedAvailability((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStrengths.length === 0 || selectedNeeds.length === 0) {
      alert('Please select at least 1 strength and 1 area you need support in.');
      return;
    }

    updateProfile({
      name,
      grade,
      section,
      studentId,
      bio,
      strengths: selectedStrengths,
      needsHelp: selectedNeeds,
      availability: selectedAvailability,
      // If user was previously 'needs_correction' or 'draft', put back to 'pending_approval' or keep 'approved' if already approved
      status: currentUser.status === 'needs_correction' ? 'pending_approval' : currentUser.status,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-700">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Academic Profile & Preferences</h3>
              <p className="text-xs text-slate-500">
                Powers your AI StudyBuddy synergy calculations and peer matchmaking.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Verification Status Card */}
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 ${
            currentUser.status === 'approved'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : currentUser.status === 'needs_correction'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
          }`}
        >
          {currentUser.status === 'approved' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider">
                Verification Status: {currentUser.status.replace('_', ' ')}
              </h4>
            </div>
            <p className="text-xs mt-0.5 opacity-90">
              {currentUser.reviewComment
                ? `Teacher Comment: "${currentUser.reviewComment}"`
                : currentUser.status === 'approved'
                ? 'Your profile is verified. You are active in the AI peer matching pool.'
                : 'Your profile will be reviewed by a teacher before appearing in public match rankings.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Basic Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Official Student ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. STU-2026-042"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Grade Level</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Grade 8">Grade 8</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 11">Grade 11</option>
                <option value="Grade 12">Grade 12</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Class Section</label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g. Section A"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Strengths Selection (I Can Help With) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                My Academic Strengths (I Can Help Others With)
              </label>
              <span className="text-[11px] text-slate-400">
                {selectedStrengths.length} selected
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {subjects.map((sub) => {
                const isSelected = selectedStrengths.includes(sub.name);
                return (
                  <button
                    type="button"
                    key={sub.id}
                    onClick={() => toggleStrength(sub.name)}
                    className={`p-2 rounded-xl text-left text-xs font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{sub.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Needs Help Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                Support Areas (I Need Help With)
              </label>
              <span className="text-[11px] text-slate-400">
                {selectedNeeds.length} selected
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {subjects.map((sub) => {
                const isSelected = selectedNeeds.includes(sub.name);
                return (
                  <button
                    type="button"
                    key={sub.id}
                    onClick={() => toggleNeed(sub.name)}
                    className={`p-2 rounded-xl text-left text-xs font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 border-sky-300 text-sky-900 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{sub.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability Time Slots */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              Preferred Study Availability
            </label>
            <div className="space-y-1.5">
              {availabilityOptions.map((slot) => {
                const isSelected = selectedAvailability.includes(slot);
                return (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => toggleAvailability(slot)}
                    className={`w-full p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 border border-indigo-300 text-indigo-950 font-semibold'
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{slot}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Short Academic Bio / Goals
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Aiming to master AP Physics mechanics and happy to help anyone with calculus proofs!"
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
            >
              Save Profile & Update Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
