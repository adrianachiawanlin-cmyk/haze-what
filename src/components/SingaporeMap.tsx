import { useState } from 'react';
import { Clock, Navigation, Play, Pause } from 'lucide-react';
import {
  HourlySnapshot,
  RegionKey,
  RegionalReading,
  SubRegionKey,
} from '../types/psi';
import { getPsiBandMeta, SUB_REGIONS } from '../services/psiDataService';

interface SingaporeMapProps {
  snapshots: HourlySnapshot[];
  activeHourIndex: number;
  onHourChange: (index: number) => void;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

interface RegionGeometry {
  key: SubRegionKey;
  polygonPoints: string;
  anchorX: number;
  anchorY: number;
  landmarkLabel: string;
  landmarkX: number;
  landmarkY: number;
}

const REGION_GEOMETRIES: RegionGeometry[] = [
  {
    key: 'west',
    polygonPoints: '0,0 265,0 265,245 290,340 245,480 0,480',
    anchorX: 162,
    anchorY: 245,
    landmarkLabel: 'Jurong',
    landmarkX: 192,
    landmarkY: 298,
  },
  {
    key: 'north',
    polygonPoints: '265,0 495,0 475,188 335,195 265,215',
    anchorX: 356,
    anchorY: 132,
    landmarkLabel: 'Woodlands',
    landmarkX: 290,
    landmarkY: 118,
  },
  {
    key: 'central',
    polygonPoints: '265,215 335,195 475,188 495,282 325,288 265,245',
    anchorX: 382,
    anchorY: 238,
    landmarkLabel: 'Bishan',
    landmarkX: 392,
    landmarkY: 205,
  },
  {
    key: 'east',
    polygonPoints: '495,0 840,0 840,480 495,480 495,282 475,188',
    anchorX: 602,
    anchorY: 222,
    landmarkLabel: 'Changi',
    landmarkX: 682,
    landmarkY: 215,
  },
  {
    key: 'south',
    polygonPoints: '245,480 290,340 265,245 325,288 495,282 495,480',
    anchorX: 388,
    anchorY: 342,
    landmarkLabel: 'Marina Bay',
    landmarkX: 432,
    landmarkY: 318,
  },
];

// Realistic simplified Singapore coastline paths inside 840x480 coordinate space
const MAINLAND_PATH =
  'M 64,294 L 82,256 L 106,208 L 138,162 L 188,144 L 240,126 L 278,104 L 312,102 L 352,118 L 398,136 L 444,142 L 492,162 L 538,166 L 592,182 L 656,184 L 708,196 L 716,222 L 686,252 L 636,266 L 568,282 L 502,298 L 456,318 L 424,336 L 372,344 L 326,336 L 274,316 L 218,314 L 164,310 L 110,322 L 72,318 Z';

const JURONG_ISLAND_PATH =
  'M 128,348 L 178,338 L 234,352 L 244,376 L 198,388 L 146,378 Z';

const SENTOSA_PATH = 'M 348,366 L 396,364 L 414,384 L 374,394 L 344,382 Z';

const PULAU_UBIN_PATH = 'M 552,136 L 598,126 L 638,138 L 624,158 L 570,158 Z';

const PULAU_TEKONG_PATH = 'M 664,124 L 718,112 L 748,144 L 726,182 L 672,174 L 660,148 Z';

export function SingaporeMap({
  snapshots,
  activeHourIndex,
  onHourChange,
  selectedRegion,
  onSelectRegion,
  isPlaying,
  onTogglePlay,
}: SingaporeMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<SubRegionKey | null>(null);

  const currentSnapshot = snapshots[activeHourIndex] ?? snapshots[snapshots.length - 1];
  const nationalReading = currentSnapshot.readings.national;

  const getRegionReading = (key: SubRegionKey): RegionalReading => currentSnapshot.readings[key];

  return (
    <section
      id="regional-map"
      aria-label="Singapore Regional PSI Map"
      className="h-full bg-white border border-slate-200 rounded-xl flex flex-col justify-between overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Singapore Regional Air Quality Map
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any NEA region zone to inspect pollutant sub-indices and health guidance
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Navigation
              className="w-3.5 h-3.5 text-slate-500"
              style={{ transform: `rotate(${nationalReading.windDeg}deg)` }}
              aria-hidden="true"
            />
            <span>
              Wind {nationalReading.windDir} {nationalReading.windSpeedKmh} km/h
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>1.3521° N, 103.8198° E</span>
        </div>
      </div>

      <div className="relative bg-slate-50/70 px-3 sm:px-5 pt-4 pb-3 flex-1 flex items-center justify-center">
        <svg
          viewBox="0 0 840 440"
          className="w-full h-auto max-h-[420px] select-none"
          role="img"
          aria-label="Interactive map of Singapore showing North, South, East, West, and Central PSI levels"
        >
          <defs>
            <clipPath id="sg-land-clip">
              <path d={MAINLAND_PATH} />
              <path d={JURONG_ISLAND_PATH} />
              <path d={SENTOSA_PATH} />
              <path d={PULAU_UBIN_PATH} />
              <path d={PULAU_TEKONG_PATH} />
            </clipPath>
            <pattern id="sg-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.6"
                strokeDasharray="2 3"
              />
            </pattern>
          </defs>

          {/* Subtle maritime coordinate grid */}
          <rect x="0" y="0" width="840" height="440" fill="url(#sg-grid)" />

          {/* Strait water labels */}
          <text
            x="405"
            y="78"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-mono tracking-[0.22em]"
          >
            STRAITS OF JOHOR
          </text>
          <text
            x="530"
            y="404"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-mono tracking-[0.22em]"
          >
            SINGAPORE STRAIT
          </text>

          {/* Subtle land drop outline */}
          <g fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2">
            <path d={MAINLAND_PATH} />
            <path d={JURONG_ISLAND_PATH} />
            <path d={SENTOSA_PATH} />
            <path d={PULAU_UBIN_PATH} />
            <path d={PULAU_TEKONG_PATH} />
          </g>

          {/* 5 Regional Zones clipped cleanly to Singapore island shapes */}
          <g clipPath="url(#sg-land-clip)">
            {REGION_GEOMETRIES.map((geom) => {
              const reading = getRegionReading(geom.key);
              const meta = getPsiBandMeta(reading.psi24h);
              const isSelected = selectedRegion === geom.key;
              const isHovered = hoveredRegion === geom.key;

              return (
                <polygon
                  key={geom.key}
                  points={geom.polygonPoints}
                  fill={meta.mapFillHex}
                  fillOpacity={isSelected || isHovered ? 0.95 : 0.72}
                  stroke={isSelected ? '#0F172A' : meta.mapStrokeHex}
                  strokeWidth={isSelected ? 2 : 1}
                  strokeDasharray={isSelected ? undefined : '4 3'}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => setHoveredRegion(geom.key)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => onSelectRegion(geom.key)}
                />
              );
            })}
          </g>

          {/* Crisp outer coastline stroke */}
          <g
            fill="none"
            stroke="#64748B"
            strokeWidth="1.3"
            strokeLinejoin="round"
            pointerEvents="none"
          >
            <path d={MAINLAND_PATH} />
            <path d={JURONG_ISLAND_PATH} />
            <path d={SENTOSA_PATH} />
            <path d={PULAU_UBIN_PATH} />
            <path d={PULAU_TEKONG_PATH} />
          </g>

          {/* Subtle wind direction vectors across Singapore Strait */}
          {[
            { x: 118, y: 392 },
            { x: 642, y: 342 },
            { x: 745, y: 274 },
          ].map((pt, idx) => (
            <g
              key={idx}
              transform={`translate(${pt.x}, ${pt.y}) rotate(${nationalReading.windDeg})`}
              opacity="0.45"
              pointerEvents="none"
            >
              <line x1="0" y1="12" x2="0" y2="-12" stroke="#475569" strokeWidth="1.4" />
              <polyline
                points="-4,-6 0,-12 4,-6"
                fill="none"
                stroke="#475569"
                strokeWidth="1.4"
              />
            </g>
          ))}

          {/* Planning area reference dots */}
          {REGION_GEOMETRIES.map((geom) => (
            <g key={`lm-${geom.key}`} pointerEvents="none">
              <circle cx={geom.landmarkX} cy={geom.landmarkY} r="2.2" fill="#475569" />
              <text
                x={geom.landmarkX + 6}
                y={geom.landmarkY + 3}
                className="fill-slate-600 text-[10px] font-medium"
              >
                {geom.landmarkLabel}
              </text>
            </g>
          ))}

          {/* Interactive Regional PSI Callout Nodes */}
          {REGION_GEOMETRIES.map((geom) => {
            const reading = getRegionReading(geom.key);
            const meta = getPsiBandMeta(reading.psi24h);
            const isSelected = selectedRegion === geom.key;
            const isHovered = hoveredRegion === geom.key;

            return (
              <g
                key={`node-${geom.key}`}
                transform={`translate(${geom.anchorX}, ${geom.anchorY})`}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${reading.label} region: PSI ${reading.psi24h}, ${meta.band}`}
                onMouseEnter={() => setHoveredRegion(geom.key)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => onSelectRegion(geom.key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(geom.key);
                  }
                }}
              >
                <rect
                  x="-54"
                  y="-25"
                  width="108"
                  height="50"
                  rx="8"
                  fill={isSelected ? '#0F172A' : '#FFFFFF'}
                  stroke={isSelected ? '#0F172A' : isHovered ? '#334155' : meta.accentHex}
                  strokeWidth={isSelected ? 2 : 1.4}
                />
                <text
                  x="-42"
                  y="-7"
                  className={`text-[10px] font-semibold uppercase tracking-wider ${
                    isSelected ? 'fill-slate-300' : 'fill-slate-500'
                  }`}
                >
                  {reading.label}
                </text>
                <text
                  x="-42"
                  y="14"
                  className={`text-[16px] font-mono font-bold tabular-nums ${
                    isSelected ? 'fill-white' : 'fill-slate-900'
                  }`}
                >
                  {reading.psi24h}
                </text>
                <text
                  x="43"
                  y="13"
                  textAnchor="end"
                  fill={isSelected ? '#E2E8F0' : meta.accentHex}
                  className="text-[10px] font-semibold"
                >
                  {meta.band === 'Very Unhealthy' ? 'V. Unhealthy' : meta.band}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom 24h Hourly Scrubber Bar & Legend */}
      <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause Replay</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay 24h</span>
                </>
              )}
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600">
              <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>{currentSnapshot.timestampLabel}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
              <span>0–50 Good</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-600" aria-hidden="true" />
              <span>51–100 Moderate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-600" aria-hidden="true" />
              <span>101–200 Unhealthy</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-600" aria-hidden="true" />
              <span>201–300 V. Unhealthy</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" aria-hidden="true" />
              <span>301+ Hazardous</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
            {snapshots[0]?.shortHour}
          </span>
          <input
            type="range"
            min={0}
            max={snapshots.length - 1}
            value={activeHourIndex}
            onChange={(e) => onHourChange(Number(e.target.value))}
            aria-label="Scrub 24-hour PSI timeline"
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
          />
          <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
            {snapshots[snapshots.length - 1]?.shortHour}
          </span>
        </div>

        {/* Mobile/keyboard accessible quick region bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <span className="text-[11px] text-slate-500 mr-1">Inspect region:</span>
          <button
            type="button"
            onClick={() => onSelectRegion('national')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedRegion === 'national'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            National
          </button>
          {SUB_REGIONS.map((reg) => {
            const r = getRegionReading(reg);
            return (
              <button
                key={reg}
                type="button"
                onClick={() => onSelectRegion(reg)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 font-mono tabular-nums ${
                  selectedRegion === reg
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {r.label} ({r.psi24h})
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
