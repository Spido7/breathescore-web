'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import PriceSidebar from '@/components/PriceSidebar';
import PriceDashboard from '@/components/PriceDashboard';
import AnalyticsPanel from '@/components/AnalyticsPanel';
import type { PredictionResult } from '@/app/api/predict/route';
import { ArrowLeft } from 'lucide-react';

// Map components must be dynamically imported (no SSR) — maplibre-gl requires browser
const PropertyPriceMap = dynamic(() => import('@/components/PropertyPriceMap'), { ssr: false });
const BreatheMap = dynamic(() => import('@/components/BreatheMap'), { ssr: false });

type View = 'aqi' | 'price';

interface SelectedBuilding extends PredictionResult {
  properties: Record<string, unknown>;
}

export default function MapPage() {
  const [view, setView] = useState<View>('price');
  const [selectedBuilding, setSelectedBuilding] = useState<SelectedBuilding | null>(null);

  return (
    <main style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, position: 'relative', overflow: 'hidden' }}>

      {/* Back to landing page */}
      <Link
        href="/"
        className="absolute top-6 right-6 z-30 flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-slate-400 hover:text-white bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-xl transition-colors"
        aria-label="Back to BreatheScore home"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Home
      </Link>

      {/* Left sidebar — view switcher + nav */}
      <PriceSidebar view={view} onViewChange={setView} />

      {/* Right dashboard — switches between price analytics and AQI legend */}
      {view === 'price' ? (
        <PriceDashboard selectedBuilding={selectedBuilding} />
      ) : (
        <AnalyticsPanel />
      )}

      {/* Map layers (only one visible at a time) */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {view === 'price' ? (
          <PropertyPriceMap onBuildingSelect={setSelectedBuilding} />
        ) : (
          <BreatheMap />
        )}
      </div>
    </main>
  );
}
