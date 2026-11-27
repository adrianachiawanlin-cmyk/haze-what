import type { ApiRequest, ApiResponse } from './health.ts';

const NEA_PSI_ENDPOINT = 'https://api-open.data.gov.sg/v2/real-time/api/psi';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface NeaRegionReadings {
  north: number;
  south: number;
  east: number;
  west: number;
  central: number;
}

export interface NeaPsiItem {
  date?: string;
  updatedTimestamp: string;
  timestamp: string;
  readings: {
    psi_twenty_four_hourly: NeaRegionReadings;
    pm25_twenty_four_hourly: NeaRegionReadings;
    pm10_twenty_four_hourly: NeaRegionReadings;
    so2_twenty_four_hourly: NeaRegionReadings;
    co_eight_hour_max: NeaRegionReadings;
    o3_eight_hour_max: NeaRegionReadings;
    no2_one_hour_max: NeaRegionReadings;
    pm25_sub_index?: NeaRegionReadings;
    pm10_sub_index?: NeaRegionReadings;
    so2_sub_index?: NeaRegionReadings;
    co_sub_index?: NeaRegionReadings;
    o3_sub_index?: NeaRegionReadings;
  };
}

interface DataGovSgPsiResponse {
  code: number;
  data?: {
    regionMetadata?: Array<{
      name: string;
      labelLocation: { latitude: number; longitude: number };
    }>;
    items?: NeaPsiItem[];
  };
  errorMsg?: string;
}

function getSingaporeDateString(offsetDays = 0): string {
  const sgtNow = new Date(Date.now() + 8 * 60 * 60 * 1000 + offsetDays * 86400 * 1000);
  const year = sgtNow.getUTCFullYear();
  const month = String(sgtNow.getUTCMonth() + 1).padStart(2, '0');
  const day = String(sgtNow.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_PATTERN.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(dateStr);
}

async function fetchUpstreamPsi(dateParam?: string): Promise<DataGovSgPsiResponse> {
  const url = new URL(NEA_PSI_ENDPOINT);
  if (dateParam) {
    url.searchParams.set('date', dateParam);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const optionalApiKey = process.env.DATA_GOV_SG_API_KEY?.trim();
  if (optionalApiKey) {
    headers['x-api-key'] = optionalApiKey;
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Upstream data.gov.sg responded with status ${response.status}`);
  }

  const payload = (await response.json()) as DataGovSgPsiResponse;
  if (payload.code !== 0 || !payload.data) {
    throw new Error(payload.errorMsg || 'Unexpected payload from data.gov.sg PSI endpoint');
  }

  return payload;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const rawDate = Array.isArray(req.query?.date) ? req.query?.date[0] : req.query?.date;
  if (rawDate !== undefined) {
    if (typeof rawDate !== 'string' || !isValidCalendarDate(rawDate)) {
      return res.status(400).json({
        ok: false,
        error: 'Invalid date parameter. Expected YYYY-MM-DD format.',
      });
    }
  }

  try {
    if (rawDate) {
      const payload = await fetchUpstreamPsi(rawDate);
      const sortedItems = [...(payload.data?.items ?? [])].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60');
      return res.status(200).json({
        ok: true,
        source: 'data.gov.sg',
        endpoint: NEA_PSI_ENDPOINT,
        fetchedAt: new Date().toISOString(),
        regionMetadata: payload.data?.regionMetadata ?? [],
        items: sortedItems,
      });
    }

    const todaySgt = getSingaporeDateString(0);
    const yesterdaySgt = getSingaporeDateString(-1);

    const [latestRes, todayRes, yesterdayRes] = await Promise.allSettled([
      fetchUpstreamPsi(),
      fetchUpstreamPsi(todaySgt),
      fetchUpstreamPsi(yesterdaySgt),
    ]);

    const mergedMap = new Map<string, NeaPsiItem>();
    let regionMetadata: Array<{
      name: string;
      labelLocation: { latitude: number; longitude: number };
    }> = [];

    for (const result of [yesterdayRes, todayRes, latestRes]) {
      if (result.status === 'fulfilled' && result.value.data) {
        if (result.value.data.regionMetadata?.length) {
          regionMetadata = result.value.data.regionMetadata;
        }
        for (const item of result.value.data.items ?? []) {
          mergedMap.set(item.timestamp, item);
        }
      }
    }

    if (mergedMap.size === 0) {
      return res.status(502).json({
        ok: false,
        error: 'Unable to retrieve PSI readings from data.gov.sg right now.',
      });
    }

    const items = Array.from(mergedMap.values())
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-24);

    res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=60');
    return res.status(200).json({
      ok: true,
      source: 'data.gov.sg',
      endpoint: NEA_PSI_ENDPOINT,
      fetchedAt: new Date().toISOString(),
      regionMetadata,
      items,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to connect to data.gov.sg PSI API';
    return res.status(502).json({
      ok: false,
      error: message,
    });
  }
}
