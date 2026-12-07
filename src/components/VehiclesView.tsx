import { useState, type FormEvent } from 'react';
import { getBayTypeLabel } from '../data/initialGarageData';
import type { BayType, RegisteredVehicle } from '../types/parking';

interface VehiclesViewProps {
  vehicles: RegisteredVehicle[];
  onAddVehicle: (payload: {
    plate: string;
    label: string;
    vehicleType: BayType;
    evConnector: string | null;
    autoLprEnabled: boolean;
  }) => Promise<void>;
  onToggleVehicleLpr: (vehicleId: number) => Promise<void>;
  onDeleteVehicle: (vehicleId: number) => Promise<void>;
  onQuickBookVehicle: (vehicle: RegisteredVehicle) => void;
}

export function VehiclesView({
  vehicles,
  onAddVehicle,
  onToggleVehicleLpr,
  onDeleteVehicle,
  onQuickBookVehicle,
}: VehiclesViewProps) {
  const [plate, setPlate] = useState('');
  const [label, setLabel] = useState('');
  const [vehicleType, setVehicleType] = useState<BayType>('standard');
  const [evConnector, setEvConnector] = useState('CCS2 150kW');
  const [autoLprEnabled, setAutoLprEnabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !label.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onAddVehicle({
        plate: plate.trim().toUpperCase(),
        label: label.trim(),
        vehicleType,
        evConnector: vehicleType === 'ev' ? evConnector : null,
        autoLprEnabled,
      });
      setPlate('');
      setLabel('');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to register vehicle.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
            Vehicles &amp; LPR Whitelist
          </h1>
          <p className="text-body-md text-light-on-surface-variant mt-1 text-pretty">
            Register driver and fleet plates for automated Entry Gate A &amp; Exit Gate B barrier
            release.
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-4 py-2.5 flex items-center gap-4 shrink-0">
          <div className="flex flex-col">
            <span className="text-body-sm text-light-on-surface-variant">Registered plates</span>
            <span className="font-mono text-mono-md text-light-primary tabular-nums">
              {vehicles.length} VEHICLES
            </span>
          </div>
          <div className="h-8 w-px bg-light-outline-variant" />
          <div className="flex flex-col">
            <span className="text-body-sm text-light-on-surface-variant">Auto-LPR active</span>
            <span className="font-mono text-mono-md text-success tabular-nums">
              {vehicles.filter((v) => v.autoLprEnabled).length} ENABLED
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Register Vehicle Form */}
        <section
          aria-label="Register new vehicle"
          className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
        >
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Register Vehicle Plate
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-sm font-semibold text-light-on-surface">
                License plate
              </span>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                placeholder="CA-8EVR20"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md uppercase placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-sm font-semibold text-light-on-surface">
                Vehicle label
              </span>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Fleet Sprinter 09"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-sm font-semibold text-light-on-surface">
                Preferred bay class
              </span>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as BayType)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="standard">Standard Bay</option>
                <option value="ev">EV Fast Charge</option>
                <option value="ada">ADA Accessible</option>
                <option value="fleet">Fleet / Oversize</option>
              </select>
            </label>

            {vehicleType === 'ev' && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-body-sm font-semibold text-light-on-surface">
                  EV connector standard
                </span>
                <select
                  value={evConnector}
                  onChange={(e) => setEvConnector(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="CCS2 150kW">CCS2 · 150kW Fast</option>
                  <option value="NACS 150kW">NACS · 150kW Fast</option>
                  <option value="J1772 50kW">J1772 · 50kW Standard</option>
                </select>
              </label>
            )}

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoLprEnabled}
                onChange={(e) => setAutoLprEnabled(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="text-body-sm text-light-on-surface">
                Enable automated LPR barrier entry
              </span>
            </label>

            {errorMsg && (
              <p className="text-body-sm text-light-error bg-light-error-container px-3 py-2 rounded">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                directions_car
              </span>
              <span>{submitting ? 'Saving...' : 'Add Vehicle'}</span>
            </button>
          </form>
        </section>

        {/* Registered Vehicles List */}
        <section
          aria-label="Saved vehicles"
          className="lg:col-span-8 flex flex-col gap-4"
        >
          {vehicles.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-2">
              <span
                className="material-symbols-outlined text-display-lg text-light-on-surface-variant"
                aria-hidden="true"
              >
                directions_car
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                No vehicles registered yet
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                Add a vehicle plate on the left to enable 1-click bay booking and LPR gate entry.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicles.map((v) => (
                <article
                  key={v.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-headline-md text-light-on-surface">
                          {v.plate}
                        </span>
                        <span
                          className={`font-mono text-mono-sm px-2 py-0.5 rounded-sm ${
                            v.autoLprEnabled
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {v.autoLprEnabled ? 'LPR ON' : 'MANUAL'}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        {v.label}
                      </h3>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {getBayTypeLabel(v.vehicleType)}
                        {v.evConnector ? ` · ${v.evConnector}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => onQuickBookVehicle(v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-primary-container transition-colors duration-100 ease-out"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        bolt
                      </span>
                      <span>Book Bay</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleVehicleLpr(v.id)}
                        className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-100 ease-out"
                      >
                        {v.autoLprEnabled ? 'Pause LPR' : 'Enable LPR'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVehicle(v.id)}
                        className="px-3 py-1.5 rounded border border-light-error text-light-error bg-light-surface-container-lowest font-label text-body-sm font-semibold whitespace-nowrap hover:bg-light-error-container transition-colors duration-100 ease-out"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
