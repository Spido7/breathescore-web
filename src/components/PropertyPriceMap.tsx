'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { PredictionResult, PredictionInput } from '@/app/api/predict/route';
import * as turf from '@turf/turf';

interface PropertyPriceMapProps {
  onBuildingSelect?: (result: PredictionResult & { properties: Record<string, unknown> }) => void;
}

// Price → color gradient (₹/sqft)
const PRICE_STOPS: [number, string][] = [
  [8000,  '#1e3a5f'],
  [20000, '#1d4ed8'],
  [38000, '#0891b2'],
  [55000, '#16a34a'],
  [70000, '#ca8a04'],
  [85000, '#dc2626'],
];

function lerpColor(a: string, b: string, t: number): string {
  const ah = parseInt(a.slice(1), 16);
  const bh = parseInt(b.slice(1), 16);
  const ar = (ah >> 16) & 255, ag = (ah >> 8) & 255, ab = ah & 255;
  const br = (bh >> 16) & 255, bg = (bh >> 8) & 255, bb = bh & 255;
  const r  = Math.round(ar + (br - ar) * t);
  const g  = Math.round(ag + (bg - ag) * t);
  const b2 = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b2.toString(16).padStart(2,'0')}`;
}

export function priceToColor(price: number): string {
  for (let i = PRICE_STOPS.length - 1; i >= 0; i--) {
    if (price >= PRICE_STOPS[i][0]) {
      if (i === PRICE_STOPS.length - 1) return PRICE_STOPS[i][1];
      const [p0, c0] = PRICE_STOPS[i];
      const [p1, c1] = PRICE_STOPS[i + 1];
      const t = (price - p0) / (p1 - p0);
      return lerpColor(c0, c1, t);
    }
  }
  return PRICE_STOPS[0][1];
}

function zoneColor(zone: string) {
  const map: Record<string, string> = {
    'Prime': '#dc2626', 'Premium': '#ca8a04', 'Mid-Range': '#16a34a',
    'Affordable': '#1d4ed8', 'Below Market': '#6b7280',
  };
  return map[zone] ?? '#6b7280';
}

function trendIcon(trend: string) {
  return trend === 'Rising' ? '↑' : trend === 'Declining' ? '↓' : '→';
}

function trendColor(trend: string) {
  return trend === 'Rising' ? '#22c55e' : trend === 'Declining' ? '#ef4444' : '#eab308';
}

export default function PropertyPriceMap({ onBuildingSelect }: PropertyPriceMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);

  const handleBuildingClick = useCallback(async (
    e: maplibregl.MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }
  ) => {
    if (!e.features || e.features.length === 0 || !map.current) return;

    const feature = e.features[0];
    const props = feature.properties as Record<string, unknown>;

    let areaM2 = 0;
    try {
      areaM2 = turf.area(feature as unknown as turf.AllGeoJSON);
    } catch { areaM2 = 150; }

    const input: PredictionInput = {
      buildingType:     (props.building as string) ?? 'yes',
      areaM2,
      height:           parseFloat((props.height as string) ?? '0') || 0,
      levels:           parseInt((props['building:levels'] as string) ?? '0') || 0,
      lat:              e.lngLat.lat,
      lng:              e.lngLat.lng,
      no2:              props.tropospheric_NO2_column_number_density != null
                          ? parseFloat(props.tropospheric_NO2_column_number_density as string)
                          : null,
      buildingMaterial: (props['building:material'] as string) ?? null,
      hasAmenity:       !!props.amenity,
    };

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const prediction: PredictionResult = await res.json();

      popupRef.current?.remove();

      const bkColor = zoneColor(prediction.zone);
      const tc = trendColor(prediction.trend);
      const ti = trendIcon(prediction.trend);

      const breakdownRows = (
        [
          ['Base Market',       prediction.breakdown.base],
          ['Building Type',     prediction.breakdown.typeAdj],
          ['Location Premium',  prediction.breakdown.locationAdj],
          ['Height Bonus',      prediction.breakdown.heightAdj],
          ['AQI Impact',        prediction.breakdown.aqiAdj],
          ['Material',          prediction.breakdown.materialAdj],
          ['Area Factor',       prediction.breakdown.areaAdj],
        ] as [string, number][]
      ).map(([label, val]) => {
        const color = val >= 0 ? '#22c55e' : '#ef4444';
        const sign  = val >= 0 ? '+' : '';
        return `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #e2e8f0;">
          <span style="font-size:11px;color:#475569;">${label}</span>
          <span style="font-size:11px;font-weight:600;color:${color};">${sign}₹${Math.abs(val).toLocaleString('en-IN')}</span>
        </div>`;
      }).join('');

      const comparableRows = prediction.comparables.map(c =>
        `<div style="display:flex;justify-content:space-between;padding:2px 0;">
          <span style="font-size:10px;color:#64748b;">${c.label}</span>
          <span style="font-size:10px;font-weight:600;color:#334155;">₹${c.price.toLocaleString('en-IN')}/sqft</span>
        </div>`
      ).join('');

      const html = `
        <div style="font-family:'Inter',sans-serif;color:#0f172a;min-width:280px;max-width:320px;">
          <div style="background:${bkColor};padding:8px 14px;border-radius:8px 8px 0 0;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;color:rgba(255,255,255,0.8);text-transform:uppercase;letter-spacing:0.08em;">Zone</div>
              <div style="font-size:16px;font-weight:700;color:#fff;">${prediction.zone}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:10px;color:rgba(255,255,255,0.8);">Market Trend</div>
              <div style="font-size:18px;font-weight:700;color:${tc};">${ti} ${prediction.trend}</div>
            </div>
          </div>
          <div style="padding:12px;background:#fff;border-radius:0 0 8px 8px;">
            <div style="display:flex;align-items:flex-end;gap:12px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;">
              <div>
                <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">Price per sqft</div>
                <div style="font-size:30px;font-weight:800;color:#0f172a;line-height:1.1;">₹${prediction.pricePerSqft.toLocaleString('en-IN')}</div>
              </div>
              <div style="text-align:right;flex:1;">
                <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;">Est. Total Value</div>
                <div style="font-size:18px;font-weight:700;color:#1d4ed8;">${prediction.totalValueCrores}Cr</div>
                <div style="font-size:10px;color:#64748b;">${prediction.carpet_area_sqft.toLocaleString('en-IN')} sqft carpet</div>
              </div>
            </div>
            <div style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <span style="font-size:10px;color:#64748b;font-weight:600;text-transform:uppercase;">Prediction Confidence</span>
                <span style="font-size:10px;font-weight:700;color:#0f172a;">${prediction.confidence}%</span>
              </div>
              <div style="height:6px;background:#f1f5f9;border-radius:99px;overflow:hidden;">
                <div style="height:100%;width:${prediction.confidence}%;background:linear-gradient(90deg,#1d4ed8,#06b6d4);border-radius:99px;"></div>
              </div>
            </div>
            <div style="margin-bottom:12px;">
              <div style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#0f172a;margin-bottom:6px;">Price Breakdown (₹/sqft)</div>
              ${breakdownRows}
            </div>
            <div style="margin-bottom:10px;">
              <div style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#0f172a;margin-bottom:4px;">Market Comparables</div>
              ${comparableRows}
            </div>
            <div style="background:#f8fafc;padding:8px 10px;border-radius:6px;border:1px solid #e2e8f0;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
                <div><span style="font-size:9px;color:#94a3b8;display:block;">TYPE</span><span style="font-size:11px;font-weight:600;color:#334155;">${props.building ?? '—'}</span></div>
                <div><span style="font-size:9px;color:#94a3b8;display:block;">HEIGHT</span><span style="font-size:11px;font-weight:600;color:#334155;">${props.height ?? (props['building:levels'] ? props['building:levels'] + ' floors' : '—')}</span></div>
                <div><span style="font-size:9px;color:#94a3b8;display:block;">FOOTPRINT</span><span style="font-size:11px;font-weight:600;color:#334155;">${Math.round(areaM2)} m²</span></div>
                <div><span style="font-size:9px;color:#94a3b8;display:block;">MATERIAL</span><span style="font-size:11px;font-weight:600;color:#334155;">${props['building:material'] ?? '—'}</span></div>
              </div>
            </div>
            <div style="margin-top:8px;font-size:9px;color:#94a3b8;text-align:center;">
              ${e.lngLat.lat.toFixed(5)}°N, ${e.lngLat.lng.toFixed(5)}°E
            </div>
          </div>
        </div>
      `;

      popupRef.current = new maplibregl.Popup({ maxWidth: '340px', className: 'price-popup' })
        .setLngLat(e.lngLat)
        .setHTML(html)
        .addTo(map.current);

      onBuildingSelect?.({ ...prediction, properties: props });
    } catch (err) {
      console.error('Prediction failed:', err);
    }
  }, [onBuildingSelect]);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: [72.838, 19.054],
      zoom: 14.5,
      pitch: 52,
      bearing: -15,
      // @ts-expect-error antialias missing in typings
      antialias: true,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right');

    map.current.on('load', () => {
      if (!map.current) return;

      map.current.addSource('price-buildings', {
        type: 'geojson',
        data: '/data/buildings_with_aqi.geojson',
        generateId: true,
      });

      const colorExpr: any = [
        'case',
        ['has', 'price_per_sqft'],
        [
          'interpolate', ['linear'], ['get', 'price_per_sqft'],
          8000,  '#1e3a5f',
          20000, '#1d4ed8',
          38000, '#0891b2',
          55000, '#16a34a',
          70000, '#ca8a04',
          85000, '#dc2626',
        ],
        '#334155',
      ];

      map.current.addLayer({
        id: 'price-buildings-3d',
        type: 'fill-extrusion',
        source: 'price-buildings',
        paint: {
          'fill-extrusion-color': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            '#ffffff',
            colorExpr,
          ],
          'fill-extrusion-height': [
            'coalesce',
            ['to-number', ['get', 'height'], 0],
            ['*', ['to-number', ['get', 'building:levels'], 0], 3.5],
            12,
          ],
          'fill-extrusion-base':    ['coalesce', ['to-number', ['get', 'min_height'], 0], 0],
          'fill-extrusion-opacity': 0.92,
        },
      });

      let hoveredId: string | number | null = null;

      map.current.on('mousemove', 'price-buildings-3d', (e) => {
        if (!map.current) return;
        map.current.getCanvas().style.cursor = 'pointer';
        if (e.features && e.features.length > 0) {
          const fid = e.features[0].id;
          if (hoveredId !== null && hoveredId !== fid) {
            map.current.setFeatureState({ source: 'price-buildings', id: hoveredId }, { hover: false });
          }
          hoveredId = fid ?? null;
          if (hoveredId !== null) {
            map.current.setFeatureState({ source: 'price-buildings', id: hoveredId }, { hover: true });
          }
        }
      });

      map.current.on('mouseleave', 'price-buildings-3d', () => {
        if (!map.current) return;
        map.current.getCanvas().style.cursor = '';
        if (hoveredId !== null) {
          map.current.setFeatureState({ source: 'price-buildings', id: hoveredId }, { hover: false });
          hoveredId = null;
        }
      });

      map.current.on('click', 'price-buildings-3d', handleBuildingClick);
    });

    return () => {
      popupRef.current?.remove();
      map.current?.remove();
      map.current = null;
    };
  }, [handleBuildingClick]);

  return <div ref={mapContainer} className="w-full h-full" />;
}
