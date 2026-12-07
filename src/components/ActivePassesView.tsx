import { useState } from 'react';
import { formatCountdown } from '../data/initialGarageData';
import type { BookingMode, CompletedSession, ParkingPass } from '../types/parking';
import { QrCodeGraphic } from './QrCodeGraphic';

interface ActivePassesViewProps {
  passes: ParkingPass[];
  completedSessions: CompletedSession[];
  bookingMode: BookingMode;
  onExtendPass: (passId: string) => Promise<void>;
  onReleasePass: (passId: string) => Promise<void>;
  onVerifyPassAtGate: (passId: string) => Promise<void>;
  onBackToMap: () => void;
}

export function ActivePassesView({
  passes,
  completedSessions,
  bookingMode,
  onExtendPass,
  onReleasePass,
  onVerifyPassAtGate,
  onBackToMap,
}: ActivePassesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [busyPassId, setBusyPassId] = useState<string | null>(null);
  const [verifiedBanner, setVerifiedBanner] = useState<string | null>(null);

  const query = searchTerm.trim().toUpperCase();
  const filteredPasses = passes.filter((p) => {
    const matchesMode = bookingMode === 'driver' || p.type === 'fleet';
    const matchesSearch =
      !query ||
      p.id.toUpperCase().includes(query) ||
      p.plate.toUpperCase().includes(query) ||
      p.bays.some((b) => b.includes(query));
    return matchesMode && matchesSearch;
  });

  const handleAction = async (passId: string, fn: (id: string) => Promise<void>, notice?: string) => {
    setBusyPassId(passId);
    try {
      await fn(passId);
      if (notice) setVerifiedBanner(notice);
    } finally {
      setBusyPassId(null);
    }
  };

  const handleExportCsv = () => {
    const header = ['Pass ID', 'Level', 'Bays', 'Plate', 'Window', 'Status', 'Total USD'];
    const rows = completedSessions.map((s) => [
      s.id,
      s.level,
      s.bays.join(' '),
      s.plate,
      s.windowLabel,
      s.status,
      s.total.toFixed(2),
    ]);
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'metropark-completed-sessions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
            Active Passes &amp; Reservations
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1 text-pretty">
            Present your QR gate pass at Entry Gate A or rely on automated LPR plate recognition.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-body-md text-light-on-surface-variant absolute left-2.5 pointer-events-none"
            >
              search
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter plate or #MP"
              aria-label="Filter active passes"
              className="w-48 pl-8 pr-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Reserve Another Bay</span>
          </button>
        </div>
      </div>

      {verifiedBanner && (
        <div className="rounded border border-success/40 bg-success-container px-4 py-2.5 text-body-sm text-on-success-container flex items-center justify-between gap-3">
          <span>{verifiedBanner}</span>
          <button
            type="button"
            onClick={() => setVerifiedBanner(null)}
            className="font-semibold hover:underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Passes Grid */}
      <section aria-label="Active digital gate passes" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredPasses.length === 0 ? (
          <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-3">
            <span
              className="material-symbols-outlined text-display-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              qr_code_2
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No active passes in this view
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              Reserve a bay on the Live Slot Map to issue a new LPR gate pass.
            </p>
          </div>
        ) : (
          filteredPasses.map((pass) => {
            const isBusy = busyPassId === pass.id;
            return (
              <article
                key={pass.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <QrCodeGraphic sizeClass="w-16 h-16" />
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-success-container text-on-success-container">
                          ACTIVE PASS
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {pass.id}
                        </span>
                        {pass.evPrecondition && (
                          <span className="font-mono text-mono-sm text-light-tertiary">
                            · EV PRIORITY
                          </span>
                        )}
                        {pass.discountAmount ? (
                          <span className="font-mono text-mono-sm text-light-primary">
                            · FLEET -15%
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        Level {pass.level} · Bay {pass.bays.join(', ')}
                      </h2>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        Plate {pass.plate} · {pass.startTime}–{pass.endTime} · $
                        {pass.total.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-body-sm text-light-on-surface-variant">Remaining</span>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatCountdown(pass.remainingSec)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                  <span className="text-body-sm text-light-on-surface-variant">
                    LPR Gate A &amp; Exit B enabled
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleAction(
                          pass.id,
                          onVerifyPassAtGate,
                          `Gate A verified plate ${pass.plate} for pass ${pass.id}.`
                        )
                      }
                      className="px-3 py-1.5 rounded border border-light-primary bg-light-surface-container-lowest text-light-primary font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out disabled:opacity-60"
                    >
                      Verify Gate A
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(pass.id, onExtendPass)}
                      className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out disabled:opacity-60"
                    >
                      +1 hr (${pass.hourlyRate.toFixed(2)})
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(pass.id, onReleasePass)}
                      className="px-3 py-1.5 rounded border border-light-error text-light-error bg-light-surface-container-lowest font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-error-container transition-colors duration-100 ease-out disabled:opacity-60"
                    >
                      Release Bay
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Recent Completed Sessions Ledger */}
      <section
        aria-label="Completed parking sessions"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Recent Completed Sessions
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              LAST 7 DAYS
            </span>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant text-body-sm text-light-on-surface-variant">
                <th className="py-2.5 pr-4 font-semibold">Pass ID</th>
                <th className="py-2.5 pr-4 font-semibold">Level &amp; Bay</th>
                <th className="py-2.5 pr-4 font-semibold">Plate</th>
                <th className="py-2.5 pr-4 font-semibold">Window</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-md">
              {completedSessions.map((session) => (
                <tr key={session.id} className="hover:bg-light-surface-container-low/50">
                  <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface">
                    {session.id}
                  </td>
                  <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface">
                    {session.level} · {session.bays.join(', ')}
                  </td>
                  <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface-variant">
                    {session.plate}
                  </td>
                  <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {session.windowLabel}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant">
                      {session.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono text-mono-sm text-light-on-surface tabular-nums">
                    ${session.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
