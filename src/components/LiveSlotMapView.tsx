import { useEffect, useState, type FormEvent } from 'react';
import { computeEndTime, getBayTypeLabel } from '../data/initialGarageData';
import type {
  BayFilter,
  BayType,
  BookingMode,
  GarageLevel,
  LevelKey,
  ParkingBay,
  RegisteredVehicle,
} from '../types/parking';
import { QrCodeGraphic } from './QrCodeGraphic';

interface ConfirmedPassBanner {
  id: string;
  level: LevelKey;
  bays: string[];
  endTime: string;
  plate: string;
  total: number;
}

interface LiveSlotMapViewProps {
  levels: Record<LevelKey, GarageLevel>;
  selectedLevel: LevelKey;
  onSelectLevel: (level: LevelKey) => void;
  bookingMode: BookingMode;
  selectedBayIds: string[];
  onChangeSelectedBayIds: (ids: string[]) => void;
  vehicles: RegisteredVehicle[];
  pricingMultiplier: number;
  defaultEmail: string;
  preselectedPlate: string | null;
  preselectedFilter: BayFilter | null;
  onClearPreselection: () => void;
  onConfirmBooking: (params: {
    level: LevelKey;
    bayIds: string[];
    plate: string;
    email: string;
    startTime: string;
    durationHours: number;
    evPrecondition: boolean;
  }) => Promise<ConfirmedPassBanner>;
  onGoToPasses: () => void;
}

const LEVEL_KEYS: LevelKey[] = ['B1', 'P1', 'P2'];

function getIconForType(type: BayType) {
  if (type === 'ev') return { icon: 'ev_station', color: 'text-light-tertiary' };
  if (type === 'ada') return { icon: 'accessible', color: 'text-light-primary' };
  if (type === 'fleet') return { icon: 'local_shipping', color: 'text-light-secondary' };
  return null;
}

export function LiveSlotMapView({
  levels,
  selectedLevel,
  onSelectLevel,
  bookingMode,
  selectedBayIds,
  onChangeSelectedBayIds,
  vehicles,
  pricingMultiplier,
  defaultEmail,
  preselectedPlate,
  preselectedFilter,
  onClearPreselection,
  onConfirmBooking,
  onGoToPasses,
}: LiveSlotMapViewProps) {
  const [filter, setFilter] = useState<BayFilter>(preselectedFilter ?? 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [arrivalTime, setArrivalTime] = useState('14:00');
  const [durationHours, setDurationHours] = useState(3);
  const [plate, setPlate] = useState(preselectedPlate || vehicles[0]?.plate || 'CA-7TRK92');
  const [email, setEmail] = useState(defaultEmail || 'alex.chen@fleet.io');
  const [evPrecondition, setEvPrecondition] = useState(false);
  const [inspectedBay, setInspectedBay] = useState<ParkingBay | null>(null);
  const [confirmedPass, setConfirmedPass] = useState<ConfirmedPassBanner | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedPlate) {
      setPlate(preselectedPlate);
      if (preselectedFilter) {
        setFilter(preselectedFilter);
      }
      onClearPreselection();
    }
  }, [preselectedPlate, preselectedFilter, onClearPreselection]);

  const levelData = levels[selectedLevel];
  const openCount = levelData.bays.filter((b) => b.status === 'open').length;

  const query = searchQuery.trim().toUpperCase();
  const northBays = levelData.bays.filter((b) => b.wing === 'north');
  const southBays = levelData.bays.filter((b) => b.wing === 'south');

  const selectedBays = levelData.bays.filter((b) => selectedBayIds.includes(b.id));
  const hasEvBaySelected = selectedBays.some((b) => b.type === 'ev');
  const endTime = computeEndTime(arrivalTime, durationHours);

  const baseHourly = selectedBays.reduce(
    (acc, b) => acc + b.rate * pricingMultiplier,
    0
  );
  const evFee = evPrecondition && hasEvBaySelected ? 2.5 : 0;
  const subtotal = Number((baseHourly * durationHours + evFee).toFixed(2));
  const fleetDiscount =
    bookingMode === 'fleet' && selectedBays.length >= 2
      ? Number((subtotal * 0.15).toFixed(2))
      : 0;
  const total = Number((subtotal - fleetDiscount).toFixed(2));

  const tariffLabel =
    pricingMultiplier > 1
      ? `${pricingMultiplier.toFixed(2)}x PEAK`
      : pricingMultiplier < 1
        ? `${pricingMultiplier.toFixed(2)}x OFF-PEAK`
        : '1.00x STD';

  const handleLevelChange = (lvl: LevelKey) => {
    onSelectLevel(lvl);
    onChangeSelectedBayIds([]);
    setConfirmedPass(null);
    setInspectedBay(null);
    setSubmitError(null);
  };

  const handleBayClick = (bay: ParkingBay) => {
    setSubmitError(null);
    if (bay.status !== 'open') {
      setInspectedBay(bay);
      return;
    }

    setInspectedBay(null);
    setConfirmedPass(null);
    const isSelected = selectedBayIds.includes(bay.id);

    if (bookingMode === 'driver') {
      onChangeSelectedBayIds(isSelected ? [] : [bay.id]);
    } else {
      onChangeSelectedBayIds(
        isSelected ? selectedBayIds.filter((id) => id !== bay.id) : [...selectedBayIds, bay.id]
      );
    }
  };

  const handleQuickPick = () => {
    const firstOpen = levelData.bays.find(
      (b) => b.status === 'open' && (filter === 'all' || b.type === filter)
    );
    if (firstOpen) {
      setConfirmedPass(null);
      setInspectedBay(null);
      setSubmitError(null);
      onChangeSelectedBayIds([firstOpen.id]);
    } else {
      setSubmitError(
        'No open bays match the active filter on this level. Try switching levels or clearing filters.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedBayIds.length === 0 || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const issued = await onConfirmBooking({
        level: selectedLevel,
        bayIds: selectedBayIds,
        plate: (plate || 'CA-7TRK92').trim().toUpperCase(),
        email: (email || defaultEmail).trim(),
        startTime: arrivalTime,
        durationHours,
        evPrecondition: evPrecondition && hasEvBaySelected,
      });
      setConfirmedPass(issued);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to reserve bay.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderBayTile = (bay: ParkingBay) => {
    const matchesFilter = filter === 'all' || bay.type === filter;
    const matchesSearch = !query || bay.id.includes(query);
    const isMatched = matchesFilter && matchesSearch;
    const isSelected = selectedBayIds.includes(bay.id);
    const isInspected = inspectedBay?.id === bay.id;

    let containerClasses =
      'rounded border p-3 flex flex-col gap-2 text-left transition-colors duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ';
    if (!isMatched) {
      containerClasses += 'opacity-30 ';
    }

    if (isSelected) {
      containerClasses +=
        'border-light-primary bg-light-primary text-light-on-primary cursor-pointer';
    } else if (bay.status === 'open') {
      containerClasses +=
        'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low cursor-pointer';
    } else if (bay.status === 'held') {
      containerClasses +=
        'border-warning bg-warning-container text-on-warning-container cursor-pointer';
    } else {
      containerClasses +=
        'border-light-outline-variant bg-light-surface-container text-light-on-surface-variant cursor-pointer';
    }

    if (isInspected && !isSelected) {
      containerClasses += ' ring-2 ring-light-primary ring-offset-1';
    }

    const typeMeta = getIconForType(bay.type);
    const statusLabel = isSelected
      ? 'Selected'
      : bay.status === 'open'
        ? 'Open'
        : bay.status === 'held'
          ? 'Held'
          : 'Occupied';

    let badgeClasses = 'text-body-sm px-1.5 py-0.5 rounded-sm font-semibold ';
    if (isSelected) {
      badgeClasses += 'bg-light-primary-container text-light-on-primary';
    } else if (bay.status === 'open') {
      badgeClasses += 'bg-success-container text-on-success-container';
    } else if (bay.status === 'held') {
      badgeClasses += 'bg-light-surface-container-lowest text-on-warning-container';
    } else {
      badgeClasses += 'bg-light-surface-container-high text-light-on-surface-variant';
    }

    const rateColor = isSelected ? 'text-light-on-primary' : 'text-light-on-surface-variant';
    const iconColor = isSelected ? 'text-light-on-primary' : typeMeta ? typeMeta.color : '';

    return (
      <button
        key={bay.id}
        type="button"
        aria-pressed={isSelected}
        onClick={() => handleBayClick(bay)}
        className={containerClasses}
      >
        <div className="flex items-center justify-between gap-1 w-full">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-mono-md">{bay.id}</span>
            {bay.chargerKw && (
              <span className={`font-mono text-label-sm ${rateColor}`}>{bay.chargerKw}kW</span>
            )}
          </div>
          {typeMeta ? (
            <span
              className={`material-symbols-outlined text-body-md ${iconColor}`}
              aria-hidden="true"
            >
              {typeMeta.icon}
            </span>
          ) : (
            <span className={`font-mono text-mono-sm ${rateColor}`}>STD</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-1 w-full">
          <span className={badgeClasses}>{statusLabel}</span>
          <span className={`font-mono text-mono-sm tabular-nums ${rateColor}`}>
            ${(bay.rate * pricingMultiplier).toFixed(2)}
          </span>
        </div>
      </button>
    );
  };

  const filterChipClass = (active: boolean) =>
    active
      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-primary bg-light-primary text-light-on-primary font-label text-body-sm font-semibold whitespace-nowrap transition-colors duration-100 ease-out'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap transition-colors duration-100 ease-out hover:bg-light-surface-container-low';

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header & Live Capacity Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
            Live Slot Map &amp; Booking
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1 text-pretty">
            Select an open bay on the floorplan to lock your rate and issue an LPR gate pass.
          </p>
        </div>

        {/* Live Facility Telemetry */}
        <div className="flex items-center gap-4 bg-light-surface-container-lowest border border-light-outline-variant rounded px-4 py-2.5 shrink-0">
          <div className="flex flex-col">
            <span className="text-body-sm text-light-on-surface-variant">Available on level</span>
            <span className="font-mono text-mono-md text-light-primary tabular-nums">
              {openCount} / {levelData.bays.length} BAYS OPEN
            </span>
          </div>
          <div className="h-8 w-px bg-light-outline-variant" />
          <div className="flex flex-col">
            <span className="text-body-sm text-light-on-surface-variant">Tariff</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {tariffLabel}
            </span>
          </div>
          <div className="h-8 w-px bg-light-outline-variant hidden sm:block" />
          <div className="hidden sm:flex flex-col">
            <span className="text-body-sm text-light-on-surface-variant">Gate status</span>
            <span className="font-mono text-mono-sm text-on-success-container bg-success-container px-2 py-0.5 rounded-sm whitespace-nowrap">
              LPR ONLINE
            </span>
          </div>
        </div>
      </div>

      {/* Top Filter Ribbon */}
      <section
        aria-label="Level and bay filters"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Level Tabs */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Garage level">
            {LEVEL_KEYS.map((lvlKey) => {
              const lvl = levels[lvlKey];
              const lvlOpenCount = lvl.bays.filter((b) => b.status === 'open').length;
              const isActive = lvlKey === selectedLevel;
              return (
                <button
                  key={lvlKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleLevelChange(lvlKey)}
                  className={
                    isActive
                      ? 'px-3.5 py-2 rounded border border-light-primary bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-100 ease-out'
                      : 'px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-100 ease-out'
                  }
                >
                  <span>{lvl.tabLabel}</span>
                  <span
                    className={`font-mono text-mono-sm px-1.5 py-0.5 rounded-sm tabular-nums ${
                      isActive
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {lvlOpenCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Arrival & Duration Window */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              <span className="text-body-sm font-semibold text-light-on-surface-variant">
                Arrival
              </span>
              <select
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm py-1.5 pl-2.5 pr-8 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="14:00">14:00 Today</option>
                <option value="15:00">15:00 Today</option>
                <option value="16:00">16:00 Today</option>
                <option value="17:00">17:00 Today</option>
                <option value="08:00">08:00 Tomorrow</option>
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-body-sm font-semibold text-light-on-surface-variant">
                Duration
              </span>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm py-1.5 pl-2.5 pr-8 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value={1}>1 hr</option>
                <option value={2}>2 hrs</option>
                <option value={3}>3 hrs</option>
                <option value={4}>4 hrs</option>
                <option value={8}>8 hrs (Day)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Capability Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by bay capability">
            <button
              type="button"
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
              className={filterChipClass(filter === 'all')}
            >
              <span>All Bays</span>
            </button>

            <button
              type="button"
              aria-pressed={filter === 'ev'}
              onClick={() => setFilter('ev')}
              className={filterChipClass(filter === 'ev')}
            >
              <span
                className={`material-symbols-outlined text-body-md ${
                  filter === 'ev' ? 'text-light-on-primary' : 'text-light-tertiary'
                }`}
                aria-hidden="true"
              >
                ev_station
              </span>
              <span>EV Fast Charge</span>
            </button>

            <button
              type="button"
              aria-pressed={filter === 'ada'}
              onClick={() => setFilter('ada')}
              className={filterChipClass(filter === 'ada')}
            >
              <span
                className={`material-symbols-outlined text-body-md ${
                  filter === 'ada' ? 'text-light-on-primary' : 'text-light-primary'
                }`}
                aria-hidden="true"
              >
                accessible
              </span>
              <span>ADA Accessible</span>
            </button>

            <button
              type="button"
              aria-pressed={filter === 'fleet'}
              onClick={() => setFilter('fleet')}
              className={filterChipClass(filter === 'fleet')}
            >
              <span
                className={`material-symbols-outlined text-body-md ${
                  filter === 'fleet' ? 'text-light-on-primary' : 'text-light-secondary'
                }`}
                aria-hidden="true"
              >
                local_shipping
              </span>
              <span>Fleet / Oversize</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-body-md text-light-on-surface-variant absolute left-2.5 pointer-events-none"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find bay (A04)"
                aria-label="Search bay ID"
                className="w-48 pl-8 pr-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <span className="text-body-sm text-light-on-surface-variant">
              {bookingMode === 'driver'
                ? 'Driver mode: click any open bay to select'
                : 'Fleet mode: select multiple bays for batch pass (15% off 2+)'}
            </span>
          </div>
        </div>
      </section>

      {/* Architectural Floorplan Bay Map */}
      <section
        id="slot-map"
        aria-label="Interactive parking floorplan"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 sm:p-6 flex flex-col gap-5"
      >
        {/* Map Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-headline text-headline-md text-light-on-surface">
              {levelData.title}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">
              {levelData.clearance}
            </span>
          </div>

          {/* Status Legend */}
          <div className="flex flex-wrap items-center gap-4 text-body-sm text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-success-container border border-success" />
              <span>Open</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-light-primary border border-light-primary" />
              <span>Selected</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-warning-container border border-warning" />
              <span>Held</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-light-surface-container-high border border-light-outline-variant" />
              <span>Occupied</span>
            </span>
          </div>
        </div>

        {/* North Wing (Rows A & B) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-body-sm font-semibold text-light-on-surface-variant uppercase tracking-wide">
              North Wing · Rows A &amp; B (Near Civic Elevator)
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              BAYS A01–B06
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {northBays.map(renderBayTile)}
          </div>
        </div>

        {/* Central Drive Lane */}
        <div className="bg-light-surface-container border-y border-dashed border-light-outline-variant py-2.5 px-4 flex items-center justify-between gap-2 rounded-sm">
          <div className="inline-flex items-center gap-1.5 text-body-sm font-mono text-light-on-surface-variant">
            <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
              arrow_forward
            </span>
            <span>ENTRY GATE A · LPR CAM 01</span>
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 text-body-sm font-semibold text-light-on-surface bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-0.5 rounded-sm">
            <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
              elevator
            </span>
            <span>CIVIC PLAZA ELEVATOR</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-body-sm font-mono text-light-on-surface-variant">
            <span>EXIT GATE B</span>
            <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
              arrow_forward
            </span>
          </div>
        </div>

        {/* South Wing (Rows C & D) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-body-sm font-semibold text-light-on-surface-variant uppercase tracking-wide">
              South Wing · Rows C &amp; D (Express Ramp)
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              BAYS C01–D06
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {southBays.map(renderBayTile)}
          </div>
        </div>

        {/* Inspected Bay Telemetry Bar */}
        {inspectedBay && (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-body-sm">
              <span className="font-mono text-mono-md text-light-on-surface">
                BAY {selectedLevel} · {inspectedBay.id}
              </span>
              <span className="text-light-on-surface-variant">
                {getBayTypeLabel(inspectedBay.type)}
                {inspectedBay.chargerKw ? ` (${inspectedBay.chargerKw}kW)` : ''}
              </span>
              <span aria-hidden="true" className="text-light-outline-variant">
                ·
              </span>
              <span className="font-mono text-mono-sm uppercase text-light-primary">
                {inspectedBay.status} {inspectedBay.until ? `until ${inspectedBay.until}` : ''}
              </span>
              {inspectedBay.holdReason && (
                <>
                  <span aria-hidden="true" className="text-light-outline-variant">
                    ·
                  </span>
                  <span className="text-light-on-surface-variant">{inspectedBay.holdReason}</span>
                </>
              )}
              {inspectedBay.assignedPlate && (
                <>
                  <span aria-hidden="true" className="text-light-outline-variant">
                    ·
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface">
                    Plate {inspectedBay.assignedPlate}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setInspectedBay(null)}
              className="text-body-sm font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* Booking & Gate Pass Summary */}
      <section
        aria-label="Booking summary and confirmation"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5"
      >
        {confirmedPass ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <QrCodeGraphic sizeClass="w-20 h-20" />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-success-container text-on-success-container">
                    PASS ISSUED
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {confirmedPass.id}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {confirmedPass.bays.length === 1
                    ? `Bay ${confirmedPass.bays[0]} reserved until ${confirmedPass.endTime}`
                    : `${confirmedPass.bays.length} bays (${confirmedPass.bays.join(', ')}) reserved until ${confirmedPass.endTime}`}
                </h2>
                <p className="text-light-on-surface-variant font-mono text-mono-sm tabular-nums">
                  Plate {confirmedPass.plate} · Level {confirmedPass.level} · $
                  {confirmedPass.total.toFixed(2)} confirmed
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToPasses}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out"
              >
                <span>Manage in Active Passes</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmedPass(null)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out"
              >
                <span>Book another bay</span>
              </button>
            </div>
          </div>
        ) : selectedBays.length === 0 ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-light-surface-container flex items-center justify-center text-light-on-surface-variant shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  touch_app
                </span>
              </div>
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  No bay selected yet
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Choose any green Open bay above to preview your rate and issue a digital gate
                  pass.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleQuickPick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                bolt
              </span>
              <span>Auto-pick closest open bay</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Saved Vehicle Quick Picker */}
            {vehicles.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-body-sm font-semibold text-light-on-surface-variant">
                    Saved plates:
                  </span>
                  {vehicles.map((v) => {
                    const active = plate.toUpperCase() === v.plate.toUpperCase();
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setPlate(v.plate)}
                        className={`px-2.5 py-1 rounded border font-mono text-mono-sm whitespace-nowrap transition-colors duration-100 ease-out ${
                          active
                            ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                        }`}
                      >
                        {v.plate} · {v.label}
                      </button>
                    );
                  })}
                </div>

                {hasEvBaySelected && (
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-body-sm text-light-on-surface">
                    <input
                      type="checkbox"
                      checked={evPrecondition}
                      onChange={(e) => setEvPrecondition(e.target.checked)}
                      className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span>Fast-charge power priority (+$2.50)</span>
                  </label>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div className="lg:col-span-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-sm font-semibold text-light-on-surface-variant uppercase">
                    Selected Bay
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeSelectedBayIds([])}
                    className="text-body-sm font-semibold text-light-primary hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedBays.map((b) => (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded border border-light-outline-variant bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm"
                    >
                      <span>BAY {b.id}</span>
                      <button
                        type="button"
                        aria-label={`Remove BAY ${b.id}`}
                        onClick={() =>
                          onChangeSelectedBayIds(selectedBayIds.filter((id) => id !== b.id))
                        }
                        className="inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-high p-0.5 text-light-on-secondary-container"
                      >
                        <span className="material-symbols-outlined text-body-sm">close</span>
                      </button>
                    </span>
                  ))}
                </div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Level {selectedLevel} · {arrivalTime}–{endTime} ({durationHours}h)
                  {fleetDiscount > 0 ? ` · -$${fleetDiscount.toFixed(2)} Fleet` : ''}
                </p>
              </div>

              <div className="lg:col-span-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-body-sm font-semibold text-light-on-surface">
                    License plate
                  </span>
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    required
                    placeholder="CA-7TRK92"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md uppercase placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <div className="lg:col-span-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-body-sm font-semibold text-light-on-surface">
                    Pass recipient email
                  </span>
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none"
                    >
                      mail
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      inputMode="email"
                      className="w-full pl-10 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                </label>
              </div>

              <div className="lg:col-span-3 flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-body-sm text-light-on-surface-variant">Total</span>
                  <span className="font-mono text-headline-md text-light-primary tabular-nums">
                    ${total.toFixed(2)}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    qr_code_2
                  </span>
                  <span>
                    {submitting
                      ? 'Issuing Pass...'
                      : selectedBays.length === 1
                        ? `Reserve Bay ${selectedBays[0].id}`
                        : `Reserve ${selectedBays.length} Bays`}
                  </span>
                </button>
              </div>
            </div>

            {submitError && (
              <p className="text-body-sm text-light-error bg-light-error-container px-3 py-2 rounded">
                {submitError}
              </p>
            )}
          </form>
        )}
      </section>
    </div>
  );
}
