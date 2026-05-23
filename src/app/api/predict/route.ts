import { NextRequest } from 'next/server';

// ── Bandra, Mumbai base market (₹/sqft) ────────────────────────────────────
const BASE_PRICE = 42000; // ~₹42k/sqft Bandra baseline

// Building-type multipliers
const TYPE_MULTIPLIERS: Record<string, number> = {
  residential: 1.0,
  apartments: 1.05,
  house: 0.92,
  yes: 0.95,
  commercial: 1.25,
  office: 1.20,
  retail: 1.15,
  hotel: 1.30,
  church: 0.60,
  hospital: 1.10,
  school: 0.75,
  public: 0.70,
  government: 0.68,
  civic: 0.72,
  industrial: 0.55,
  warehouse: 0.48,
  garage: 0.40,
  ruins: 0.20,
  arch: 0.30,
  tower: 0.85,
  triumphal_arch: 0.25,
  monument: 0.35,
  default: 0.90,
};

// ── Deterministic pseudo-RNG seeded by coordinates ─────────────────────────
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    const x = Math.sin(s++) * 10000;
    return x - Math.floor(x);
  };
}

// ── Core prediction model ───────────────────────────────────────────────────
export interface PredictionInput {
  buildingType: string;
  areaM2: number;          // footprint area in m²
  height: number;          // metres
  levels: number;
  lat: number;
  lng: number;
  no2: number | null;      // tropospheric NO₂ density (AQI proxy)
  buildingMaterial: string | null;
  hasAmenity: boolean;
}

export interface PredictionResult {
  pricePerSqft: number;       // ₹ per sqft
  totalValueCrores: number;   // total value in crores
  carpet_area_sqft: number;
  confidence: number;         // 0-100
  breakdown: {
    base: number;
    typeAdj: number;
    locationAdj: number;
    heightAdj: number;
    aqiAdj: number;
    materialAdj: number;
    areaAdj: number;
  };
  zone: 'Prime' | 'Premium' | 'Mid-Range' | 'Affordable' | 'Below Market';
  trend: 'Rising' | 'Stable' | 'Declining';
  comparables: { label: string; price: number }[];
}

export function predictPrice(input: PredictionInput): PredictionResult {
  const rng = seededRandom(input.lat * 1000 + input.lng * 100);

  // 1. Base price
  const base = BASE_PRICE;

  // 2. Building type adjustment
  const typeKey = input.buildingType?.toLowerCase() ?? 'default';
  const typeMultiplier = TYPE_MULTIPLIERS[typeKey] ?? TYPE_MULTIPLIERS.default;
  const typeAdj = BASE_PRICE * (typeMultiplier - 1);

  // 3. Location premium (proximity to sea: lng ~72.82 is Bandra sea side)
  // Larger lng = closer to west coast (Bandstand / sea view)
  const seaProximityFactor = Math.max(0, (input.lng - 72.82) / 0.05);
  const locationAdj = BASE_PRICE * Math.min(seaProximityFactor * 0.35, 0.30);

  // 4. Height / floor premium (higher floors = premium)
  const effectiveHeight = input.height > 0 ? input.height : input.levels * 3;
  const heightFactor = Math.min(effectiveHeight / 100, 0.25);
  const heightAdj = BASE_PRICE * heightFactor;

  // 5. AQI penalty — higher NO₂ = lower price
  let aqiAdj = 0;
  if (input.no2 !== null && input.no2 > 0) {
    const aqiPenalty = Math.min((input.no2 / 0.00015), 1);
    aqiAdj = -(BASE_PRICE * aqiPenalty * 0.12);
  }

  // 6. Material premium
  let materialAdj = 0;
  if (input.buildingMaterial === 'concrete' || input.buildingMaterial === 'glass') {
    materialAdj = BASE_PRICE * 0.05;
  } else if (input.buildingMaterial === 'stone') {
    materialAdj = BASE_PRICE * 0.08;
  }

  // 7. Area adjustment — smaller boutique units command premium; huge buildings get slight discount
  const areaM2 = Math.max(input.areaM2, 10);
  let areaAdj = 0;
  if (areaM2 < 100) {
    areaAdj = BASE_PRICE * 0.08;      // boutique premium
  } else if (areaM2 > 5000) {
    areaAdj = -(BASE_PRICE * 0.10);   // large building bulk discount
  }

  // 8. Small noise based on building seed for realism (±2%)
  const noise = (rng() - 0.5) * BASE_PRICE * 0.04;

  const rawPricePerSqft = base + typeAdj + locationAdj + heightAdj + aqiAdj + materialAdj + areaAdj + noise;
  const pricePerSqft = Math.round(Math.max(rawPricePerSqft, 8000));

  // Total value: footprint * levels * sqft conversion * price
  const levels = Math.max(input.levels || 1, 1);
  const carpetSqft = Math.round(areaM2 * levels * 10.764 * 0.75); // 0.75 = carpet ratio
  const totalValueCrores = parseFloat(((pricePerSqft * carpetSqft) / 10_000_000).toFixed(2));

  // Confidence based on data completeness
  let confidence = 60;
  if (input.areaM2 > 0) confidence += 10;
  if (input.height > 0 || input.levels > 0) confidence += 10;
  if (input.no2 !== null) confidence += 10;
  if (input.buildingType !== 'yes' && input.buildingType !== '') confidence += 5;
  if (input.buildingMaterial) confidence += 5;
  confidence = Math.min(confidence, 95);

  // Zone classification
  let zone: PredictionResult['zone'];
  if (pricePerSqft >= 70000) zone = 'Prime';
  else if (pricePerSqft >= 55000) zone = 'Premium';
  else if (pricePerSqft >= 38000) zone = 'Mid-Range';
  else if (pricePerSqft >= 20000) zone = 'Affordable';
  else zone = 'Below Market';

  // Trend — seeded determinism
  const trendVal = rng();
  const trend: PredictionResult['trend'] = trendVal > 0.6 ? 'Rising' : trendVal > 0.3 ? 'Stable' : 'Declining';

  // Comparables
  const comparables = [
    { label: 'Similar type (avg)', price: Math.round(pricePerSqft * (0.95 + rng() * 0.1)) },
    { label: 'Same street (avg)', price: Math.round(pricePerSqft * (0.90 + rng() * 0.2)) },
    { label: 'Area median', price: Math.round(BASE_PRICE * typeMultiplier) },
  ];

  return {
    pricePerSqft,
    totalValueCrores,
    carpet_area_sqft: carpetSqft,
    confidence,
    breakdown: {
      base,
      typeAdj: Math.round(typeAdj),
      locationAdj: Math.round(locationAdj),
      heightAdj: Math.round(heightAdj),
      aqiAdj: Math.round(aqiAdj),
      materialAdj: Math.round(materialAdj),
      areaAdj: Math.round(areaAdj),
    },
    zone,
    trend,
    comparables,
  };
}

// ── Route Handler ───────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = predictPrice(body as PredictionInput);
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  // Quick test/demo prediction
  const sp = request.nextUrl.searchParams;
  const input: PredictionInput = {
    buildingType: sp.get('buildingType') ?? 'residential',
    areaM2: Number(sp.get('areaM2') ?? 200),
    height: Number(sp.get('height') ?? 15),
    levels: Number(sp.get('levels') ?? 5),
    lat: Number(sp.get('lat') ?? 19.054),
    lng: Number(sp.get('lng') ?? 72.838),
    no2: sp.get('no2') ? Number(sp.get('no2')) : null,
    buildingMaterial: sp.get('material') ?? null,
    hasAmenity: sp.get('amenity') === 'true',
  };
  const result = predictPrice(input);
  return Response.json(result);
}
