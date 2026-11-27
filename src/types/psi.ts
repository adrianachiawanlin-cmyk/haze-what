export type SubRegionKey = 'north' | 'south' | 'east' | 'west' | 'central';
export type RegionKey = 'national' | SubRegionKey;

export type PsiBand =
  | 'Good'
  | 'Moderate'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

export type Pm25Band = 'Normal' | 'Elevated' | 'High' | 'Very High';

export type ScenarioId = 'live' | 'moderate' | 'clear' | 'haze' | 'severe';

export interface RegionalReading {
  region: RegionKey;
  label: string;
  psi24h: number;
  pm25_1h: number;
  pm25_24h: number;
  pm10_24h: number;
  so2_24h: number;
  co_8h: number;
  o3_8h: number;
  no2_1h: number;
  windSpeedKmh: number;
  windDir: string;
  windDeg: number;
  towns: string[];
}

export interface HourlySnapshot {
  hourIndex: number;
  timestampLabel: string;
  shortHour: string;
  isoTime: string;
  readings: Record<RegionKey, RegionalReading>;
}

export interface PsiBandMeta {
  band: PsiBand;
  rangeLabel: string;
  min: number;
  max: number;
  textClass: string;
  bgClass: string;
  borderClass: string;
  accentHex: string;
  mapFillHex: string;
  mapStrokeHex: string;
  generalAdvice: string;
  vulnerableAdvice: string;
  outdoorActivity: string;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  summary: string;
  windPattern: string;
}
