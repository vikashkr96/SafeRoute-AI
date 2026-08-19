import React from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Mic,
  Activity,
  MapPin,
  Users,
  Compass,
  Flame,
  HelpCircle,
  PlayCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentSafetyScore,
    activeIncident,
    isOffline,
    setIsOffline,
    setIsVoiceModalOpen,
    setIsArchitectureModalOpen,
    triggerEmergencySOS,
    activeJourney
  } = useSafety();

  const getStatusBadge = () => {
    if (activeIncident) {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-bold animate-pulse">
          <ShieldAlert className="w-4 h-4" />
          <span>EMERGENCY SOS ACTIVE</span>
        </div>
      );
    }
    if (currentSafetyScore < 60) {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold">
          <ShieldAlert className="w-4 h-4" />
          <span>ELEVATED RISK ({currentSafetyScore}/100)</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold">
        <ShieldCheck className="w-4 h-4" />
        <span>PROTECTED • {currentSafetyScore}/100</span>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-[9999] glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-white">SafeRoute<span className="text-emerald-400">AI</span></span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PROD v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Your AI safety guardian before, during, and after the journey
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('planner')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'planner' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Plan Journey
          </button>
          <button
            onClick={() => setActiveTab('journey')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
              activeTab === 'journey' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Live Journey
            {activeJourney && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('heatmap')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'heatmap' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Safety Heatmap
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'contacts' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Contacts
          </button>
        </nav>

        {/* Right Actions & Utilities */}
        <div className="flex items-center gap-2.5">
          {/* Live Status Badge */}
          {getStatusBadge()}

          {/* Voice SOS Trigger */}
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all hover:border-indigo-500"
            title="Voice Distress Detection"
          >
            <Mic className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span className="hidden lg:inline">Voice SOS</span>
          </button>

          {/* Architecture / How it Works Button */}
          <button
            onClick={() => setIsArchitectureModalOpen(true)}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
            title="How SafeRoute AI Works"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden xl:inline">Architecture</span>
          </button>

          {/* Offline Mode Toggle */}
          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`p-2 rounded-xl text-xs border transition-all ${
              isOffline
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={isOffline ? 'Simulating Limited Offline Connectivity' : 'Network Online'}
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
          </button>

          {/* Direct Emergency SOS Trigger Button */}
          <button
            onClick={() => triggerEmergencySOS('MANUAL_BUTTON')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black tracking-wider uppercase shadow-lg shadow-red-600/30 border border-red-400/40 transition-transform active:scale-95"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            SOS
          </button>
        </div>
      </div>

      {/* Offline Status Warning Bar if enabled */}
      {isOffline && (
        <div className="mt-2 py-1 px-3 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs text-center font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>⚠️ Limited Connectivity Mode Active: Local route monitoring, offline SOS queuing, and safe haven caches available.</span>
        </div>
      )}
    </header>
  );
};
