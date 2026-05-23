'use client';

import React from 'react';
import { Activity, Layers, Settings, CloudFog, BarChart2, Home } from 'lucide-react';

interface PriceSidebarProps {
  view: 'aqi' | 'price';
  onViewChange: (v: 'aqi' | 'price') => void;
}

export default function PriceSidebar({ view, onViewChange }: PriceSidebarProps) {
  return (
    <div className="absolute top-6 left-6 z-20 flex flex-col gap-6">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-3 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-2xl">
        <div className="bg-blue-500/20 p-2 rounded-xl border border-blue-500/30">
          <Home className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight leading-none">EstateIQ</h1>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Mumbai Price Map</span>
        </div>
      </div>

      {/* View switcher */}
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-2 rounded-2xl shadow-2xl">
        <p className="text-[9px] uppercase tracking-widest text-slate-500 px-2 mb-2">View Mode</p>
        <button
          id="view-price"
          onClick={() => onViewChange('price')}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-1
            ${view === 'price' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Price Heatmap</span>
        </button>
        <button
          id="view-aqi"
          onClick={() => onViewChange('aqi')}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all
            ${view === 'aqi' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
        >
          <CloudFog className="w-4 h-4" />
          <span>AQI Overlay</span>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-2 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-2 rounded-2xl shadow-2xl w-[68px] transition-all duration-300 hover:w-48 group overflow-hidden">
        <NavItem icon={<Activity className="w-5 h-5" />} label="Analytics" />
        <NavItem icon={<Layers className="w-5 h-5" />} label="Map Layers" />
        <div className="h-px bg-slate-800/50 my-1 mx-2" />
        <NavItem icon={<Settings className="w-5 h-5" />} label="Settings" />
      </nav>
    </div>
  );
}

function NavItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex items-center gap-4 p-3 rounded-xl transition-all w-full text-left text-slate-400 hover:text-slate-200 hover:bg-slate-800/50">
      <div className="shrink-0 flex items-center justify-center w-6 h-6">{icon}</div>
      <span className="font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm">
        {label}
      </span>
    </button>
  );
}
