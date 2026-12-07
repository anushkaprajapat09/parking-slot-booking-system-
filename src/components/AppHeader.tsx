import type { AppView, BookingMode, ConsoleMode } from '../types/parking';

interface AppHeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  passesCount: number;
  vehiclesCount: number;
  bookingMode: BookingMode;
  onChangeBookingMode: (mode: BookingMode) => void;
  consoleMode: ConsoleMode;
  onChangeConsoleMode: (mode: ConsoleMode) => void;
  userEmail: string | null;
  onSignOut: () => Promise<void>;
}

export function AppHeader({
  activeView,
  onSelectView,
  passesCount,
  vehiclesCount,
  bookingMode,
  onChangeBookingMode,
  consoleMode,
  onChangeConsoleMode,
  userEmail,
  onSignOut,
}: AppHeaderProps) {
  const navTabClass = (isActive: boolean) =>
    isActive
      ? 'px-3.5 py-2 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-100 ease-out'
      : 'px-3.5 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-100 ease-out';

  const mobileTabClass = (isActive: boolean) =>
    isActive
      ? 'px-3 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-body-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5'
      : 'px-3 py-1.5 rounded text-light-on-surface-variant font-label text-body-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5';

  const modeBtnClass = (isActive: boolean) =>
    isActive
      ? 'px-3 py-1.5 rounded-sm bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold border border-light-outline-variant whitespace-nowrap transition-colors duration-100 ease-out'
      : 'px-3 py-1.5 rounded-sm text-light-on-surface-variant hover:text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap transition-colors duration-100 ease-out';

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectView('map')}
          className="flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded shrink-0"
        >
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_parking
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-md text-light-on-surface leading-none whitespace-nowrap">
              MetroPark
            </span>
            <span className="text-body-sm text-light-on-surface-variant whitespace-nowrap">
              Central Civic Garage · B1–P2
            </span>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectView('map')}
            aria-current={activeView === 'map' ? 'page' : undefined}
            className={navTabClass(activeView === 'map')}
          >
            Live Slot Map
          </button>
          <button
            type="button"
            onClick={() => onSelectView('passes')}
            aria-current={activeView === 'passes' ? 'page' : undefined}
            className={navTabClass(activeView === 'passes')}
          >
            <span>Active Passes</span>
            <span
              className={`font-mono text-mono-sm px-1.5 py-0.5 rounded tabular-nums ${
                activeView === 'passes'
                  ? 'bg-light-surface-container-lowest text-light-on-surface'
                  : 'bg-light-surface-container-high text-light-on-surface'
              }`}
            >
              {passesCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('vehicles')}
            aria-current={activeView === 'vehicles' ? 'page' : undefined}
            className={navTabClass(activeView === 'vehicles')}
          >
            <span>Vehicles &amp; LPR</span>
            <span
              className={`font-mono text-mono-sm px-1.5 py-0.5 rounded tabular-nums ${
                activeView === 'vehicles'
                  ? 'bg-light-surface-container-lowest text-light-on-surface'
                  : 'bg-light-surface-container-high text-light-on-surface'
              }`}
            >
              {vehiclesCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('gates')}
            aria-current={activeView === 'gates' ? 'page' : undefined}
            className={navTabClass(activeView === 'gates')}
          >
            Occupancy &amp; Gates
          </button>
        </nav>

        {/* Context Mode Switcher & Account */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeView === 'gates' ? (
            <div
              className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5"
              role="group"
              aria-label="Console view"
            >
              <button
                type="button"
                aria-pressed={consoleMode === 'attendant'}
                onClick={() => onChangeConsoleMode('attendant')}
                className={modeBtnClass(consoleMode === 'attendant')}
              >
                Attendant
              </button>
              <button
                type="button"
                aria-pressed={consoleMode === 'fleet_ops'}
                onClick={() => onChangeConsoleMode('fleet_ops')}
                className={modeBtnClass(consoleMode === 'fleet_ops')}
              >
                Fleet Ops
              </button>
            </div>
          ) : (
            <div
              className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5"
              role="group"
              aria-label="Booking mode"
            >
              <button
                type="button"
                aria-pressed={bookingMode === 'driver'}
                onClick={() => onChangeBookingMode('driver')}
                className={modeBtnClass(bookingMode === 'driver')}
              >
                Driver
              </button>
              <button
                type="button"
                aria-pressed={bookingMode === 'fleet'}
                onClick={() => onChangeBookingMode('fleet')}
                className={modeBtnClass(bookingMode === 'fleet')}
              >
                Fleet
              </button>
            </div>
          )}

          {userEmail && (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${userEmail}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-body-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ease-out"
            >
              <span className="max-w-[120px] truncate">{userEmail.split('@')[0]}</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                logout
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-light-outline-variant px-4 py-2 flex items-center gap-2 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onSelectView('map')}
          aria-current={activeView === 'map' ? 'page' : undefined}
          className={mobileTabClass(activeView === 'map')}
        >
          Live Slot Map
        </button>
        <button
          type="button"
          onClick={() => onSelectView('passes')}
          aria-current={activeView === 'passes' ? 'page' : undefined}
          className={mobileTabClass(activeView === 'passes')}
        >
          <span>Active Passes</span>
          <span
            className={`font-mono text-mono-sm px-1.5 py-0.5 rounded tabular-nums ${
              activeView === 'passes'
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'bg-light-surface-container-high text-light-on-surface'
            }`}
          >
            {passesCount}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onSelectView('vehicles')}
          aria-current={activeView === 'vehicles' ? 'page' : undefined}
          className={mobileTabClass(activeView === 'vehicles')}
        >
          <span>Vehicles &amp; LPR</span>
          <span
            className={`font-mono text-mono-sm px-1.5 py-0.5 rounded tabular-nums ${
              activeView === 'vehicles'
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'bg-light-surface-container-high text-light-on-surface'
            }`}
          >
            {vehiclesCount}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onSelectView('gates')}
          aria-current={activeView === 'gates' ? 'page' : undefined}
          className={mobileTabClass(activeView === 'gates')}
        >
          Occupancy &amp; Gates
        </button>
      </nav>
    </header>
  );
}
