import { HourlySnapshot, RegionKey } from '../types/psi';
import {
  ALL_REGIONS,
  getPm25Band,
  getPsiBandMeta,
  REGION_LABELS,
} from '../services/psiDataService';

interface RegionInspectorProps {
  snapshot: HourlySnapshot;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
}

interface SubPollutantRow {
  name: string;
  windowLabel: string;
  value: number | string;
  unit: string;
  maxReference: number;
  numericValue: number;
}

export function RegionInspector({
  snapshot,
  selectedRegion,
  onSelectRegion,
}: RegionInspectorProps) {
  const reading = snapshot.readings[selectedRegion];
  const psiMeta = getPsiBandMeta(reading.psi24h);
  const pm25Meta = getPm25Band(reading.pm25_24h);

  const subIndices: SubPollutantRow[] = [
    {
      name: 'PM2.5',
      windowLabel: '24-hr avg',
      value: reading.pm25_24h,
      unit: 'µg/m³',
      maxReference: 250,
      numericValue: reading.pm25_24h,
    },
    {
      name: 'PM10',
      windowLabel: '24-hr avg',
      value: reading.pm10_24h,
      unit: 'µg/m³',
      maxReference: 350,
      numericValue: reading.pm10_24h,
    },
    {
      name: 'Ozone (O₃)',
      windowLabel: '8-hr max',
      value: reading.o3_8h,
      unit: 'µg/m³',
      maxReference: 240,
      numericValue: reading.o3_8h,
    },
    {
      name: 'Sulfur Dioxide (SO₂)',
      windowLabel: '24-hr avg',
      value: reading.so2_24h,
      unit: 'µg/m³',
      maxReference: 150,
      numericValue: reading.so2_24h,
    },
    {
      name: 'Nitrogen Dioxide (NO₂)',
      windowLabel: '1-hr max',
      value: reading.no2_1h,
      unit: 'µg/m³',
      maxReference: 200,
      numericValue: reading.no2_1h,
    },
    {
      name: 'Carbon Monoxide (CO)',
      windowLabel: '8-hr max',
      value: reading.co_8h.toFixed(2),
      unit: 'mg/m³',
      maxReference: 10,
      numericValue: reading.co_8h,
    },
  ];

  return (
    <aside
      aria-label="Selected region pollutant breakdown"
      className="h-full bg-white border border-slate-200 rounded-xl flex flex-col justify-between"
    >
      <div className="p-5 border-b border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold text-slate-900">
            {reading.label} Telemetry
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {snapshot.shortHour} SGT
          </span>
        </div>

        {/* Region Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Select Singapore region"
          className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {ALL_REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectRegion(region)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {REGION_LABELS[region]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary PSI & PM2.5 Readout */}
      <div className="p-5 border-b border-slate-200">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              24-Hour PSI Reading
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-4xl font-mono font-bold tabular-nums tracking-tight text-slate-900">
                {reading.psi24h}
              </span>
              <span className={`text-sm font-semibold ${psiMeta.textClass}`}>
                {psiMeta.band}
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-medium text-slate-500">
              24-Hour PM2.5
            </div>
            <div className="mt-1 flex items-baseline justify-end gap-1.5">
              <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900">
                {reading.pm25_24h}
              </span>
              <span className="text-xs font-mono text-slate-400">µg/m³</span>
            </div>
            <div className={`text-xs font-medium ${pm25Meta.textClass}`}>
              {pm25Meta.band}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500 leading-relaxed">
          Covering: {reading.towns.join(' · ')}
        </p>
      </div>

      {/* 6 NEA Pollutant Sub-Indices */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pollutant Sub-Indices
            </h3>
            <span className="text-[11px] text-slate-400">NEA Standard</span>
          </div>

          <div className="divide-y divide-slate-100">
            {subIndices.map((item) => {
              const pct = Math.min(
                100,
                Math.max(4, Math.round((item.numericValue / item.maxReference) * 100))
              );
              return (
                <div key={item.name} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="font-medium text-slate-800 truncate">
                        {item.name}
                      </span>
                      <span className="text-slate-400 shrink-0">
                        {item.windowLabel}
                      </span>
                    </div>
                    <div className="font-mono tabular-nums text-slate-900 font-semibold shrink-0">
                      {item.value}{' '}
                      <span className="text-[11px] font-normal text-slate-400">
                        {item.unit}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: psiMeta.accentHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800">Guidance: </span>
          {psiMeta.outdoorActivity}
        </div>
      </div>
    </aside>
  );
}
