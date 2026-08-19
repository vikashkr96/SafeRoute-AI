import React, { useState } from 'react';
import {
  Flame,
  Filter,
  AlertTriangle,
  PlusCircle,
  ThumbsUp,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { SafeMap } from '../map/SafeMap';
import { api } from '../../services/api';

export const HeatmapView: React.FC = () => {
  const {
    reports,
    safeZones,
    emergingZones,
    userLocation,
    setIsReportModalOpen,
    refreshDashboard
  } = useSafety();

  const [selectedTime, setSelectedTime] = useState<string>('30d');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [upvotedIds, setUpvotedIds] = useState<number[]>([]);

  const handleUpvote = async (id: number) => {
    if (upvotedIds.includes(id)) return;
    try {
      await api.upvoteReport(id);
      setUpvotedIds(prev => [...prev, id]);
      refreshDashboard();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredReports = reports.filter(r => {
    if (selectedCategory === 'all') return true;
    return r.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Community Safety Intelligence</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            Urban Safety Heatmap & Risk Clusters
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Real-time geospatial intelligence aggregated from verified reports, municipal data, and AI pattern detection.
          </p>
        </div>

        <button
          onClick={() => setIsReportModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-transform active:scale-95 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report Safety Concern
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-2">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          {['all', 'Poor Lighting', 'Harassment', 'Suspicious Activity', 'Unsafe Road', 'Isolated Area'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat === 'all' ? 'All Incidents' : cat}
            </button>
          ))}
        </div>

        {/* Time Filters */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTime(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedTime === t.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Heatmap Visualizer + Emerging Risk Zones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Heatmap Visual (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="h-[520px] w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            <SafeMap
              userLocation={userLocation}
              safeZones={safeZones}
              emergingZones={emergingZones}
              reports={filteredReports}
              height="100%"
              zoom={14}
            />
          </div>
        </div>

        {/* Emerging Risk Zones & Community Reports List (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* AI Emerging Risk Zones Card */}
          <div className="glass-panel p-5 rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-950/20 to-slate-900 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-400">
                <Sparkles className="w-4 h-4" />
                <h3 className="text-sm font-bold">AI Pattern Recognition</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Emerging Zones
              </span>
            </div>

            <div className="space-y-3">
              {emergingZones.map((ez) => (
                <div key={ez.id} className="p-3.5 rounded-2xl bg-slate-900/90 border border-rose-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{ez.name}</span>
                    <span className="text-[10px] font-black text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      +{ez.recent_increase_pct}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{ez.ai_insight}</p>
                  <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-500/20 text-[11px] text-amber-300 font-medium">
                    💡 {ez.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Community Reports Feed */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3 shadow-xl max-h-80 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Recent Verified Reports</h3>
              <span className="text-[11px] text-slate-400">{filteredReports.length} reports</span>
            </div>

            <div className="space-y-2.5">
              {filteredReports.map((rep) => (
                <div key={rep.id} className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-400">{rep.category}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                      {rep.severity}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">{rep.title}</h4>
                  <p className="text-[11px] text-slate-400">{rep.description}</p>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500">
                    <span>{rep.is_verified ? '✓ Verified by Sentinel' : 'Community Reported'}</span>
                    <button
                      onClick={() => handleUpvote(rep.id)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border transition-all ${
                        upvotedIds.includes(rep.id)
                          ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span>{rep.upvotes + (upvotedIds.includes(rep.id) ? 1 : 0)}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
