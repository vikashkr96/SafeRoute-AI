import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Compass,
  ArrowRight,
  Sparkles,
  Zap,
  CheckCircle2,
  Lightbulb,
  Users,
  MapPin
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { RouteOption } from '../../types';
import { SafeMap } from '../map/SafeMap';

export const RoutePlannerView: React.FC = () => {
  const {
    routes,
    selectedRoute,
    setSelectedRoute,
    startSafeJourney,
    userLocation,
    safeZones,
    emergingZones,
    reports
  } = useSafety();

  const handleSelect = (r: RouteOption) => {
    setSelectedRoute(r);
  };

  const handleStart = () => {
    if (selectedRoute) {
      startSafeJourney(selectedRoute);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 space-y-2 shadow-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">AI Risk-Aware Routing Engine</span>
        </div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
          Start a Safe Journey
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          Comparing routes based on continuous municipal lighting, historical incident density, crowd proxies, and verified safe havens.
        </p>
      </div>

      {/* Origin & Destination Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-white">
            <span className="text-indigo-400 font-bold">📍 Origin:</span> Home (Sector 12)
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 hidden md:block" />
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-white">
            <span className="text-emerald-400 font-bold">🏁 Destination:</span> University Campus
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          <span>Guardian Monitoring Active (3 Contacts)</span>
        </div>
      </div>

      {/* Core Differentiator Highlight Banner */}
      <div className="p-4 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-start gap-3.5 shadow-lg">
        <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/40 shrink-0">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            SafeRoute AI Differentiator: Shortest Route ≠ Safest Route
          </h4>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
            While standard GPS navigation apps direct users into dark, unmonitored back-alleys to save 2-3 minutes,
            SafeRoute AI prioritizes <strong className="text-emerald-400 font-semibold">corridor illumination, active foot traffic, and proximity to safe havens</strong> to maximize personal security.
          </p>
        </div>
      </div>

      {/* Main Comparison: Routes List (Left) + Interactive Map (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Route Options (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Available Route Options (Select to Inspect)
          </h3>

          <div className="space-y-3.5">
            {routes.map((r) => {
              const isSelected = selectedRoute?.id === r.id;
              let borderClass = isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-slate-900/90' : 'border-slate-800 bg-slate-900/50 hover:border-slate-700';
              let badgeColor = r.is_recommended ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : (r.safety_score > 50 ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' : 'bg-rose-500/15 text-rose-400 border-rose-500/30');

              return (
                <div
                  key={r.id}
                  onClick={() => handleSelect(r)}
                  className={`cursor-pointer glass-panel p-5 rounded-2xl border transition-all duration-200 shadow-xl ${borderClass}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${badgeColor}`}>
                          {r.is_recommended ? '⭐ AI Recommended' : (r.safety_score > 50 ? 'Medium Risk' : 'High Risk')}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{r.distance_km} km</span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-1.5">{r.name}</h4>
                    </div>

                    {/* Safety Score Circle */}
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/80 border border-slate-700/80 shrink-0">
                      <span className={`text-lg font-extrabold ${r.safety_score >= 80 ? 'text-emerald-400' : (r.safety_score >= 50 ? 'text-amber-400' : 'text-rose-400')}`}>
                        {r.safety_score}
                      </span>
                      <span className="text-[9px] uppercase font-bold text-slate-400">Score</span>
                    </div>
                  </div>

                  {/* Route Telemetry Metrics */}
                  <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center">
                    <div className="p-1.5 rounded-lg bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">ETA</span>
                      <span className="text-xs font-bold text-white">{r.estimated_minutes} min</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Lighting</span>
                      <span className="text-xs font-bold text-emerald-400">{Math.round(r.lighting_score * 100)}%</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Incidents</span>
                      <span className={`text-xs font-bold ${r.incident_count === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {r.incident_count} reports
                      </span>
                    </div>
                  </div>

                  {/* AI Recommendation Reason */}
                  <div className="mt-3 p-2.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200">
                    <strong className="text-indigo-300 font-semibold block mb-0.5">🤖 AI Analysis:</strong>
                    {r.ai_recommendation_reason}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Start Journey CTA Button */}
          <button
            onClick={handleStart}
            disabled={!selectedRoute}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white font-extrabold text-sm tracking-wide shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:scale-98"
          >
            <Compass className="w-5 h-5" />
            <span>Start Safe Journey with {selectedRoute?.name || 'Selected Route'}</span>
          </button>
        </div>

        {/* Right Column: Live Map Inspection (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Route Visualization & Safe Havens
          </h3>

          <div className="h-[480px] w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            <SafeMap
              userLocation={userLocation}
              routes={routes}
              selectedRoute={selectedRoute}
              safeZones={safeZones}
              emergingZones={emergingZones}
              reports={reports}
              height="100%"
              zoom={14}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
