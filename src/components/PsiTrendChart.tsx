import { useState } from 'react';
import { HourlySnapshot, RegionKey } from '../types/psi';
import {
  ALL_REGIONS,
  REGION_COLORS,
  REGION_LABELS,
} from '../services/psiDataService';

interface PsiTrendChartProps {
  snapshots: HourlySnapshot[];
  activeHourIndex: number;
  onSelectHour: (index: number) => void;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
}

type ChartMetric = 'psi24h' | 'pm25_24h';

export function PsiTrendChart({
  snapshots,
  activeHourIndex,
  onSelectHour,
  selectedRegion,
  onSelectRegion,
}: PsiTrendChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('psi24h');
  const [visibleRegions, setVisibleRegions] = useState<Record<RegionKey, boolean>>({
    national: true,
    north: true,
    south: true,
    east: true,
    west: true,
    central: true,
  });
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const toggleRegionLine = (region: RegionKey) => {
    setVisibleRegions((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (prev[region] && activeCount === 1) return prev;
      return { ...prev, [region]: !prev[region] };
    });
  };

  const width = 920;
  const height = 280;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = snapshots.flatMap((snap) =>
    ALL_REGIONS.filter((r) => visibleRegions[r]).map((r) => snap.readings[r][metric])
  );
  const rawMax = Math.max(...allValues, metric === 'psi24h' ? 110 : 65);
  const yMax = Math.ceil(rawMax / 50) * 50;

  const xFor = (idx: number) =>
    padLeft + (idx / Math.max(1, snapshots.length - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - (val / yMax) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t));

  const thresholds =
    metric === 'psi24h'
      ? [
          { value: 50, label: '50 Good', color: '#059669' },
          { value: 100, label: '100 Moderate', color: '#0284C7' },
          { value: 200, label: '200 Unhealthy', color: '#D97706' },
        ].filter((t) => t.value <= yMax)
      : [
          { value: 55, label: '55 Normal', color: '#059669' },
          { value: 150, label: '150 High', color: '#D97706' },
        ].filter((t) => t.value <= yMax);

  const inspectIdx = hoveredIndex ?? activeHourIndex;
  const inspectSnap = snapshots[inspectIdx] ?? snapshots[snapshots.length - 1];

  return (
    <section
      id="trend"
      aria-label="24-Hour Air Quality Trend"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            24-Hour Regional Trajectory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any timestamp on the chart to scrub the Singapore map and regional telemetry
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMetric('psi24h')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                metric === 'psi24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24-hr PSI
            </button>
            <button
              type="button"
              onClick={() => setMetric('pm25_24h')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                metric === 'pm25_24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24-hr PM2.5 (µg/m³)
            </button>
          </div>
        </div>
      </div>

      {/* Series Filter Strip + Live Crosshair Readout */}
      <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ALL_REGIONS.map((region) => {
            const visible = visibleRegions[region];
            const isSelected = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => {
                  toggleRegionLine(region);
                  onSelectRegion(region);
                }}
                aria-pressed={visible}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  visible
                    ? isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-600'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: visible ? REGION_COLORS[region] : '#CBD5E1',
                  }}
                  aria-hidden="true"
                />
                <span>{REGION_LABELS[region]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600">
          <span className="font-semibold text-slate-900">{inspectSnap.timestampLabel}</span>
          {ALL_REGIONS.filter((r) => visibleRegions[r]).map((r) => (
            <span key={r} className="inline-flex items-center gap-1">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: REGION_COLORS[r] }}
                aria-hidden="true"
              />
              <span className="text-slate-500">{REGION_LABELS[r]}:</span>
              <span className="font-semibold text-slate-900">
                {inspectSnap.readings[r][metric]}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* SVG Time-Series Chart */}
      <div className="px-4 py-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[640px] h-auto select-none cursor-crosshair"
          role="img"
          aria-label="24-hour PSI and PM2.5 chart across Singapore regions"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Horizontal grid ticks */}
          {yTicks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* NEA Band Threshold Lines */}
          {thresholds.map((t) => {
            const y = yFor(t.value);
            return (
              <g key={t.label}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={t.color}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
                <text
                  x={width - padRight - 4}
                  y={y - 4}
                  textAnchor="end"
                  fill={t.color}
                  className="text-[10px] font-medium"
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* X-axis hour labels (every 3 hours) */}
          {snapshots.map((snap, idx) => {
            if (idx % 3 !== 0 && idx !== snapshots.length - 1) return null;
            const x = xFor(idx);
            return (
              <text
                key={snap.hourIndex}
                x={x}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {snap.shortHour}
              </text>
            );
          })}

          {/* Selected / Active Scrub Line */}
          <line
            x1={xFor(activeHourIndex)}
            y1={padTop}
            x2={xFor(activeHourIndex)}
            y2={padTop + plotH}
            stroke="#0F172A"
            strokeWidth="1.2"
            opacity="0.35"
          />

          {/* Hover Crosshair Line */}
          {hoveredIndex !== null && (
            <line
              x1={xFor(hoveredIndex)}
              y1={padTop}
              x2={xFor(hoveredIndex)}
              y2={padTop + plotH}
              stroke="#64748B"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Region Polylines */}
          {ALL_REGIONS.map((region) => {
            if (!visibleRegions[region]) return null;
            const points = snapshots
              .map((snap, idx) => `${xFor(idx)},${yFor(snap.readings[region][metric])}`)
              .join(' ');
            const isSelected = selectedRegion === region;
            const activePtVal = inspectSnap.readings[region][metric];

            return (
              <g key={region}>
                <polyline
                  fill="none"
                  stroke={REGION_COLORS[region]}
                  strokeWidth={isSelected ? 2.6 : region === 'national' ? 2.1 : 1.5}
                  strokeDasharray={region === 'national' ? '5 3' : undefined}
                  strokeOpacity={isSelected ? 1 : 0.78}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={points}
                />
                <circle
                  cx={xFor(inspectIdx)}
                  cy={yFor(activePtVal)}
                  r={isSelected ? 4.5 : 3.2}
                  fill="#FFFFFF"
                  stroke={REGION_COLORS[region]}
                  strokeWidth="2"
                />
              </g>
            );
          })}

          {/* Interactive Hit Columns per Hour */}
          {snapshots.map((snap, idx) => {
            const colWidth = plotW / snapshots.length;
            const x = xFor(idx) - colWidth / 2;
            return (
              <rect
                key={`hit-${snap.hourIndex}`}
                x={Math.max(padLeft, x)}
                y={padTop}
                width={colWidth}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => onSelectHour(idx)}
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
}
