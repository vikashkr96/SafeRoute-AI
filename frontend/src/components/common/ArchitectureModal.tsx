import React from 'react';
import {
  Shield,
  Sparkles,
  X,
  ArrowDown,
  ArrowRight,
  Database,
  Cpu,
  Radio,
  Users,
  Lock,
  Layers,
  HeartHandshake
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const ArchitectureModal: React.FC = () => {
  const { isArchitectureModalOpen, setIsArchitectureModalOpen } = useSafety();

  if (!isArchitectureModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel p-6 md:p-8 rounded-3xl border border-indigo-500/40 max-w-3xl w-full space-y-6 shadow-2xl my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">How SafeRoute AI Works</h2>
              <p className="text-xs text-slate-400">Core Architecture, End-to-End Safety Loops & Responsible AI</p>
            </div>
          </div>

          <button
            onClick={() => setIsArchitectureModalOpen(false)}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pipeline 1: Real-Time Protection & Escalation Loop */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400">
            <Cpu className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              1. Proactive Journey Protection & Escalation Pipeline
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-bold text-white mb-1">User & Route</div>
              <div className="text-[10px] text-slate-400">Home → College Waypoints</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-bold text-emerald-400 mb-1">AI Risk Engine</div>
              <div className="text-[10px] text-slate-400">Random Forest (0-100 Score)</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-bold text-amber-400 mb-1">Anomaly Detector</div>
              <div className="text-[10px] text-slate-400">Corridor Deviation &gt;150m</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-red-500/30">
              <div className="font-bold text-red-400 mb-1">Auto Escalation</div>
              <div className="text-[10px] text-slate-400">Guardian Cascade (P1, P2, P3)</div>
            </div>
          </div>
        </div>

        {/* Pipeline 2: Community Intelligence Loop */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-amber-400">
            <Database className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              2. Community Intelligence & Pattern Recognition Loop
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-bold text-white mb-1">Reports Ingestion</div>
              <div className="text-[10px] text-slate-400">Geospatial Community Flags</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-bold text-amber-400 mb-1">Cluster Detection</div>
              <div className="text-[10px] text-slate-400">Spatial Surge Density</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-rose-500/30">
              <div className="font-bold text-rose-400 mb-1">Emerging Risk Zone</div>
              <div className="text-[10px] text-slate-400">+62% Sector 4 Flagged</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30">
              <div className="font-bold text-emerald-400 mb-1">Route Avoidance</div>
              <div className="text-[10px] text-slate-400">Re-route to Lit Corridors</div>
            </div>
          </div>
        </div>

        {/* Responsible AI Framework */}
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400">
            <HeartHandshake className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Responsible & Ethical AI Principles</h3>
          </div>
          <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside leading-relaxed">
            <li><strong>AI-assisted risk estimation:</strong> Risk indicators are statistical estimates to assist awareness and do not replace physical situational vigilance.</li>
            <li><strong>Explainable Decisions:</strong> Every route score breaks down clear municipal factors (street lighting, verified safe haven proximity, foot traffic).</li>
            <li><strong>Privacy First:</strong> Live GPS coordinates are only shared with nominated trusted guardians during active deviation or emergency mode.</li>
          </ul>
        </div>

      </div>
    </div>
  );
};
