export type AppView = 'map' | 'passes' | 'vehicles' | 'gates';

export type LevelKey = 'B1' | 'P1' | 'P2';

export type BayWing = 'north' | 'south';

export type BayType = 'standard' | 'ev' | 'ada' | 'fleet';

export type BayStatus = 'open' | 'held' | 'occupied';

export type BayFilter = 'all' | 'ev' | 'ada' | 'fleet';

export type BookingMode = 'driver' | 'fleet';

export type ConsoleMode = 'attendant' | 'fleet_ops';

export interface ParkingBay {
  id: string;
  wing: BayWing;
  type: BayType;
  status: BayStatus;
  rate: number;
  chargerKw?: number | null;
  until?: string;
  holdReason?: string;
  assignedPlate?: string;
}

export interface GarageLevel {
  key: LevelKey;
  tabLabel: string;
  title: string;
  clearance: string;
  bays: ParkingBay[];
}

export interface ParkingPass {
  id: string;
  level: LevelKey;
  bays: string[];
  type: BookingMode;
  plate: string;
  email: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  hourlyRate: number;
  discountAmount?: number;
  total: number;
  evPrecondition?: boolean;
  remainingSec: number;
}

export interface CompletedSession {
  id: string;
  level: LevelKey;
  bays: string[];
  plate: string;
  windowLabel: string;
  status: 'EXITED' | 'RELEASED';
  total: number;
}

export interface LprEvent {
  id: string;
  time: string;
  gate: string;
  plate: string;
  bay: string;
  action: string;
  confidencePct?: number;
}

export interface RegisteredVehicle {
  id: number;
  plate: string;
  label: string;
  vehicleType: BayType;
  evConnector: string | null;
  autoLprEnabled: boolean;
}

export interface GarageSnapshot {
  levels: Record<LevelKey, GarageLevel>;
  passes: ParkingPass[];
  completedSessions: CompletedSession[];
  lprEvents: LprEvent[];
  vehicles: RegisteredVehicle[];
  pricingMultiplier: number;
  walkInRevenue: number;
}
