import React from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Compass,
  MapPin,
  AlertTriangle,
  Users,
  Radio,
  Share2,
  Mic,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  Zap
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { SafetyScoreGauge } from '../common/SafetyScoreGauge';
import { SafeMap } from '../map/SafeMap';

export const DashboardView: React.FC = () => {
  const {
    dashboardData,
    activeJourney,
    currentSafetyScore,
    userLocation,
    routes,
    selectedRoute,
    safeZones,
    emergingZones,
    reports,
    setActiveTab,
    triggerEmergencySOS,
    setIsVoiceModalOpen,
    setIsReportModalOpen
  } = useSafety();

  const handleShareLocation = () => {
    const shareText = `📍 I am sharing my SafeRoute AI live protection link: https://saferoute.ai/track/sarah-jenkins (Current Safety Score: ${currentSafetyScore}/100)`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      alert('📋 Live safety tracking link copied to clipboard!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900/90 via-indigo-950/30 to-slate-900/90 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">SafeRoute AI Active Sentinel</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, <span className="text-indigo-400">{dashboardData?.user_name || 'Sarah'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time urban risk intelligence and proactive corridor protection active.
          </p>
        </div>

        {/* Quick Action Buttons Pill */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveTab('planner')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all transform hover:-translate-y-0.5"
          >
            <Compass className="w-4 h-4" />
            Start Safe Journey
          </button>
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Report Risk
          </button>
          <button
            onClick={handleShareLocation}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
          >
            <Share2 className="w-4 h-4 text-cyan-400" />
            Share Location
          </button>
        </div>
      </div>

      {/* Main Grid: Safety Card + Active Journey + Quick Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: AI Safety Score & Explainability (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col items-center text-center relative overflow-hidden shadow-xl">
            <div className="absolute top-4 left-4 flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              AI Risk Model
            </div>
            
            <div className="mt-4 mb-2">
              <SafetyScoreGauge score={currentSafetyScore} size={190} confidence={0.92} />
            </div>

            {/* Explainable AI Factors Preview */}
            <div className="w-full mt-4 pt-4 border-t border-slate-800/80 text-left space-y-2.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Why is this score calculated?
              </span>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-400 font-semibold text-[11px]">
                  <span>✓ High-Luminance Corridor</span>
                  <span className="text-[10px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">+15 pts</span>
                </div>
                <p className="text-[11px] text-slate-400">Continuous municipal LED illumination on Grand Blvd.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-400 font-semibold text-[11px]">
                  <span>✓ Safe Haven Proximity</span>
                  <span className="text-[10px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">+20 pts</span>
                </div>
                <p className="text-[11px] text-slate-400">Within 350m of Central Police Precinct 4 & 24/7 ER.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-indigo-400 font-semibold text-[11px]">
                  <span>• Verified Transit Corridor</span>
                  <span className="text-[10px] bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">Nominal</span>
                </div>
                <p className="text-[11px] text-slate-400">Active bus schedule & moderate evening foot traffic.</p>
              </div>
            </div>
          </div>

          {/* Trusted Contacts Preview Card */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Emergency Guardians</h3>
              </div>
              <button
                onClick={() => setActiveTab('contacts')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
              >
                Manage <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              {dashboardData?.trusted_contacts.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">{c.name}</div>
                      <div className="text-[10px] text-slate-400">{c.relationship_type} • {c.phone}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    P{c.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Journey / Map & Emerging Alerts (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Active Journey Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Planned Corridor</span>
                  <h3 className="text-base font-bold text-white">
                    {activeJourney ? activeJourney.route_name : 'Home → University Campus'}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  {activeJourney ? activeJourney.status : 'READY TO START'}
                </span>
                <button
                  onClick={() => setActiveTab(activeJourney ? 'journey' : 'planner')}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md"
                >
                  {activeJourney ? 'View Live Map' : 'Select Route'}
                </button>
              </div>
            </div>

            {/* Journey Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Distance</span>
                <span className="text-lg font-bold text-white">{activeJourney?.distance_km || 4.2} km</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">ETA Duration</span>
                <span className="text-lg font-bold text-white">{activeJourney?.estimated_minutes || 18} min</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Safe Havens</span>
                <span className="text-lg font-bold text-emerald-400">3 on path</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Risk Index</span>
                <span className="text-lg font-bold text-emerald-400">LOW (91)</span>
              </div>
            </div>

            {/* Embedded Live Map Preview */}
            <div className="h-72 w-full rounded-2xl overflow-hidden border border-slate-800">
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

          {/* Emerging Risk Zones & Recent Alerts Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Emerging Risk Zone Card */}
            <div className="glass-panel p-5 rounded-3xl border border-rose-500/20 bg-gradient-to-br from-rose-950/20 to-slate-900 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-400">
                  <Zap className="w-4 h-4 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Emerging Risk Cluster</span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  +62% SURGE
                </span>
              </div>

              <h4 className="text-sm font-bold text-white">Sector 4 Industrial Transit Corridor</h4>
              <p className="text-xs text-slate-300">
                AI detected 14 clustered community complaints within 7 days. Streetlight outage confirmed.
              </p>
              <div className="p-2 rounded-xl bg-slate-900/90 border border-rose-500/20 text-[11px] text-amber-300 font-medium">
                💡 AI Recommendation: Avoid area after 9:00 PM. Re-route via Metro Boulevard.
              </div>
            </div>

            {/* Real-time Sentinel Alerts */}
            <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-400">
                  <Radio className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Live Sentinel Feed</span>
                </div>
                <span className="text-[10px] text-slate-400">Updated now</span>
              </div>

              <div className="space-y-2">
                {dashboardData?.recent_alerts.map((al) => (
                  <div key={al.id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800/90 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{al.title}</span>
                      <span className="text-[10px] text-slate-400">{al.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{al.message}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
