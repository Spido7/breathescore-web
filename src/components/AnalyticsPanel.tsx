'use client';

import React from 'react';

export default function AnalyticsPanel() {
  return (
    <div className="absolute top-6 right-6 z-20 w-80 flex flex-col gap-4 pointer-events-none">
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl shadow-2xl pointer-events-auto">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">City Overview</h2>
        
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Average AQI</p>
              <div className="text-3xl font-bold text-white">142</div>
            </div>
            <div className="px-2 py-1 bg-orange-500/20 border border-orange-500/30 rounded text-xs font-medium text-orange-400">
              Unhealthy
            </div>
          </div>

          <div className="h-px bg-slate-800/50"></div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Sensors Active</span>
            <span className="font-mono text-sm text-emerald-400">1,904</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Buildings Tracked</span>
            <span className="font-mono text-sm text-slate-200">80,699</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl shadow-2xl pointer-events-auto">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">AQI Legend</h2>
        <div className="space-y-3">
          <LegendItem color="bg-[#22c55e]" label="Good" value="0-50" />
          <LegendItem color="bg-[#eab308]" label="Moderate" value="51-100" />
          <LegendItem color="bg-[#f97316]" label="Unhealthy for Sensitive" value="101-150" />
          <LegendItem color="bg-[#ef4444]" label="Unhealthy" value="151-200" />
          <LegendItem color="bg-[#a855f7]" label="Hazardous" value="201+" />
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label, value }: { color: string, label: string, value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${color} shadow-[0_0_8px_currentColor] opacity-80`}></div>
        <span className="text-slate-300">{label}</span>
      </div>
      <span className="font-mono text-slate-500">{value}</span>
    </div>
  );
}
