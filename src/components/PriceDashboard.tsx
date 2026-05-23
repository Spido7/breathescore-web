'use client';

import React from 'react';
import { TrendingUp, Building2, MapPin } from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────
interface SelectedBuilding {
  pricePerSqft: number;
  totalValueCrores: number;
  carpet_area_sqft: number;
  confidence: number;
  zone: string;
  trend: string;
  breakdown: Record<string, number>;
  comparables: { label: string; price: number }[];
  properties: Record<string, unknown>;
}

interface PriceDashboardProps {
  selectedBuilding?: SelectedBuilding | null;
}

// ── Static overview stats ──────────────────────────────────────────────────
const MARKET_STATS = [
  { label: 'Avg Price/sqft', value: '₹49,597', color: '#3b82f6' },
  { label: 'Median Value',   value: '₹2.8Cr',  color: '#8b5cf6' },
  { label: 'YoY Growth',     value: '+8.3%',   color: '#22c55e' },
  { label: 'Active Listings',value: '1,853',   color: '#f59e0b' },
];

const PRICE_ZONES = [
  { label: 'Prime',        range: '₹70k–85k/sqft', color: '#dc2626' },
  { label: 'Premium',      range: '₹55k–70k/sqft', color: '#ca8a04' },
  { label: 'Mid-Range',    range: '₹38k–55k/sqft', color: '#16a34a' },
  { label: 'Affordable',   range: '₹20k–38k/sqft', color: '#1d4ed8' },
  { label: 'Below Market', range: '<₹20k/sqft',     color: '#6b7280' },
];

function zoneColor(zone: string) {
  const map: Record<string, string> = {
    'Prime': '#dc2626', 'Premium': '#ca8a04', 'Mid-Range': '#16a34a',
    'Affordable': '#1d4ed8', 'Below Market': '#6b7280',
  };
  return map[zone] ?? '#6b7280';
}

function trendColor(t: string) {
  return t === 'Rising' ? '#22c55e' : t === 'Declining' ? '#ef4444' : '#eab308';
}

function trendIcon(t: string) {
  return t === 'Rising' ? '↑' : t === 'Declining' ? '↓' : '→';
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function PriceDashboard({ selectedBuilding }: PriceDashboardProps) {
  return (
    <div className="absolute top-6 right-6 z-20 w-[300px] flex flex-col gap-4 max-h-[calc(100vh-3rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent pointer-events-none">

      {/* Market Overview card */}
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl shadow-2xl pointer-events-auto">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/30">
            <TrendingUp className="w-3 h-3 text-blue-400" />
          </div>
          <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Mumbai Market Overview</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {MARKET_STATS.map(s => (
            <div key={s.label} className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/30">
              <p className="text-[8px] uppercase tracking-widest text-slate-500 mb-0.5">{s.label}</p>
              <p className="text-sm font-bold" style={{ color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Selected building card */}
      {selectedBuilding && (
        <div className="bg-slate-900/80 backdrop-blur-md border border-blue-500/30 p-4 rounded-2xl shadow-2xl pointer-events-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/30">
              <Building2 className="w-3 h-3 text-blue-400" />
            </div>
            <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Selected Building</h2>
          </div>

          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Price / sqft</p>
              <p className="text-xl font-bold text-white leading-none mt-1">₹{selectedBuilding.pricePerSqft.toLocaleString('en-IN')}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Est. Value</p>
              <p className="text-base font-bold text-blue-400 leading-none mt-1">{selectedBuilding.totalValueCrores}Cr</p>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: zoneColor(selectedBuilding.zone) + '33', color: zoneColor(selectedBuilding.zone), border: `1px solid ${zoneColor(selectedBuilding.zone)}55` }}>
              {selectedBuilding.zone}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: trendColor(selectedBuilding.trend) + '22', color: trendColor(selectedBuilding.trend), border: `1px solid ${trendColor(selectedBuilding.trend)}44` }}>
              {trendIcon(selectedBuilding.trend)} {selectedBuilding.trend}
            </span>
          </div>
        </div>
      )}

      {/* Compact Price Zone Legend */}
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl shadow-2xl pointer-events-auto">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-emerald-500/20 rounded-lg flex items-center justify-center border border-emerald-500/30">
            <MapPin className="w-3 h-3 text-emerald-400" />
          </div>
          <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Heatmap Zones</h2>
        </div>
        <div className="flex flex-col gap-2">
          {PRICE_ZONES.map(z => (
            <div key={z.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: z.color, boxShadow: `0 0 6px ${z.color}88` }} />
                <span className="text-[10px] text-slate-300">{z.label}</span>
              </div>
              <span className="text-[9px] font-mono text-slate-500">{z.range}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
