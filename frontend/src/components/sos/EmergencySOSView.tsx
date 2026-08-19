import React, { useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  Share2,
  Lock,
  CheckCircle2,
  Radio,
  MapPin,
  Clock,
  AlertOctagon,
  Users,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const EmergencySOSView: React.FC = () => {
  const {
    activeIncident,
    userLocation,
    activeJourney,
    trustedContacts,
    cancelEmergencySOS
  } = useSafety();

  const [pinInput, setPinInput] = useState<string>('');
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleCancel = async () => {
    setErrorMessage('');
    const success = await cancelEmergencySOS(pinInput);
    if (success) {
      setShowCancelModal(false);
      setPinInput('');
    } else {
      setErrorMessage('Incorrect Security PIN. Emergency alert remains active.');
    }
  };

  const handleCopyLiveLink = () => {
    const liveLink = `https://saferoute.ai/track/incident-${activeIncident?.id || 'live'}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(liveLink);
      alert('📋 Emergency live tracking link copied to clipboard!');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* High-Impact Emergency Header */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-2xl shadow-red-600/40 border border-red-400/40 flex flex-col md:flex-row items-center justify-between gap-6 animate-pulse">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-16 h-16 rounded-3xl bg-white text-red-600 flex items-center justify-center shrink-0 shadow-lg">
            <ShieldAlert className="w-10 h-10 animate-bounce" />
          </div>
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-white/20 border border-white/30 tracking-widest">
              🚨 CRITICAL EMERGENCY ACTIVE
            </span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1.5">
              Automated Safety Escalation Initiated
            </h1>
            <p className="text-xs md:text-sm text-red-100 mt-1">
              Your 3 trusted guardians have been dispatched live GPS tracking and location context.
            </p>
          </div>
        </div>

        {/* Cancel SOS Trigger */}
        <button
          onClick={() => setShowCancelModal(true)}
          className="px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-red-700 font-extrabold text-xs tracking-wider uppercase shadow-xl transition-all active:scale-95 shrink-0"
        >
          Cancel SOS (PIN Protected)
        </button>
      </div>

      {/* Emergency Snapshot Context Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Live Coordinates</span>
          <div className="text-base font-extrabold text-white font-mono">
            {userLocation[0].toFixed(5)}, {userLocation[1].toFixed(5)}
          </div>
          <span className="text-[11px] text-emerald-400 font-medium">GPS Accuracy: ±3 meters</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Risk Level & Assessment</span>
          <div className="text-base font-extrabold text-red-400 flex items-center gap-1.5">
            <AlertOctagon className="w-4 h-4" />
            <span>CRITICAL (Score: 15/100)</span>
          </div>
          <span className="text-[11px] text-slate-400">Trigger: {activeIncident?.trigger_type || 'AUTO_DEVIATION_TIMEOUT'}</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Monitored Route</span>
          <div className="text-base font-extrabold text-white truncate">
            {activeJourney ? activeJourney.route_name : 'Home → University Campus'}
          </div>
          <span className="text-[11px] text-slate-400">Origin to Destination corridor</span>
        </div>
      </div>

      {/* Immediate Emergency Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <a
          href="tel:911"
          className="flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-red-600/30 transition-transform active:scale-95 text-center"
        >
          <PhoneCall className="w-5 h-5" />
          Call Emergency (911 / 112)
        </a>

        <a
          href="tel:+15559876543"
          className="flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-transform active:scale-95 text-center"
        >
          <PhoneCall className="w-5 h-5" />
          Call Mother (P1 Guardian)
        </a>

        <button
          onClick={handleCopyLiveLink}
          className="flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm border border-slate-700 transition-transform active:scale-95"
        >
          <Share2 className="w-5 h-5 text-cyan-400" />
          Copy Live Tracking Link
        </button>
      </div>

      {/* Guardian Notification Cascade Log */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Emergency Notification Cascade</h3>
          </div>
          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Real-Time SMS & Push Dispatched
          </span>
        </div>

        <div className="space-y-3">
          {trustedContacts.map((c) => (
            <div key={c.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-sm">
                  P{c.priority}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{c.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {c.relationship_type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{c.phone}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    SMS & Voice Alert Delivered
                  </span>
                  <div className="text-[10px] text-slate-400">Live GPS tracking active</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SMS Payload Preview */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
            <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
            Sample Automated Guardian Dispatch Payload:
          </div>
          <p className="text-xs font-mono text-emerald-300/90 leading-relaxed">
            "🚨 EMERGENCY: SafeRoute AI Alert for Sarah Jenkins at ({userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}). Route: Home → University. Risk: CRITICAL. Live GPS Tracking: https://saferoute.ai/track/j-{activeJourney?.id || 'sos'}"
          </p>
        </div>
      </div>

      {/* Cancel SOS PIN Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Cancel Emergency SOS</h3>
                <p className="text-xs text-slate-400">Enter your 4-digit Security PIN to verify safety.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">Security PIN (Default: 1234)</label>
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full text-center text-2xl tracking-widest font-mono py-3 px-4 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
              />
              {errorMessage && (
                <p className="text-xs text-red-400 font-semibold">{errorMessage}</p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all"
              >
                Keep SOS Active
              </button>
              <button
                onClick={handleCancel}
                className="w-1/2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all"
              >
                Verify & Cancel SOS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
