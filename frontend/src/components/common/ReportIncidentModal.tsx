import React, { useState } from 'react';
import {
  AlertTriangle,
  X,
  MapPin,
  Send,
  ShieldAlert
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const ReportIncidentModal: React.FC = () => {
  const {
    isReportModalOpen,
    setIsReportModalOpen,
    userLocation,
    submitCommunityReport
  } = useSafety();

  const [category, setCategory] = useState<string>('Poor Lighting');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [severity, setSeverity] = useState<string>('HIGH');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isReportModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    try {
      setIsSubmitting(true);
      await submitCommunityReport({
        user_id: 1,
        category,
        title,
        description,
        latitude: userLocation[0],
        longitude: userLocation[1],
        severity
      });
      setIsReportModalOpen(false);
      setTitle('');
      setDescription('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 max-w-lg w-full space-y-4 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Report Community Safety Concern</h3>
              <p className="text-xs text-slate-400">Help safeguard other travelers in your area</p>
            </div>
          </div>

          <button
            onClick={() => setIsReportModalOpen(false)}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Safety Concern Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="Poor Lighting">💡 Poor / Broken Lighting</option>
              <option value="Harassment">🚫 Harassment / Stalking Activity</option>
              <option value="Suspicious Activity">👁️ Suspicious Group / Loitering</option>
              <option value="Unsafe Road">🚧 Damaged Sidewalk / Unsafe Infrastructure</option>
              <option value="Accident">🚗 Traffic Collision / Hazard</option>
              <option value="Isolated Area">🏚️ Dead-End / No Cellular Coverage</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Incident Summary</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unlit walkway under rail bridge"
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Detailed Description (Optional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context on street numbers, lighting conditions, or landmarks..."
              className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Severity Rating</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option value="LOW">Low (Caution)</option>
                <option value="MEDIUM">Medium (Moderate)</option>
                <option value="HIGH">High (Urgent)</option>
                <option value="CRITICAL">Critical (Immediate Danger)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Incident Location</label>
              <div className="py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono flex items-center gap-1">
                <MapPin className="w-3 h-3 text-indigo-400" />
                {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsReportModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? 'Publishing...' : 'Submit Report'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
