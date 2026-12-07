import { useState } from 'react';
import { getBayTypeLabel } from '../data/initialGarageData';
import type {
  ConsoleMode,
  GarageLevel,
  LevelKey,
  LprEvent,
  ParkingPass,
} from '../types/parking';

interface OccupancyGatesViewProps {
  levels: Record<LevelKey, GarageLevel>;
  passes: ParkingPass[];
  lprEvents: LprEvent[];
  walkInRevenue: number;
  consoleMode: ConsoleMode;
  onSimulateLprEvent: (direction: 'entry' | 'exit', levelKey: LevelKey) => Promise<void>;
  onToggleBayHold: (levelKey: LevelKey, bayId: string, holdReason: string) => Promise<void>;
}

const LEVEL_KEYS: LevelKey[] = ['B1', 'P1', 'P2'];
const ATTENDANT_OVERRIDE_IDS = ['A01', 'A04', 'A06', 'C01', 'D01'];

const HOURLY_UTILIZATION = [
  { hour: '08h', pct: 22 },
  { hour: '09h', pct: 41 },
  { hour: '10h', pct: 56 },
  { hour: '11h', pct: 64 },
  { hour: '12h', pct: 68 },
  { hour: '13h', pct: 62 },
  { hour: '14h', pct: 71 },
  { hour: '15h', pct: 58 },
  { hour: '16h', pct: 49 },
  { hour: '17h', pct: 38 },
];

export function OccupancyGatesView({
  levels,
  passes,
  lprEvents,
  walkInRevenue,
  consoleMode,
  onSimulateLprEvent,
  onToggleBayHold,
}: OccupancyGatesViewProps) {
  const [overrideLevel, setOverrideLevel] = useState<LevelKey>('B1');
  const [holdReason, setHoldReason] = useState('Attendant Hold');
  const [gateFilter, setGateFilter] = useState<'all' | 'entry' | 'exit' | 'api'>('all');
  const [simBusy, setSimBusy] = useState(false);

  const allBays = LEVEL_KEYS.flatMap((k) => levels[k].bays);
  const totalCap = allBays.length;
  const openCap = allBays.filter((b) => b.status === 'open').length;
  const totalUsed = totalCap - openCap;
  const occupancyPct = Math.round((totalUsed / totalCap) * 100);
  const evUsed = allBays.filter((b) => b.type === 'ev' && b.status !== 'open').length;
  const evTotal = allBays.filter((b) => b.type === 'ev').length;
  const passesRevenue = passes.reduce((sum, p) => sum + p.total, 0);
  const totalRevenue = walkInRevenue + passesRevenue;

  const filteredEvents = lprEvents.filter((ev) => {
    if (gateFilter === 'entry') return ev.gate.includes('ENTRY');
    if (gateFilter === 'exit') return ev.gate.includes('EXIT');
    if (gateFilter === 'api') return ev.gate.includes('API') || ev.gate.includes('CONSOLE');
    return true;
  });

  const overrideRows =
    consoleMode === 'attendant'
      ? levels[overrideLevel].bays
          .filter((b) => ATTENDANT_OVERRIDE_IDS.includes(b.id))
          .map((b) => ({ levelKey: overrideLevel, bay: b }))
      : LEVEL_KEYS.flatMap((lvlKey) =>
          levels[lvlKey].bays
            .filter((b) => b.type === 'fleet' || (lvlKey === 'P2' && b.type === 'ev' && b.id === 'A01'))
            .slice(0, 3)
            .map((b) => ({ levelKey: lvlKey, bay: b }))
        );

  const handleSimulate = async (dir: 'entry' | 'exit') => {
    setSimBusy(true);
    try {
      await onSimulateLprEvent(dir, overrideLevel);
    } finally {
      setSimBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
            Occupancy &amp; Gate Console
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1 text-pretty">
            Real-time garage utilization, LPR camera telemetry, and manual bay override controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={simBusy}
            onClick={() => handleSimulate('entry')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              videocam
            </span>
            <span>Simulate LPR Entry</span>
          </button>
          <button
            type="button"
            disabled={simBusy}
            onClick={() => handleSimulate('exit')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              exit_to_app
            </span>
            <span>Simulate Exit</span>
          </button>
        </div>
      </div>

      {/* Facility KPIs */}
      <section aria-label="Facility KPIs" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="text-body-sm text-light-on-surface-variant">Facility Occupancy</span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {occupancyPct}%
          </span>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {totalUsed} of {totalCap} bays · {evUsed}/{evTotal} EV active
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="text-body-sm text-light-on-surface-variant">Open Capacity</span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {openCap} Bays
          </span>
          <span className="font-mono text-mono-sm text-on-success-container bg-success-container px-2 py-0.5 rounded-sm self-start">
            ALL GATES NOMINAL
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="text-body-sm text-light-on-surface-variant">
            Today&apos;s Gate Revenue
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            ${totalRevenue.toFixed(2)}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {passes.length} active digital {passes.length === 1 ? 'pass' : 'passes'}
          </span>
        </div>
      </section>

      {/* Level Breakdown + Hourly Curve & LPR Event Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="Level capacity breakdown"
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Level Capacity Breakdown
            </h2>
            {LEVEL_KEYS.map((lvlKey) => {
              const lvl = levels[lvlKey];
              const total = lvl.bays.length;
              const used = lvl.bays.filter((b) => b.status !== 'open').length;
              const pct = Math.round((used / total) * 100);
              return (
                <div key={lvlKey} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-body-sm gap-2">
                    <span className="font-semibold text-light-on-surface">{lvl.title}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {used}/{total} occupied ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
                    <div
                      className="h-full bg-light-primary transition-all duration-200 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hourly Occupancy Distribution Chart */}
          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-body-sm font-semibold text-light-on-surface">
                Hourly Utilization Profile
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                PEAK WINDOW 12:00–14:00
              </span>
            </div>
            <div className="grid grid-cols-10 gap-2 items-end h-28 pt-2">
              {HOURLY_UTILIZATION.map((slot) => {
                const heightPct = slot.hour === '14h' ? Math.max(occupancyPct, 12) : slot.pct;
                const isCurrent = slot.hour === '14h';
                return (
                  <div key={slot.hour} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      className={`w-full rounded-sm transition-all duration-200 ${
                        isCurrent ? 'bg-light-primary' : 'bg-light-secondary-container'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${slot.hour}: ${heightPct}%`}
                    />
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {slot.hour}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-label="Live LPR gate feed"
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Live LPR Gate Feed
            </h2>
            <span className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-success-container text-on-success-container">
              STREAMING
            </span>
          </div>

          <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant">
            {(
              [
                ['all', 'All'],
                ['entry', 'Entry A'],
                ['exit', 'Exit B'],
                ['api', 'API / Override'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGateFilter(key)}
                className={`flex-1 py-1 px-2 rounded-sm font-label text-body-sm font-semibold whitespace-nowrap transition-colors duration-100 ease-out ${
                  gateFilter === key
                    ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredEvents.slice(0, 6).map((ev) => (
              <div
                key={ev.id}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="flex flex-col">
                  <span className="font-mono text-mono-sm text-light-on-surface">
                    {ev.plate} · {ev.bay}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">
                    {ev.action}
                    {ev.confidencePct ? ` · ${ev.confidencePct}% OCR` : ''}
                  </span>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {ev.time}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">{ev.gate}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Attendant Bay Override Table */}
      <section
        aria-label="Attendant bay override controls"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {consoleMode === 'attendant'
                ? `Attendant Bay Override (Level ${overrideLevel})`
                : 'Fleet Ops Bay Override (EV & Fleet Zones)'}
            </h2>
            <span className="text-body-sm text-light-on-surface-variant">
              Toggle bay status for maintenance or VIP hold
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {consoleMode === 'attendant' && (
              <select
                aria-label="Select level for override"
                value={overrideLevel}
                onChange={(e) => setOverrideLevel(e.target.value as LevelKey)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm py-1.5 pl-2.5 pr-8 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="B1">Level B1</option>
                <option value="P1">Level P1</option>
                <option value="P2">Level P2</option>
              </select>
            )}

            <select
              aria-label="Hold reason"
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-sm py-1.5 pl-2.5 pr-8 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="Attendant Hold">Attendant Hold</option>
              <option value="EV Charger Maint">EV Charger Maint</option>
              <option value="VIP Reserved">VIP Reserved</option>
              <option value="Facility Cleaning">Facility Cleaning</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant text-body-sm text-light-on-surface-variant">
                <th className="py-2.5 pr-4 font-semibold">Bay</th>
                <th className="py-2.5 pr-4 font-semibold">Type</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold">Until / Reason</th>
                <th className="py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-md">
              {overrideRows.map(({ levelKey, bay }) => {
                const isHeldOrOccupied = bay.status !== 'open';
                const badgeClass =
                  bay.status === 'open'
                    ? 'bg-success-container text-on-success-container'
                    : bay.status === 'held'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-light-surface-container-high text-light-on-surface-variant';
                const btnText = isHeldOrOccupied ? 'Release Hold' : 'Place Hold';

                return (
                  <tr
                    key={`${levelKey}-${bay.id}`}
                    className="hover:bg-light-surface-container-low/50"
                  >
                    <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface">
                      {consoleMode === 'fleet_ops' ? `${levelKey} · ${bay.id}` : bay.id}
                    </td>
                    <td className="py-3 pr-4 text-body-md text-light-on-surface-variant">
                      {getBayTypeLabel(bay.type)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`font-mono text-mono-sm px-2 py-0.5 rounded-sm uppercase ${badgeClass}`}
                      >
                        {bay.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {bay.until || '—'}
                      {bay.holdReason ? ` · ${bay.holdReason}` : ''}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleBayHold(levelKey, bay.id, holdReason)}
                        className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out"
                      >
                        {btnText}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
