export interface ApiRequest {
  method?: string;
  query?: Record<string, unknown>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    status: 'healthy',
    service: 'sg-hazewatch-api',
    upstream: 'https://api-open.data.gov.sg/v2/real-time/api/psi',
    timestamp: new Date().toISOString(),
  });
}
