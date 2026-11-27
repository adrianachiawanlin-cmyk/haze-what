import {
  HourlySnapshot,
  Pm25Band,
  PsiBand,
  PsiBandMeta,
  RegionKey,
  RegionalReading,
  ScenarioDefinition,
  ScenarioId,
  SubRegionKey,
} from '../types/psi';

export const SUB_REGIONS: SubRegionKey[] = [
  'north',
  'south',
  'east',
  'west',
  'central',
];

export const ALL_REGIONS: RegionKey[] = [
  'national',
  'north',
  'south',
  'east',
  'west',
  'central',
];

export const REGION_LABELS: Record<RegionKey, string> = {
  national: 'National',
  north: 'North',
  south: 'South',
  east: 'East',
  west: 'West',
  central: 'Central',
};

export const REGION_TOWNS: Record<SubRegionKey, string[]> = {
  north: ['Woodlands', 'Yishun', 'Sembawang', 'Admiralty', 'Marsiling', 'Kranji'],
  south: ['Marina South', 'Sentosa', 'Bukit Merah', 'Queenstown', 'HarbourFront', 'Tanjong Pagar'],
  east: ['Tampines', 'Changi', 'Bedok', 'Pasir Ris', 'Punggol', 'Sengkang'],
  west: ['Jurong West', 'Jurong East', 'Clementi', 'Bukit Batok', 'Choa Chu Kang', 'Tuas'],
  central: ['Bishan', 'Toa Payoh', 'Ang Mo Kio', 'Novena', 'Orchard', 'Serangoon'],
};

export const REGION_COLORS: Record<RegionKey, string> = {
  national: '#0F172A',
  north: '#0284C7',
  south: '#0F766E',
  east: '#7C3AED',
  west: '#D97706',
  central: '#E11D48',
};

export const PSI_BAND_GUIDE: PsiBandMeta[] = [
  {
    band: 'Good',
    rangeLabel: '0 – 50',
    min: 0,
    max: 50,
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    accentHex: '#059669',
    mapFillHex: '#D1FAE5',
    mapStrokeHex: '#059669',
    generalAdvice: 'Normal activities.',
    vulnerableAdvice: 'Normal activities.',
    outdoorActivity: 'Ideal conditions for all outdoor sports and commuting.',
  },
  {
    band: 'Moderate',
    rangeLabel: '51 – 100',
    min: 51,
    max: 100,
    textClass: 'text-sky-700',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    accentHex: '#0284C7',
    mapFillHex: '#E0F2FE',
    mapStrokeHex: '#0284C7',
    generalAdvice: 'Normal activities.',
    vulnerableAdvice: 'Normal activities; monitor symptoms if unusually sensitive.',
    outdoorActivity: 'Routine outdoor activity remains safe across Singapore.',
  },
  {
    band: 'Unhealthy',
    rangeLabel: '101 – 200',
    min: 101,
    max: 200,
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    accentHex: '#D97706',
    mapFillHex: '#FEF3C7',
    mapStrokeHex: '#D97706',
    generalAdvice: 'Reduce prolonged or strenuous outdoor physical exertion.',
    vulnerableAdvice:
      'Elderly, pregnant women, children, and heart/lung patients should minimise outdoor exertion.',
    outdoorActivity: 'Move intense workouts indoors and keep windows closed when hazy.',
  },
  {
    band: 'Very Unhealthy',
    rangeLabel: '201 – 300',
    min: 201,
    max: 300,
    textClass: 'text-orange-700',
    bgClass: 'bg-orange-50',
    borderClass: 'border-orange-200',
    accentHex: '#EA580C',
    mapFillHex: '#FFEDD5',
    mapStrokeHex: '#EA580C',
    generalAdvice: 'Avoid prolonged or strenuous outdoor physical exertion.',
    vulnerableAdvice:
      'Minimise all outdoor activity; keep N95 masks ready if going outside briefly.',
    outdoorActivity: 'Use air purifiers indoors and wear a properly fitted N95 mask outdoors.',
  },
  {
    band: 'Hazardous',
    rangeLabel: '> 300',
    min: 301,
    max: 500,
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    accentHex: '#DC2626',
    mapFillHex: '#FFE4E6',
    mapStrokeHex: '#DC2626',
    generalAdvice: 'Minimise outdoor activity; stay indoors with windows and doors closed.',
    vulnerableAdvice: 'Avoid all outdoor exposure and seek medical attention if breathless.',
    outdoorActivity: 'Cancel outdoor events; wear N95 respirator if essential travel is required.',
  },
];

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'live',
    label: 'Live NEA Feed',
    summary: 'Real-time hourly readings pulled from Singapore NEA via data.gov.sg.',
    windPattern: 'NNE 15 km/h',
  },
  {
    id: 'moderate',
    label: 'Mild Haze',
    summary: 'Simulated light afternoon haze drifting across western and central planning areas.',
    windPattern: 'SSE 14 km/h',
  },
  {
    id: 'clear',
    label: 'Monsoon Clear',
    summary: 'Simulated Northeast Monsoon showers keeping particulate levels low islandwide.',
    windPattern: 'NNE 19 km/h',
  },
  {
    id: 'haze',
    label: 'Transboundary Haze',
    summary: 'Simulated elevated PM2.5 plume moving from southwest across Jurong and Central.',
    windPattern: 'SW 16 km/h',
  },
  {
    id: 'severe',
    label: 'Severe Episode',
    summary: 'Simulated dense regional smoke accumulation exceeding 200 PSI.',
    windPattern: 'SSW 11 km/h',
  },
];

export function getPsiBandMeta(psi: number): PsiBandMeta {
  if (psi <= 50) return PSI_BAND_GUIDE[0];
  if (psi <= 100) return PSI_BAND_GUIDE[1];
  if (psi <= 200) return PSI_BAND_GUIDE[2];
  if (psi <= 300) return PSI_BAND_GUIDE[3];
  return PSI_BAND_GUIDE[4];
}

export function getPsiBand(psi: number): PsiBand {
  return getPsiBandMeta(psi).band;
}

export function getPm25Band(pm25: number): { band: Pm25Band; textClass: string } {
  if (pm25 <= 55) return { band: 'Normal', textClass: 'text-emerald-700' };
  if (pm25 <= 150) return { band: 'Elevated', textClass: 'text-amber-700' };
  if (pm25 <= 250) return { band: 'High', textClass: 'text-orange-700' };
  return { band: 'Very High', textClass: 'text-rose-700' };
}

interface ScenarioConfig {
  basePsi: Record<SubRegionKey, number>;
  pm25Factor: number;
  windDir: string;
  windDeg: number;
  windBaseSpeed: number;
  diurnalAmp: number;
}

const SCENARIO_CONFIGS: Record<Exclude<ScenarioId, 'live'>, ScenarioConfig> = {
  moderate: {
    basePsi: { north: 54, south: 59, east: 49, west: 66, central: 57 },
    pm25Factor: 0.44,
    windDir: 'SSE',
    windDeg: 155,
    windBaseSpeed: 14,
    diurnalAmp: 8,
  },
  clear: {
    basePsi: { north: 34, south: 36, east: 31, west: 39, central: 35 },
    pm25Factor: 0.32,
    windDir: 'NNE',
    windDeg: 22,
    windBaseSpeed: 19,
    diurnalAmp: 5,
  },
  haze: {
    basePsi: { north: 118, south: 146, east: 108, west: 164, central: 138 },
    pm25Factor: 0.62,
    windDir: 'SW',
    windDeg: 225,
    windBaseSpeed: 16,
    diurnalAmp: 18,
  },
  severe: {
    basePsi: { north: 192, south: 234, east: 176, west: 258, central: 218 },
    pm25Factor: 0.72,
    windDir: 'SSW',
    windDeg: 205,
    windBaseSpeed: 11,
    diurnalAmp: 24,
  },
};

function buildRegionalReading(
  region: SubRegionKey,
  psi: number,
  cfg: ScenarioConfig,
  hourOffset: number,
  jitter: number
): RegionalReading {
  const clampedPsi = Math.max(12, Math.round(psi));
  const pm25_24h = Math.max(4, Math.round(clampedPsi * cfg.pm25Factor + jitter * 1.2));
  const pm25_1h = Math.max(
    4,
    Math.round(pm25_24h * (1 + 0.14 * Math.sin((hourOffset / 24) * Math.PI * 2)) + jitter * 2)
  );
  const pm10_24h = Math.max(10, Math.round(pm25_24h * 1.48 + 8));
  const so2_24h = Math.max(2, Math.round(6 + clampedPsi * 0.08 + (region === 'west' ? 5 : 0)));
  const co_8h = Number((0.35 + clampedPsi * 0.0045).toFixed(2));
  const o3_8h = Math.max(
    12,
    Math.round(28 + clampedPsi * 0.22 + 12 * Math.sin(((hourOffset - 8) / 24) * Math.PI * 2))
  );
  const no2_1h = Math.max(8, Math.round(18 + clampedPsi * 0.16 + (region === 'central' ? 6 : 0)));

  return {
    region,
    label: REGION_LABELS[region],
    psi24h: clampedPsi,
    pm25_1h,
    pm25_24h,
    pm10_24h,
    so2_24h,
    co_8h,
    o3_8h,
    no2_1h,
    windSpeedKmh: Math.max(4, Math.round(cfg.windBaseSpeed + (hourOffset % 5) - 2)),
    windDir: cfg.windDir,
    windDeg: cfg.windDeg,
    towns: REGION_TOWNS[region],
  };
}

function buildNationalReading(
  subList: RegionalReading[],
  windDir: string,
  windDeg: number
): RegionalReading {
  const avg = (fn: (r: RegionalReading) => number) =>
    Math.round(subList.reduce((acc, item) => acc + fn(item), 0) / subList.length);

  return {
    region: 'national',
    label: 'National',
    psi24h: Math.max(...subList.map((r) => r.psi24h)),
    pm25_1h: avg((r) => r.pm25_1h),
    pm25_24h: avg((r) => r.pm25_24h),
    pm10_24h: avg((r) => r.pm10_24h),
    so2_24h: avg((r) => r.so2_24h),
    co_8h: Number(
      (subList.reduce((acc, item) => acc + item.co_8h, 0) / subList.length).toFixed(2)
    ),
    o3_8h: avg((r) => r.o3_8h),
    no2_1h: avg((r) => r.no2_1h),
    windSpeedKmh: avg((r) => r.windSpeedKmh),
    windDir,
    windDeg,
    towns: ['Islandwide Average / Peak'],
  };
}

export function getScenarioSnapshots(
  scenario: Exclude<ScenarioId, 'live'>,
  referenceDate: Date = new Date(),
  refreshSeed: number = 0
): HourlySnapshot[] {
  const cfg = SCENARIO_CONFIGS[scenario];
  const snapshots: HourlySnapshot[] = [];

  for (let i = 0; i < 24; i++) {
    const hoursAgo = 23 - i;
    const slotTime = new Date(referenceDate.getTime() - hoursAgo * 3600 * 1000);
    const sgtParts = formatSgtTimestamp(slotTime);

    const diurnalWave = Math.sin(((i - 6) / 24) * Math.PI * 2) * cfg.diurnalAmp;
    const regionMap = {} as Record<RegionKey, RegionalReading>;

    SUB_REGIONS.forEach((region, idx) => {
      const microDrift =
        Math.cos((i + idx * 2 + refreshSeed) * 0.65) * Math.max(2, cfg.diurnalAmp * 0.25);
      const val = cfg.basePsi[region] + diurnalWave + microDrift;
      regionMap[region] = buildRegionalReading(region, val, cfg, i, Math.sin(i + idx + refreshSeed));
    });

    regionMap.national = buildNationalReading(
      SUB_REGIONS.map((r) => regionMap[r]),
      cfg.windDir,
      cfg.windDeg
    );

    snapshots.push({
      hourIndex: i,
      timestampLabel: sgtParts.timestampLabel,
      shortHour: sgtParts.shortHour,
      isoTime: slotTime.toISOString(),
      readings: regionMap,
    });
  }

  return snapshots;
}

function formatSgtTimestamp(date: Date): { timestampLabel: string; shortHour: string } {
  const shortHour = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Singapore',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  const datePart = new Intl.DateTimeFormat('en-SG', {
    timeZone: 'Asia/Singapore',
    day: '2-digit',
    month: 'short',
  }).format(date);

  return {
    shortHour,
    timestampLabel: `${datePart}, ${shortHour} SGT`,
  };
}

interface ApiPsiResponse {
  ok: boolean;
  source?: string;
  endpoint?: string;
  fetchedAt?: string;
  error?: string;
  items?: Array<{
    timestamp: string;
    updatedTimestamp: string;
    readings: {
      psi_twenty_four_hourly: Record<SubRegionKey, number>;
      pm25_twenty_four_hourly: Record<SubRegionKey, number>;
      pm10_twenty_four_hourly: Record<SubRegionKey, number>;
      so2_twenty_four_hourly: Record<SubRegionKey, number>;
      co_eight_hour_max: Record<SubRegionKey, number>;
      o3_eight_hour_max: Record<SubRegionKey, number>;
      no2_one_hour_max: Record<SubRegionKey, number>;
    };
  }>;
}

function mapApiItemsToSnapshots(items: NonNullable<ApiPsiResponse['items']>): HourlySnapshot[] {
  return items.map((item, idx) => {
    const slotDate = new Date(item.timestamp);
    const { timestampLabel, shortHour } = formatSgtTimestamp(slotDate);
    const r = item.readings;
    const regionMap = {} as Record<RegionKey, RegionalReading>;

    for (const region of SUB_REGIONS) {
      const pm25_24h = r.pm25_twenty_four_hourly?.[region] ?? 0;
      regionMap[region] = {
        region,
        label: REGION_LABELS[region],
        psi24h: r.psi_twenty_four_hourly?.[region] ?? 0,
        pm25_1h: pm25_24h,
        pm25_24h,
        pm10_24h: r.pm10_twenty_four_hourly?.[region] ?? 0,
        so2_24h: r.so2_twenty_four_hourly?.[region] ?? 0,
        co_8h: Number((r.co_eight_hour_max?.[region] ?? 0).toFixed(2)),
        o3_8h: r.o3_eight_hour_max?.[region] ?? 0,
        no2_1h: r.no2_one_hour_max?.[region] ?? 0,
        windSpeedKmh: 15,
        windDir: 'NNE',
        windDeg: 25,
        towns: REGION_TOWNS[region],
      };
    }

    regionMap.national = buildNationalReading(
      SUB_REGIONS.map((reg) => regionMap[reg]),
      'NNE',
      25
    );

    return {
      hourIndex: idx,
      timestampLabel,
      shortHour,
      isoTime: item.timestamp,
      readings: regionMap,
    };
  });
}

export interface PsiFetchResult {
  snapshots: HourlySnapshot[];
  isLive: boolean;
  error?: string;
}

export async function fetchLivePsiData(
  scenario: ScenarioId,
  refreshSeed: number
): Promise<PsiFetchResult> {
  if (scenario !== 'live') {
    await new Promise((resolve) => setTimeout(resolve, 120));
    return {
      snapshots: getScenarioSnapshots(scenario, new Date(), refreshSeed),
      isLive: false,
    };
  }

  const response = await fetch('/api/psi', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const payload = (await response.json()) as ApiPsiResponse;
  if (!response.ok || !payload.ok || !payload.items?.length) {
    throw new Error(payload.error || 'Unable to load live PSI data from /api/psi');
  }

  return {
    snapshots: mapApiItemsToSnapshots(payload.items),
    isLive: true,
  };
}
