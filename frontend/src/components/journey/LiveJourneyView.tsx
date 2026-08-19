import React from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Compass,
  Navigation,
  Activity,
  Zap,
  Users,
  Check,
  RefreshCw,
  Clock
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { SafeMap } from '../map/SafeMap';
import { SafetyScoreGauge } from '../common/SafetyScoreGauge';

export const LiveJourneyView: React.FC = () => {
  const {
    activeJourney,
    currentSafetyScore,
    userLocation,
    routes,
    selectedRoute,
    safeZones,
    emergingZones,
    reports,
    isSimulating,
    simulationMode,
    startSimulation,
    stopSimulation,
    deviationResult,
    countdownSeconds,
    acknowledgeSafe,
    recalculateRoute,
    triggerEmergencySOS
  } = useSafety();

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Live Telemetry Header Bar */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Navigation className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Live Journey Active</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              {activeJourney?.route_name || 'Route A: Grand Boulevard & Metro Corridor'}
            </h2>
          </div>
        </div>

        {/* Telemetry Stats Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <div className="text-left">
              <span className="text-[9px] text-slate-400 block uppercase">Speed</span>
              <span className="text-xs font-bold text-white">4.8 km/h</span>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <div className="text-left">
              <span className="text-[9px] text-slate-400 block uppercase">ETA Remaining</span>
              <span className="text-xs font-bold text-white">{activeJourney?.estimated_minutes || 18} min</span>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <div className="text-left">
              <span className="text-[9px] text-slate-400 block uppercase">Guardians</span>
              <span className="text-xs font-bold text-white">3 Listening</span>
            </div>
          </div>

          {/* Quick Score Badge */}
          <div className={`px-4 py-1.5 rounded-2xl border flex items-center gap-2 font-bold text-xs ${
            currentSafetyScore >= 80 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : (currentSafetyScore >= 50 ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-red-500/10 border-red-500/30 text-red-400')
          }`}>
            <span>Safety: {currentSafetyScore}/100</span>
          </div>
        </div>
      </div>

      {/* Route Deviation & Auto-Escalation Warning Banner (If Deviated) */}
      {deviationResult?.is_deviated && (
        <div className="glass-emergency p-5 rounded-3xl border border-red-500/40 space-y-4 animate-pulse">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-red-600 text-white shrink-0 shadow-lg shadow-red-600/40">
                <ShieldAlert className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-500 text-white">
                    ⚠️ AI Route Deviation Detected
                  </span>
                  <span className="text-xs text-red-300 font-bold">
                    Distance Off Planned Route: {deviationResult.deviation_meters}m
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-white mt-1">
                  {deviationResult.warning_message || 'You have moved away from your planned safe corridor.'}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Automatic escalation active. If you do not verify your status, Emergency SOS will automatically notify your 3 trusted contacts.
                </p>
              </div>
            </div>

            {/* 15-Second Countdown Timer Circle */}
            {countdownSeconds !== null && (
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-red-950/80 border border-red-500/50 shrink-0">
                <span className="text-2xl font-black text-white">{countdownSeconds}s</span>
                <span className="text-[10px] text-red-300 font-semibold uppercase">Auto Escalation</span>
              </div>
            )}
          </div>

          {/* Action Options */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={acknowledgeSafe}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-transform active:scale-95"
            >
              <Check className="w-4 h-4" />
              I'm Safe (Dismiss Alert)
            </button>
            <button
              onClick={recalculateRoute}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
            >
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              Recalculate Safe Route
            </button>
            <button
              onClick={() => triggerEmergencySOS('MANUAL_BUTTON')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black uppercase shadow-lg shadow-red-600/30 transition-transform active:scale-95 ml-auto"
            >
              <ShieldAlert className="w-4 h-4" />
              Trigger SOS Immediately
            </button>
          </div>
        </div>
      )}

      {/* Main Screen Layout: Live Map (8 cols) + Simulation Controls & Score (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Live Interactive Map (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="h-[520px] w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative">
            <SafeMap
              userLocation={userLocation}
              routes={routes}
              selectedRoute={selectedRoute}
              safeZones={safeZones}
              emergingZones={emergingZones}
              reports={reports}
              isDeviated={deviationResult?.is_deviated}
              height="100%"
              zoom={15}
            />

            {/* Live GPS Coordinates Overlay Badge */}
            <div className="absolute top-4 left-4 z-[400] glass-panel px-3 py-1.5 rounded-xl text-xs text-slate-300 font-mono border border-slate-700/80 shadow-md">
              📍 GPS: {userLocation[0].toFixed(5)}, {userLocation[1].toFixed(5)}
            </div>
          </div>
        </div>

        {/* Right Column: Simulation Controls & AI Risk Breakdown (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Simulation Controller Card */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Live GPS Simulation</h3>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {isSimulating ? `Running (${simulationMode})` : 'Idle'}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Experience the full demo loop without physical movement using preset realistic GPS waypoints.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => startSimulation('SAFE')}
                disabled={isSimulating && simulationMode === 'SAFE'}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all"
              >
                <Play className="w-4 h-4" />
                Simulate Safe Journey (Corridor A)
              </button>

              <button
                onClick={() => startSimulation('DEVIATION')}
                disabled={isSimulating && simulationMode === 'DEVIATION'}
                className="w-full py-3 rounded-2xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Simulate Route Deviation (Alleyway)
              </button>

              {isSimulating && (
                <button
                  onClick={stopSimulation}
                  className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all border border-slate-700"
                >
                  <Pause className="w-4 h-4" />
                  Pause Simulation
                </button>
              )}
            </div>
          </div>

          {/* Dynamic AI Safety Gauge */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 flex flex-col items-center text-center shadow-xl">
            <SafetyScoreGauge score={currentSafetyScore} size={160} confidence={0.94} />

            <div className="w-full mt-3 pt-3 border-t border-slate-800 text-left text-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Corridor Status
              </span>
              <p className="text-slate-300 text-[11px]">
                {deviationResult?.is_deviated
                  ? `⚠️ Off-corridor by ${deviationResult.deviation_meters}m. Risk level increased.`
                  : '✓ User located within nominal 150m safe corridor envelope.'}
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
