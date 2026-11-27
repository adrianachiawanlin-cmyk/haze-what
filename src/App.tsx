import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar } from './components/TopBar';
import { SingaporeMap } from './components/SingaporeMap';
import { RegionInspector } from './components/RegionInspector';
import { PsiTrendChart } from './components/PsiTrendChart';
import { RegionalTableAndAdvisory } from './components/RegionalTableAndAdvisory';
import { HourlySnapshot, RegionKey, ScenarioId } from './types/psi';
import {
  fetchLivePsiData,
  getPm25Band,
  getPsiBandMeta,
  getScenarioSnapshots,
  SCENARIOS,
  SUB_REGIONS,
} from './services/psiDataService';

export default function App() {
  const [scenario, setScenario] = useState<ScenarioId>('live');
  const [refreshSeed, setRefreshSeed] = useState<number>(0);
  const [snapshots, setSnapshots] = useState<HourlySnapshot[]>(() =>
    getScenarioSnapshots('clear', new Date(), 0)
  );
  const [activeHourIndex, setActiveHourIndex] = useState<number>(23);
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>('central');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [isLiveSource, setIsLiveSource] = useState<boolean>(false);

  const loadData = useCallback(async (targetScenario: ScenarioId, seed: number) => {
    setIsRefreshing(true);
    setFeedError(null);
    try {
      const result = await fetchLivePsiData(targetScenario, seed);
      setSnapshots(result.snapshots);
      setIsLiveSource(result.isLive);
      setActiveHourIndex(Math.max(0, result.snapshots.length - 1));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach /api/psi endpoint';
      setFeedError(message);
      setIsLiveSource(false);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData('live', 0);
  }, [loadData]);

  const handleScenarioChange = async (nextScenario: ScenarioId) => {
    setScenario(nextScenario);
    setIsPlaying(false);
    await loadData(nextScenario, refreshSeed);
  };

  const handleRefresh = async () => {
    const nextSeed = refreshSeed + 1;
    setRefreshSeed(nextSeed);
    await loadData(scenario, nextSeed);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveHourIndex((prev) => (prev >= snapshots.length - 1 ? 0 : prev + 1));
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlaying, snapshots.length]);

  const activeSnapshot = snapshots[activeHourIndex] ?? snapshots[snapshots.length - 1];

  const nationalSummary = useMemo(() => {
    const subReadings = SUB_REGIONS.map((key) => activeSnapshot.readings[key]);
    const psiValues = subReadings.map((r) => r.psi24h);
    const pm25Values = subReadings.map((r) => r.pm25_24h);

    const minPsi = Math.min(...psiValues);
    const maxPsi = Math.max(...psiValues);
    const minPm25 = Math.min(...pm25Values);
    const maxPm25 = Math.max(...pm25Values);

    const peakRegion = subReadings.reduce((highest, curr) =>
      curr.psi24h > highest.psi24h ? curr : highest
    );

    const dominantBand = getPsiBandMeta(maxPsi);
    const pm25Band = getPm25Band(maxPm25);
    const national = activeSnapshot.readings.national;

    return {
      minPsi,
      maxPsi,
      minPm25,
      maxPm25,
      peakRegion,
      dominantBand,
      pm25Band,
      national,
    };
  }, [activeSnapshot]);

  const activeScenarioDef = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar onRefresh={handleRefresh} isRefreshing={isRefreshing} />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Overview Header & Data Source / Condition Switcher */}
        <section id="overview" aria-label="Singapore National Overview" className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                <span>Singapore Islandwide Air Quality</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {activeSnapshot.timestampLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isLiveSource ? 'data.gov.sg Live PSI' : 'Simulation Preview'}</span>
              </div>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Singapore PSI &amp; Regional Haze Monitor
              </h1>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                {activeScenarioDef.summary}
              </p>
            </div>

            {/* Interactive Source / Condition Switcher */}
            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <span className="text-[11px] font-medium text-slate-500">
                Data Source &amp; Condition Preview
              </span>
              <div
                role="group"
                aria-label="Data source and condition preview"
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
              >
                {SCENARIOS.map((item) => {
                  const active = scenario === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleScenarioChange(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {feedError && (
            <div
              role="alert"
              className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900"
            >
              <span>
                Live feed connection notice: {feedError}. Showing fallback snapshot until connection recovers.
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                className="px-3 py-1.5 font-medium bg-white border border-amber-300 rounded-md hover:bg-amber-100 transition-colors cursor-pointer"
              >
                Retry Live Feed
              </button>
            </div>
          )}

          {/* 4-Column National Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">
                Islandwide 24-hr PSI
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="text-2xl font-mono font-bold tabular-nums text-slate-900">
                  {nationalSummary.minPsi} – {nationalSummary.maxPsi}
                </span>
                <span
                  className={`text-xs font-semibold ${nationalSummary.dominantBand.textClass}`}
                >
                  {nationalSummary.dominantBand.band}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Range across 5 NEA regions
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">
                24-hr PM2.5 Concentration
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold tabular-nums text-slate-900">
                  {nationalSummary.minPm25} – {nationalSummary.maxPm25}
                </span>
                <span className="text-xs font-mono text-slate-400">µg/m³</span>
              </div>
              <div className={`mt-1 text-xs font-medium ${nationalSummary.pm25Band.textClass}`}>
                {nationalSummary.pm25Band.band} particulate band
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">
                Highest Regional Reading
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="text-2xl font-mono font-bold tabular-nums text-slate-900">
                  {nationalSummary.peakRegion.psi24h}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRegion(nationalSummary.peakRegion.region)}
                  className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  {nationalSummary.peakRegion.label} Region
                </button>
              </div>
              <div className="mt-1 text-xs text-slate-500 truncate">
                {nationalSummary.peakRegion.towns.slice(0, 3).join(', ')}
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">
                Prevailing Surface Wind
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold tabular-nums text-slate-900">
                  {nationalSummary.national.windDir}{' '}
                  {nationalSummary.national.windSpeedKmh}
                </span>
                <span className="text-xs font-mono text-slate-400">km/h</span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Bearing {nationalSummary.national.windDeg}° · Singapore Strait
              </div>
            </div>
          </div>
        </section>

        {/* Primary Focal Anchor: Interactive Singapore Map + Selected Region Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <SingaporeMap
              snapshots={snapshots}
              activeHourIndex={activeHourIndex}
              onHourChange={(idx) => {
                setIsPlaying(false);
                setActiveHourIndex(idx);
              }}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <RegionInspector
              snapshot={activeSnapshot}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
            />
          </div>
        </div>

        {/* 24-Hour Trajectory Chart */}
        <PsiTrendChart
          snapshots={snapshots}
          activeHourIndex={activeHourIndex}
          onSelectHour={(idx) => {
            setIsPlaying(false);
            setActiveHourIndex(idx);
          }}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />

        {/* Regional Comparison Table & Official Health Advisory Matrix */}
        <RegionalTableAndAdvisory
          snapshot={activeSnapshot}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            SG HazeWatch — Singapore NEA 24-hour PSI &amp; pollutant sub-index tracker.
          </p>
          <p>
            Connected via serverless <span className="font-mono text-slate-700">/api/psi</span> to{' '}
            <span className="font-mono text-slate-700">api-open.data.gov.sg/v2/real-time/api/psi</span>.
          </p>
        </div>
      </footer>
    </div>
  );
}
