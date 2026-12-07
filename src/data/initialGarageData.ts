import type {
  CompletedSession,
  GarageLevel,
  LevelKey,
  LprEvent,
  ParkingPass,
} from '../types/parking';

export const INITIAL_LEVELS: Record<LevelKey, GarageLevel> = {
  B1: {
    key: 'B1',
    tabLabel: 'Level B1 · Arrival',
    title: 'Level B1 — North & South Wings',
    clearance: 'CLEARANCE 2.4M',
    bays: [
      { id: 'A01', wing: 'north', type: 'ada', status: 'open', rate: 3.0 },
      { id: 'A02', wing: 'north', type: 'ada', status: 'occupied', rate: 3.0, until: '16:30' },
      { id: 'A03', wing: 'north', type: 'ev', status: 'occupied', rate: 4.5, until: '16:30' },
      { id: 'A04', wing: 'north', type: 'ev', status: 'open', rate: 4.5 },
      { id: 'A05', wing: 'north', type: 'ev', status: 'open', rate: 4.5 },
      { id: 'A06', wing: 'north', type: 'standard', status: 'held', rate: 3.5, until: '14:15' },
      { id: 'B01', wing: 'north', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'B02', wing: 'north', type: 'standard', status: 'occupied', rate: 3.5, until: '18:00' },
      { id: 'B03', wing: 'north', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'B04', wing: 'north', type: 'ev', status: 'open', rate: 4.5 },
      { id: 'B05', wing: 'north', type: 'standard', status: 'occupied', rate: 3.5, until: '17:15' },
      { id: 'B06', wing: 'north', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'C01', wing: 'south', type: 'fleet', status: 'open', rate: 5.5 },
      { id: 'C02', wing: 'south', type: 'fleet', status: 'open', rate: 5.5 },
      { id: 'C03', wing: 'south', type: 'standard', status: 'occupied', rate: 3.5, until: '16:00' },
      { id: 'C04', wing: 'south', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'C05', wing: 'south', type: 'standard', status: 'occupied', rate: 3.5, until: '19:00' },
      { id: 'C06', wing: 'south', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'D01', wing: 'south', type: 'fleet', status: 'held', rate: 5.5, until: '14:20' },
      { id: 'D02', wing: 'south', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'D03', wing: 'south', type: 'standard', status: 'occupied', rate: 3.5, until: '15:30' },
      { id: 'D04', wing: 'south', type: 'standard', status: 'open', rate: 3.5 },
      { id: 'D05', wing: 'south', type: 'ev', status: 'occupied', rate: 4.5, until: '17:45' },
      { id: 'D06', wing: 'south', type: 'standard', status: 'open', rate: 3.5 },
    ],
  },
  P1: {
    key: 'P1',
    tabLabel: 'Level P1 · Commuter',
    title: 'Level P1 — Commuter Deck',
    clearance: 'CLEARANCE 2.2M',
    bays: [
      { id: 'A01', wing: 'north', type: 'ada', status: 'open', rate: 3.0 },
      { id: 'A02', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'A03', wing: 'north', type: 'standard', status: 'occupied', rate: 3.25, until: '17:00' },
      { id: 'A04', wing: 'north', type: 'ev', status: 'open', rate: 4.25 },
      { id: 'A05', wing: 'north', type: 'ev', status: 'open', rate: 4.25 },
      { id: 'A06', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'B01', wing: 'north', type: 'standard', status: 'occupied', rate: 3.25, until: '18:30' },
      { id: 'B02', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'B03', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'B04', wing: 'north', type: 'standard', status: 'held', rate: 3.25, until: '14:15' },
      { id: 'B05', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'B06', wing: 'north', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'C01', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'C02', wing: 'south', type: 'standard', status: 'occupied', rate: 3.25, until: '16:15' },
      { id: 'C03', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'C04', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'C05', wing: 'south', type: 'standard', status: 'occupied', rate: 3.25, until: '17:30' },
      { id: 'C06', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'D01', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'D02', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'D03', wing: 'south', type: 'standard', status: 'occupied', rate: 3.25, until: '18:00' },
      { id: 'D04', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'D05', wing: 'south', type: 'standard', status: 'open', rate: 3.25 },
      { id: 'D06', wing: 'south', type: 'standard', status: 'held', rate: 3.25, until: '14:30' },
    ],
  },
  P2: {
    key: 'P2',
    tabLabel: 'Level P2 · Fleet & EV',
    title: 'Level P2 — Fleet & EV Hub',
    clearance: 'CLEARANCE 3.1M',
    bays: [
      { id: 'A01', wing: 'north', type: 'ev', status: 'open', rate: 4.0 },
      { id: 'A02', wing: 'north', type: 'ev', status: 'open', rate: 4.0 },
      { id: 'A03', wing: 'north', type: 'ev', status: 'occupied', rate: 4.0, until: '16:45' },
      { id: 'A04', wing: 'north', type: 'ev', status: 'open', rate: 4.0 },
      { id: 'A05', wing: 'north', type: 'ev', status: 'open', rate: 4.0 },
      { id: 'A06', wing: 'north', type: 'ev', status: 'open', rate: 4.0 },
      { id: 'B01', wing: 'north', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'B02', wing: 'north', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'B03', wing: 'north', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'B04', wing: 'north', type: 'fleet', status: 'occupied', rate: 5.0, until: '19:00' },
      { id: 'B05', wing: 'north', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'B06', wing: 'north', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'C01', wing: 'south', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'C02', wing: 'south', type: 'fleet', status: 'open', rate: 5.0 },
      { id: 'C03', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
      { id: 'C04', wing: 'south', type: 'standard', status: 'occupied', rate: 3.0, until: '17:00' },
      { id: 'C05', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
      { id: 'C06', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
      { id: 'D01', wing: 'south', type: 'ada', status: 'open', rate: 3.0 },
      { id: 'D02', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
      { id: 'D03', wing: 'south', type: 'standard', status: 'occupied', rate: 3.0, until: '15:15' },
      { id: 'D04', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
      { id: 'D05', wing: 'south', type: 'standard', status: 'held', rate: 3.0, until: '14:20' },
      { id: 'D06', wing: 'south', type: 'standard', status: 'open', rate: 3.0 },
    ],
  },
};

export const INITIAL_PASSES: ParkingPass[] = [
  {
    id: '#MP-4810',
    level: 'B1',
    bays: ['B02'],
    type: 'driver',
    plate: 'CA-7TRK92',
    email: 'alex.chen@fleet.io',
    startTime: '14:00',
    endTime: '18:00',
    durationHours: 4,
    hourlyRate: 3.5,
    total: 14.0,
    remainingSec: 13420,
  },
  {
    id: '#MP-4804',
    level: 'P2',
    bays: ['B01', 'B02'],
    type: 'fleet',
    plate: 'FLT-204',
    email: 'dispatch@civicfleet.org',
    startTime: '12:00',
    endTime: '20:00',
    durationHours: 8,
    hourlyRate: 8.5,
    total: 68.0,
    remainingSec: 21450,
  },
  {
    id: '#MP-4791',
    level: 'B1',
    bays: ['A03'],
    type: 'driver',
    plate: 'EV-902KLA',
    email: 'm.rivera@civic.gov',
    startTime: '13:30',
    endTime: '16:30',
    durationHours: 3,
    hourlyRate: 4.5,
    total: 13.5,
    remainingSec: 7815,
  },
];

export const INITIAL_COMPLETED_SESSIONS: CompletedSession[] = [
  {
    id: '#MP-4762',
    level: 'P1',
    bays: ['C03'],
    plate: 'CA-4MNP18',
    windowLabel: '10:30–13:30 (3h)',
    status: 'EXITED',
    total: 10.5,
  },
  {
    id: '#MP-4719',
    level: 'B1',
    bays: ['A04'],
    plate: 'CA-7TRK92',
    windowLabel: '08:00–12:00 (4h)',
    status: 'EXITED',
    total: 18.0,
  },
  {
    id: '#MP-4688',
    level: 'P2',
    bays: ['B01', 'B02'],
    plate: 'FLT-204',
    windowLabel: '09:00–17:00 (8h)',
    status: 'EXITED',
    total: 68.0,
  },
];

export const INITIAL_LPR_EVENTS: LprEvent[] = [
  {
    id: 'lpr-1',
    time: '14:02:18',
    gate: 'ENTRY A · CAM 01',
    plate: 'CA-7TRK92',
    bay: 'B1 · B02',
    action: 'Verified Pass #MP-4810',
  },
  {
    id: 'lpr-2',
    time: '13:58:41',
    gate: 'ENTRY A · CAM 01',
    plate: 'EV-902KLA',
    bay: 'B1 · A03',
    action: 'Walk-in LPR Session',
  },
  {
    id: 'lpr-3',
    time: '13:51:09',
    gate: 'EXIT B · CAM 02',
    plate: 'CA-4MNP18',
    bay: 'P1 · C03',
    action: 'Gate Cleared ($10.50)',
  },
];

export function computeEndTime(startStr: string, durationHours: number): string {
  const [hh, mm] = startStr.split(':').map(Number);
  const endHour = (hh + durationHours) % 24;
  return `${String(endHour).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getBayTypeLabel(type: string): string {
  switch (type) {
    case 'ev':
      return 'EV Fast Charge';
    case 'ada':
      return 'ADA Accessible';
    case 'fleet':
      return 'Fleet / Oversize';
    default:
      return 'Standard';
  }
}
