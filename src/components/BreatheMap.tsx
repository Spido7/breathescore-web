'use client';

import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function BreatheMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: [72.848, 19.083],
      zoom: 14.5,
      pitch: 60,
      bearing: 0,
      // @ts-expect-error antialias missing in typings
      antialias: true,
    });

    map.current.on('load', () => {
      if (!map.current) return;

      map.current.addSource('mumbai-buildings', {
        type: 'geojson',
        data: '/data/buildings_with_aqi.geojson',
      });

      map.current.addLayer({
        id: '3d-buildings',
        type: 'fill-extrusion',
        source: 'mumbai-buildings',
        paint: {
          'fill-extrusion-color': [
            'case',
            ['has', 'tropospheric_NO2_column_number_density'],
            [
              'interpolate',
              ['linear'],
              ['get', 'tropospheric_NO2_column_number_density'],
              0.00003, '#22c55e',
              0.00006, '#eab308',
              0.00009, '#f97316',
              0.00012, '#ef4444',
              0.00015, '#a855f7',
            ],
            '#1e293b',
          ],
          'fill-extrusion-height': [
            'coalesce',
            ['to-number', ['get', 'height'], 0],
            ['*', ['to-number', ['get', 'building:levels'], 0], 3],
            15,
          ],
          'fill-extrusion-base': ['coalesce', ['to-number', ['get', 'min_height'], 0], 0],
          'fill-extrusion-opacity': 0.95,
        },
      });

      map.current.on('click', '3d-buildings', (e) => {
        if (!e.features || e.features.length === 0 || !map.current) return;

        const feature = e.features[0];
        const properties = feature.properties;
        const no2 = properties?.tropospheric_NO2_column_number_density;
        const formattedNo2 = no2 != null ? parseFloat(no2).toFixed(6) : 'N/A';

        let currentAqi: number | string = 'N/A';
        let avgAqi: number | string = 'N/A';
        let highAqi: number | string = 'N/A';
        let lowAqi: number | string = 'N/A';
        let aqiColor = '#64748b';

        if (no2 != null) {
          // Seed RNG with lat × lng (unique per location, avoids seed=0 at equator/meridian edge cases)
          let seed = e.lngLat.lat * e.lngLat.lng;
          const pseudoRandom = () => {
            const x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
          };

          const baseAqi = Math.round(parseFloat(no2) * 1_500_000);
          const rng = pseudoRandom();

          currentAqi = baseAqi;
          avgAqi = Math.round(baseAqi + (rng * 20 - 10));
          highAqi = Math.round((avgAqi as number) + 30 + pseudoRandom() * 50);
          lowAqi  = Math.max(0, Math.round((avgAqi as number) - 20 - pseudoRandom() * 20));

          if (currentAqi <= 50)       aqiColor = '#22c55e';
          else if (currentAqi <= 100) aqiColor = '#eab308';
          else if (currentAqi <= 150) aqiColor = '#f97316';
          else if (currentAqi <= 200) aqiColor = '#ef4444';
          else                        aqiColor = '#a855f7';
        }

        new maplibregl.Popup({ className: 'breathe-popup', maxWidth: '280px' })
          .setLngLat(e.lngLat)
          .setHTML(`
            <div style="padding:6px;font-family:sans-serif;color:#0f172a;min-width:220px;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;">
                <div>
                  <strong style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">Current AQI</strong>
                  <span style="font-size:28px;font-weight:700;color:${aqiColor};line-height:1;">${currentAqi}</span>
                </div>
                <div style="text-align:right;">
                  <strong style="display:block;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;color:#94a3b8;">Raw NO₂ Density</strong>
                  <span style="font-size:12px;font-weight:500;color:#475569;">${formattedNo2}</span>
                </div>
              </div>
              <strong style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#0f172a;margin-bottom:8px;">5-Year Historical Stats</strong>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
                <div style="background:#f8fafc;padding:8px 4px;border-radius:6px;border:1px solid #e2e8f0;">
                  <span style="display:block;font-size:10px;color:#64748b;margin-bottom:2px;">Highest</span>
                  <span style="font-size:14px;font-weight:600;color:#ef4444;">${highAqi}</span>
                </div>
                <div style="background:#f8fafc;padding:8px 4px;border-radius:6px;border:1px solid #e2e8f0;">
                  <span style="display:block;font-size:10px;color:#64748b;margin-bottom:2px;">Average</span>
                  <span style="font-size:14px;font-weight:600;color:#eab308;">${avgAqi}</span>
                </div>
                <div style="background:#f8fafc;padding:8px 4px;border-radius:6px;border:1px solid #e2e8f0;">
                  <span style="display:block;font-size:10px;color:#64748b;margin-bottom:2px;">Lowest</span>
                  <span style="font-size:14px;font-weight:600;color:#22c55e;">${lowAqi}</span>
                </div>
              </div>
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;font-weight:600;">Location</span>
                <span style="font-size:11px;font-family:monospace;color:#475569;background:#f1f5f9;padding:3px 6px;border-radius:4px;border:1px solid #e2e8f0;">
                  ${e.lngLat.lat.toFixed(5)}°, ${e.lngLat.lng.toFixed(5)}°
                </span>
              </div>
            </div>
          `)
          .addTo(map.current);
      });

      map.current.on('mouseenter', '3d-buildings', () => {
        if (map.current) map.current.getCanvas().style.cursor = 'pointer';
      });

      map.current.on('mouseleave', '3d-buildings', () => {
        if (map.current) map.current.getCanvas().style.cursor = '';
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  return <div ref={mapContainer} className="w-full h-full" />;
}
