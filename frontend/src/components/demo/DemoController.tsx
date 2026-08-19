import React, { useState } from 'react';
import {
  Play,
  Flame,
  ShieldAlert,
  Compass,
  AlertTriangle,
  Clock,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Film
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const DemoController: React.FC = () => {
  const { runDemoScene } = useSafety();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [activeScene, setActiveScene] = useState<number | null>(null);

  const scenes = [
    {
      id: 1,
      title: '1. Shortest ≠ Safest',
      subtitle: 'Compare routes & AI rationale',
      icon: Compass,
      color: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10'
    },
    {
      id: 2,
      title: '2. Safe Transit',
      subtitle: 'Live GPS simulation (Score 91)',
      icon: Play,
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
    },
    {
      id: 3,
      title: '3. Route Deviation',
      subtitle: 'Diverge into unmapped alley',
      icon: AlertTriangle,
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
    },
    {
      id: 4,
      title: '4. 15s Countdown',
      subtitle: '"Are you safe?" anomaly check',
      icon: Clock,
      color: 'text-rose-400 border-rose-500/30 bg-rose-500/10'
    },
    {
      id: 5,
      title: '5. Auto Escalation',
      subtitle: 'SOS dispatch to guardians',
      icon: ShieldAlert,
      color: 'text-red-400 border-red-500/30 bg-red-500/10'
    },
    {
      id: 6,
      title: '6. Community AI',
      subtitle: 'Emerging risk surge detection',
      icon: Flame,
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
    },
  ];

  const handleSceneClick = (sceneId: number) => {
    setActiveScene(sceneId);
    runDemoScene(sceneId);
  };

  return (
    <div className="fixed bottom-14 md:bottom-5 left-1/2 transform -translate-x-1/2 z-[9000] w-full max-w-5xl px-4 pointer-events-none">
      <div className="glass-panel p-3.5 rounded-3xl border border-indigo-500/40 shadow-2xl shadow-indigo-950/60 bg-slate-950/90 pointer-events-auto backdrop-blur-xl">
        
        {/* Top Control Bar Header */}
        <div className="flex items-center justify-between gap-2 px-2 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
              <Film className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-white">🎬 Hackathon 2-Minute Demo Engine</span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Deterministic Story
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Click scenes 1 through 6 to demonstrate SafeRoute AI's end-to-end intelligence loop to judges.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700"
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {/* 6 Scripted Scene Action Buttons */}
        {isExpanded && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-2.5">
            {scenes.map((s) => {
              const Icon = s.icon;
              const isActive = activeScene === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSceneClick(s.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all duration-200 transform hover:-translate-y-0.5 active:scale-95 flex flex-col justify-between ${
                    isActive
                      ? 'border-indigo-400 bg-indigo-600/30 ring-2 ring-indigo-500/50'
                      : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-[11px] font-bold text-white truncate">{s.title}</span>
                    <Icon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  </div>
                  <span className="text-[10px] text-slate-400 block leading-tight">{s.subtitle}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
