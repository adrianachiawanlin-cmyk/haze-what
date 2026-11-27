import { useMemo, useState } from 'react';
import { ArrowUpDown, Search, X } from 'lucide-react';
import { HourlySnapshot, RegionKey, SubRegionKey } from '../types/psi';
import {
  getPm25Band,
  getPsiBandMeta,
  PSI_BAND_GUIDE,
  SUB_REGIONS,
} from '../services/psiDataService';

interface RegionalTableAndAdvisoryProps {
  snapshot: HourlySnapshot;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
}

type SortKey = 'label' | 'psi24h' | 'pm25_24h' | 'pm10_24h';

export function RegionalTableAndAdvisory({
  snapshot,
  selectedRegion,
  onSelectRegion,
}: RegionalTableAndAdvisoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('psi24h');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'label');
    }
  };

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = SUB_REGIONS.map((key) => snapshot.readings[key]).filter((item) => {
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.towns.some((t) => t.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === 'label') {
        return a.label.localeCompare(b.label) * dir;
      }
      return (a[sortKey] - b[sortKey]) * dir;
    });

    return list;
  }, [snapshot, searchQuery, sortKey, sortAsc]);

  const activeReading = snapshot.readings[selectedRegion];
  const activeBandMeta = getPsiBandMeta(activeReading.psi24h);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Cols: Sortable Regional & Town Comparison Table */}
      <section
        aria-label="Regional PSI comparison table"
        className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Regional Station Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search a Singapore planning area (e.g. Tampines, Woodlands, Jurong) to locate its region
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter town or region..."
              aria-label="Filter Singapore town or region"
              className="w-full pl-8 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort('label')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Region & Towns</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('psi24h')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>24h PSI</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-3">Band</th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('pm25_24h')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>24h PM2.5</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('pm10_24h')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>24h PM10</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-5 text-right">Wind</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-5 text-center text-slate-500">
                    <p>No Singapore region or planning area matches &ldquo;{searchQuery}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const meta = getPsiBandMeta(row.psi24h);
                  const pm25Meta = getPm25Band(row.pm25_24h);
                  const isSelected = selectedRegion === (row.region as SubRegionKey);

                  return (
                    <tr
                      key={row.region}
                      onClick={() => onSelectRegion(row.region)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-slate-100/90'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-900">
                          {row.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[240px]">
                          {row.towns.slice(0, 4).join(', ')}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-sm text-slate-900">
                        {row.psi24h}
                      </td>
                      <td className={`py-3 px-3 font-semibold whitespace-nowrap ${meta.textClass}`}>
                        {meta.band}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        <span>{row.pm25_24h}</span>{' '}
                        <span className="text-[11px] text-slate-400">µg/m³</span>
                        <div className={`text-[10px] font-sans font-medium ${pm25Meta.textClass}`}>
                          {pm25Meta.band}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {row.pm10_24h}{' '}
                        <span className="text-[11px] text-slate-400">µg/m³</span>
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {row.windDir} {row.windSpeedKmh} km/h
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Right 5 Cols: Official NEA Health Advisory Matrix */}
      <section
        id="advisory"
        aria-label="NEA Health Advisory Guide"
        className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            NEA Health Advisory Matrix
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active band for {activeReading.label}:{' '}
            <span className={`font-semibold ${activeBandMeta.textClass}`}>
              {activeBandMeta.band} ({activeReading.psi24h} PSI)
            </span>
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {PSI_BAND_GUIDE.map((item) => {
            const isActive = item.band === activeBandMeta.band;
            return (
              <div
                key={item.band}
                className={`px-5 py-3.5 transition-colors ${
                  isActive ? `${item.bgClass}` : 'bg-white'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-xs font-bold ${item.textClass}`}>
                      {item.band}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      PSI {item.rangeLabel}
                    </span>
                  </div>
                  {isActive && (
                    <span className="text-[11px] font-semibold text-slate-900">
                      Current Band
                    </span>
                  )}
                </div>

                <div className="mt-1.5 space-y-1 text-xs text-slate-600 leading-relaxed">
                  <p>
                    <span className="font-medium text-slate-800">General public: </span>
                    {item.generalAdvice}
                  </p>
                  <p>
                    <span className="font-medium text-slate-800">At-risk groups: </span>
                    {item.vulnerableAdvice}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
