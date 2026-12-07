import { QrCodeGraphic } from './QrCodeGraphic';

interface SignInScreenProps {
  onSignIn: () => Promise<void>;
  authError: string | null;
  busy?: boolean;
}

export function SignInScreen({ onSignIn, authError, busy }: SignInScreenProps) {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                local_parking
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-md text-light-on-surface leading-none">
                MetroPark
              </span>
              <span className="text-body-sm text-light-on-surface-variant">
                Central Civic Garage · B1–P2
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
            <span>{busy ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-mono-sm text-light-primary uppercase tracking-wide">
                420 Civic Center Blvd · Levels B1–P2
              </span>
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                Live Bay Reservations &amp; Automated LPR Access
              </h1>
              <p className="text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
                Reserve standard, EV fast-charge, ADA, and fleet bays across all three decks,
                register license plates for automated gate entry, and monitor live garage occupancy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-headline-md text-light-primary tabular-nums">
                  72 Bays
                </span>
                <span className="text-body-sm text-light-on-surface-variant">
                  Live North &amp; South wing floorplans
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-headline-md text-light-primary tabular-nums">
                  150 kW
                </span>
                <span className="text-body-sm text-light-on-surface-variant">
                  EV fast-charge &amp; pre-conditioning
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-headline-md text-light-primary tabular-nums">
                  15% Off
                </span>
                <span className="text-body-sm text-light-on-surface-variant">
                  Fleet multi-bay batch passes
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={onSignIn}
                className="w-full sm:w-auto self-start inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-100 ease-out disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified_user
                </span>
                <span>{busy ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              {authError && (
                <p className="text-body-sm text-light-error bg-light-error-container border border-light-error/30 rounded px-3 py-2">
                  {authError}
                </p>
              )}
            </div>
          </section>

          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-success-container text-on-success-container self-start">
                  LPR GATE PASS
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                  Instant Plate Recognition
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Entry Gate A &amp; Exit Gate B lift automatically when your registered plate
                  approaches.
                </p>
              </div>
              <QrCodeGraphic sizeClass="w-16 h-16" />
            </div>

            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant text-body-sm">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Facility Clearance</span>
                <span className="font-mono text-mono-sm text-light-on-surface">2.2M – 3.1M</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Gate Camera Feeds</span>
                <span className="font-mono text-mono-sm text-light-primary">CAM 01 · CAM 02</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Extension Policy</span>
                <span className="font-mono text-mono-sm text-light-on-surface">
                  1-Click +1 Hr Extension
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
          <span>MetroPark Central Civic Garage · 420 Civic Center Blvd</span>
          <span className="font-mono text-mono-sm">24/7 LPR Gate Support · Ext. 4400</span>
        </div>
      </footer>
    </div>
  );
}
