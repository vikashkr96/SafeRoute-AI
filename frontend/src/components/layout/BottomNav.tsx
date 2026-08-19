import React from 'react';
import { Activity, Compass, MapPin, Flame, Users, ShieldAlert } from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, triggerEmergencySOS, activeJourney } = useSafety();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[9999] glass-panel border-t border-slate-800 px-2 py-2 flex items-center justify-around">
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors ${
          activeTab === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-slate-400'
        }`}
      >
        <Activity className="w-4 h-4" />
        Dashboard
      </button>

      <button
        onClick={() => setActiveTab('planner')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors ${
          activeTab === 'planner' ? 'text-indigo-400 font-bold' : 'text-slate-400'
        }`}
      >
        <Compass className="w-4 h-4" />
        Plan
      </button>

      {/* Floating Center SOS Button */}
      <button
        onClick={() => triggerEmergencySOS('MANUAL_BUTTON')}
        className="w-12 h-12 -mt-5 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 text-white flex flex-col items-center justify-center shadow-lg shadow-red-500/40 border-2 border-slate-900 active:scale-95 transition-transform"
      >
        <ShieldAlert className="w-5 h-5" />
        <span className="text-[9px] font-black tracking-wider">SOS</span>
      </button>

      <button
        onClick={() => setActiveTab('journey')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors relative ${
          activeTab === 'journey' ? 'text-indigo-400 font-bold' : 'text-slate-400'
        }`}
      >
        <MapPin className="w-4 h-4" />
        Journey
        {activeJourney && (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 absolute top-1 right-3"></span>
        )}
      </button>

      <button
        onClick={() => setActiveTab('heatmap')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors ${
          activeTab === 'heatmap' ? 'text-indigo-400 font-bold' : 'text-slate-400'
        }`}
      >
        <Flame className="w-4 h-4 text-amber-400" />
        Heatmap
      </button>
    </div>
  );
};
