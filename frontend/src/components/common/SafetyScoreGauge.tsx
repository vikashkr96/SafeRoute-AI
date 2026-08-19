import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface SafetyScoreGaugeProps {
  score: number;
  size?: number;
  showLabel?: boolean;
  showConfidence?: boolean;
  confidence?: number;
}

export const SafetyScoreGauge: React.FC<SafetyScoreGaugeProps> = ({
  score,
  size = 180,
  showLabel = true,
  showConfidence = true,
  confidence = 0.92
}) => {
  const strokeWidth = size * 0.085;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  let colorClass = '#10B981'; // Emerald
  let glowClass = 'rgba(16, 185, 129, 0.35)';
  let label = 'LOW RISK';
  let badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  let Icon = ShieldCheck;

  if (clampedScore < 40) {
    colorClass = '#EF4444'; // Red
    glowClass = 'rgba(239, 68, 68, 0.45)';
    label = 'CRITICAL RISK';
    badgeBg = 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse';
    Icon = ShieldAlert;
  } else if (clampedScore < 65) {
    colorClass = '#F59E0B'; // Amber
    glowClass = 'rgba(245, 158, 11, 0.35)';
    label = 'HIGH RISK';
    badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    Icon = AlertTriangle;
  } else if (clampedScore < 80) {
    colorClass = '#06B6D4'; // Cyan/Moderate
    glowClass = 'rgba(6, 182, 212, 0.35)';
    label = 'MODERATE';
    badgeBg = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    Icon = Shield;
  }

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1F2937"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Animated Progress Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colorClass}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: 'stroke-dashoffset 0.8s ease-in-out, stroke 0.5s ease',
              filter: `drop-shadow(0 0 8px ${glowClass})`
            }}
          />
        </svg>

        {/* Inner Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <Icon className="w-5 h-5 mb-1" style={{ color: colorClass }} />
          <div className="text-3xl font-extrabold tracking-tight text-white flex items-baseline">
            {clampedScore}
            <span className="text-xs font-normal text-slate-400 ml-0.5">/100</span>
          </div>
          <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mt-0.5">
            Safety Score
          </span>
        </div>
      </div>

      {showLabel && (
        <div className="mt-3 flex flex-col items-center gap-1.5">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badgeBg}`}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colorClass }}></span>
            {label}
          </span>
          {showConfidence && (
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
              AI Confidence: <strong className="text-slate-200">{Math.round(confidence * 100)}%</strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
