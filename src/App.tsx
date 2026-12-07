import { useCallback, useEffect, useState } from 'react';
import { ActivePassesView } from './components/ActivePassesView';
import { AppHeader } from './components/AppHeader';
import { LiveSlotMapView } from './components/LiveSlotMapView';
import { OccupancyGatesView } from './components/OccupancyGatesView';
import { SignInScreen } from './components/SignInScreen';
import { VehiclesView } from './components/VehiclesView';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './lib/apiClient';
import type {
  AppView,
  BayFilter,
  BayType,
  BookingMode,
  ConsoleMode,
  GarageSnapshot,
  LevelKey,
  RegisteredVehicle,
} from './types/parking';

interface ReserveResponse {
  confirmed: {
    id: string;
    level: LevelKey;
    bays: string[];
    endTime: string;
    plate: string;
    total: number;
  };
  snapshot: GarageSnapshot;
}

export default function App() {
  const { user, loading: authLoading, authError, signInWithGoogle, signOutUser, getToken } =
    useAuth();

  const [activeView, setActiveView] = useState<AppView>('map');
  const [snapshot, setSnapshot] = useState<GarageSnapshot | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [selectedLevel, setSelectedLevel] = useState<LevelKey>('B1');
  const [bookingMode, setBookingMode] = useState<BookingMode>('driver');
  const [consoleMode, setConsoleMode] = useState<ConsoleMode>('attendant');
  const [selectedBayIds, setSelectedBayIds] = useState<string[]>(['A04']);
  const [preselectedPlate, setPreselectedPlate] = useState<string | null>(null);
  const [preselectedFilter, setPreselectedFilter] = useState<BayFilter | null>(null);

  const fetchGarageState = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const token = await getToken();
      const next = await apiRequest<GarageSnapshot>('/api/garage', token);
      setSnapshot(next);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Unable to load garage data.');
    } finally {
      setDataLoading(false);
    }
  }, [user, getToken]);

  useEffect(() => {
    if (user) {
      fetchGarageState();
    } else {
      setSnapshot(null);
    }
  }, [user, fetchGarageState]);

  // Live 1-second countdown tick for active passes
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSnapshot((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          passes: prev.passes.map((p) =>
            p.remainingSec > 0 ? { ...p, remainingSec: p.remainingSec - 1 } : p
          ),
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface font-body">
        <div className="flex items-center gap-3 text-light-on-surface-variant">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_parking
            </span>
          </div>
          <span className="font-headline text-headline-md">Loading MetroPark...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <SignInScreen onSignIn={signInWithGoogle} authError={authError} />;
  }

  const handleChangeBookingMode = (nextMode: BookingMode) => {
    setBookingMode(nextMode);
    if (nextMode === 'driver' && selectedBayIds.length > 1) {
      setSelectedBayIds([selectedBayIds[0]]);
    }
  };

  const handleConfirmBooking = async (params: {
    level: LevelKey;
    bayIds: string[];
    plate: string;
    email: string;
    startTime: string;
    durationHours: number;
    evPrecondition: boolean;
  }) => {
    const token = await getToken();
    const res = await apiRequest<ReserveResponse>('/api/reservations', token, {
      method: 'POST',
      body: JSON.stringify({
        levelKey: params.level,
        bayCodes: params.bayIds,
        bookingType: bookingMode,
        plate: params.plate,
        email: params.email,
        startTime: params.startTime,
        durationHours: params.durationHours,
        evPrecondition: params.evPrecondition,
      }),
    });
    setSnapshot(res.snapshot);
    setSelectedBayIds([]);
    return res.confirmed;
  };

  const handleExtendPass = async (passId: string) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>(
      `/api/passes/${encodeURIComponent(passId)}/extend`,
      token,
      { method: 'POST' }
    );
    setSnapshot(next);
  };

  const handleReleasePass = async (passId: string) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>(
      `/api/passes/${encodeURIComponent(passId)}/release`,
      token,
      { method: 'POST' }
    );
    setSnapshot(next);
  };

  const handleVerifyPassAtGate = async (passId: string) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>(
      `/api/passes/${encodeURIComponent(passId)}/verify-gate`,
      token,
      { method: 'POST' }
    );
    setSnapshot(next);
  };

  const handleSimulateLprEvent = async (direction: 'entry' | 'exit', levelKey: LevelKey) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>('/api/gates/simulate', token, {
      method: 'POST',
      body: JSON.stringify({ direction, preferredLevel: levelKey }),
    });
    setSnapshot(next);
  };

  const handleToggleBayHold = async (
    levelKey: LevelKey,
    bayCode: string,
    holdReason: string
  ) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>('/api/bays/override', token, {
      method: 'POST',
      body: JSON.stringify({ levelKey, bayCode, holdReason }),
    });
    setSnapshot(next);
    setSelectedBayIds((prev) =>
      levelKey === selectedLevel ? prev.filter((id) => id !== bayCode) : prev
    );
  };

  const handleAddVehicle = async (payload: {
    plate: string;
    label: string;
    vehicleType: BayType;
    evConnector: string | null;
    autoLprEnabled: boolean;
  }) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>('/api/vehicles', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setSnapshot(next);
  };

  const handleToggleVehicleLpr = async (vehicleId: number) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>(`/api/vehicles/${vehicleId}/lpr`, token, {
      method: 'PATCH',
    });
    setSnapshot(next);
  };

  const handleDeleteVehicle = async (vehicleId: number) => {
    const token = await getToken();
    const next = await apiRequest<GarageSnapshot>(`/api/vehicles/${vehicleId}`, token, {
      method: 'DELETE',
    });
    setSnapshot(next);
  };

  const handleQuickBookVehicle = (vehicle: RegisteredVehicle) => {
    setPreselectedPlate(vehicle.plate);
    setPreselectedFilter(vehicle.vehicleType === 'standard' ? 'all' : vehicle.vehicleType);
    if (vehicle.vehicleType === 'fleet') {
      setBookingMode('fleet');
      setSelectedLevel('P2');
    }
    setActiveView('map');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <AppHeader
        activeView={activeView}
        onSelectView={setActiveView}
        passesCount={snapshot?.passes.length ?? 0}
        vehiclesCount={snapshot?.vehicles.length ?? 0}
        bookingMode={bookingMode}
        onChangeBookingMode={handleChangeBookingMode}
        consoleMode={consoleMode}
        onChangeConsoleMode={setConsoleMode}
        userEmail={user.email}
        onSignOut={signOutUser}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {dataError && (
          <div className="rounded border border-light-error bg-light-error-container px-4 py-3 text-body-sm text-light-on-error-container flex items-center justify-between gap-3">
            <span>{dataError}</span>
            <button
              type="button"
              onClick={fetchGarageState}
              className="font-semibold underline whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}

        {dataLoading && !snapshot ? (
          <div className="grid grid-cols-1 gap-4">
            <div className="h-24 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />
            <div className="h-96 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />
          </div>
        ) : snapshot ? (
          <>
            {activeView === 'map' && (
              <LiveSlotMapView
                levels={snapshot.levels}
                selectedLevel={selectedLevel}
                onSelectLevel={setSelectedLevel}
                bookingMode={bookingMode}
                selectedBayIds={selectedBayIds}
                onChangeSelectedBayIds={setSelectedBayIds}
                vehicles={snapshot.vehicles}
                pricingMultiplier={snapshot.pricingMultiplier}
                defaultEmail={user.email || 'alex.chen@fleet.io'}
                preselectedPlate={preselectedPlate}
                preselectedFilter={preselectedFilter}
                onClearPreselection={() => {
                  setPreselectedPlate(null);
                  setPreselectedFilter(null);
                }}
                onConfirmBooking={handleConfirmBooking}
                onGoToPasses={() => setActiveView('passes')}
              />
            )}

            {activeView === 'passes' && (
              <ActivePassesView
                passes={snapshot.passes}
                completedSessions={snapshot.completedSessions}
                bookingMode={bookingMode}
                onExtendPass={handleExtendPass}
                onReleasePass={handleReleasePass}
                onVerifyPassAtGate={handleVerifyPassAtGate}
                onBackToMap={() => setActiveView('map')}
              />
            )}

            {activeView === 'vehicles' && (
              <VehiclesView
                vehicles={snapshot.vehicles}
                onAddVehicle={handleAddVehicle}
                onToggleVehicleLpr={handleToggleVehicleLpr}
                onDeleteVehicle={handleDeleteVehicle}
                onQuickBookVehicle={handleQuickBookVehicle}
              />
            )}

            {activeView === 'gates' && (
              <OccupancyGatesView
                levels={snapshot.levels}
                passes={snapshot.passes}
                lprEvents={snapshot.lprEvents}
                walkInRevenue={snapshot.walkInRevenue}
                consoleMode={consoleMode}
                onSimulateLprEvent={handleSimulateLprEvent}
                onToggleBayHold={handleToggleBayHold}
              />
            )}
          </>
        ) : null}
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
