import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import { bays, lprEvents, passes, users, vehicles } from './schema.ts';

type LevelKey = 'B1' | 'P1' | 'P2';
type BookingMode = 'driver' | 'fleet';

interface SeedBay {
  levelKey: LevelKey;
  bayCode: string;
  wing: 'north' | 'south';
  bayType: 'standard' | 'ev' | 'ada' | 'fleet';
  status: 'open' | 'held' | 'occupied';
  hourlyRate: number;
  chargerKw: number | null;
  untilTime: string | null;
  holdReason: string | null;
  assignedPlate: string | null;
}

const SEED_BAYS: SeedBay[] = [
  // Level B1 (24 bays: 14 open, 10 used)
  { levelKey: 'B1', bayCode: 'A01', wing: 'north', bayType: 'ada', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'A02', wing: 'north', bayType: 'ada', status: 'occupied', hourlyRate: 3.0, chargerKw: null, untilTime: '16:30', holdReason: null, assignedPlate: 'CA-2ADA19' },
  { levelKey: 'B1', bayCode: 'A03', wing: 'north', bayType: 'ev', status: 'occupied', hourlyRate: 4.5, chargerKw: 150, untilTime: '16:30', holdReason: null, assignedPlate: 'EV-902KLA' },
  { levelKey: 'B1', bayCode: 'A04', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.5, chargerKw: 150, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'A05', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.5, chargerKw: 150, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'A06', wing: 'north', bayType: 'standard', status: 'held', hourlyRate: 3.5, chargerKw: null, untilTime: '14:15', holdReason: 'VIP Hold', assignedPlate: null },
  { levelKey: 'B1', bayCode: 'B01', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'B02', wing: 'north', bayType: 'standard', status: 'occupied', hourlyRate: 3.5, chargerKw: null, untilTime: '18:00', holdReason: null, assignedPlate: 'CA-7TRK92' },
  { levelKey: 'B1', bayCode: 'B03', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'B04', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.5, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'B05', wing: 'north', bayType: 'standard', status: 'occupied', hourlyRate: 3.5, chargerKw: null, untilTime: '17:15', holdReason: null, assignedPlate: 'CA-8BVD44' },
  { levelKey: 'B1', bayCode: 'B06', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'C01', wing: 'south', bayType: 'fleet', status: 'open', hourlyRate: 5.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'C02', wing: 'south', bayType: 'fleet', status: 'open', hourlyRate: 5.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'C03', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.5, chargerKw: null, untilTime: '16:00', holdReason: null, assignedPlate: 'CA-5HJP21' },
  { levelKey: 'B1', bayCode: 'C04', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'C05', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.5, chargerKw: null, untilTime: '19:00', holdReason: null, assignedPlate: 'CA-1RQT73' },
  { levelKey: 'B1', bayCode: 'C06', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'D01', wing: 'south', bayType: 'fleet', status: 'held', hourlyRate: 5.5, chargerKw: null, untilTime: '14:20', holdReason: 'Courier Staging', assignedPlate: null },
  { levelKey: 'B1', bayCode: 'D02', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'D03', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.5, chargerKw: null, untilTime: '15:30', holdReason: null, assignedPlate: 'NV-6WLM08' },
  { levelKey: 'B1', bayCode: 'D04', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'B1', bayCode: 'D05', wing: 'south', bayType: 'ev', status: 'occupied', hourlyRate: 4.5, chargerKw: 50, untilTime: '17:45', holdReason: null, assignedPlate: 'EV-412ZXP' },
  { levelKey: 'B1', bayCode: 'D06', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.5, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },

  // Level P1 (24 bays: 17 open, 7 used)
  { levelKey: 'P1', bayCode: 'A01', wing: 'north', bayType: 'ada', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'A02', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'A03', wing: 'north', bayType: 'standard', status: 'occupied', hourlyRate: 3.25, chargerKw: null, untilTime: '17:00', holdReason: null, assignedPlate: 'CA-9PLM31' },
  { levelKey: 'P1', bayCode: 'A04', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.25, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'A05', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.25, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'A06', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'B01', wing: 'north', bayType: 'standard', status: 'occupied', hourlyRate: 3.25, chargerKw: null, untilTime: '18:30', holdReason: null, assignedPlate: 'CA-3KRT55' },
  { levelKey: 'P1', bayCode: 'B02', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'B03', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'B04', wing: 'north', bayType: 'standard', status: 'held', hourlyRate: 3.25, chargerKw: null, untilTime: '14:15', holdReason: 'Maintenance', assignedPlate: null },
  { levelKey: 'P1', bayCode: 'B05', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'B06', wing: 'north', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'C01', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'C02', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.25, chargerKw: null, untilTime: '16:15', holdReason: null, assignedPlate: 'CA-6VND14' },
  { levelKey: 'P1', bayCode: 'C03', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'C04', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'C05', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.25, chargerKw: null, untilTime: '17:30', holdReason: null, assignedPlate: 'OR-8TGB90' },
  { levelKey: 'P1', bayCode: 'C06', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'D01', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'D02', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'D03', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.25, chargerKw: null, untilTime: '18:00', holdReason: null, assignedPlate: 'CA-4YHN62' },
  { levelKey: 'P1', bayCode: 'D04', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'D05', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.25, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P1', bayCode: 'D06', wing: 'south', bayType: 'standard', status: 'held', hourlyRate: 3.25, chargerKw: null, untilTime: '14:30', holdReason: 'Inspection', assignedPlate: null },

  // Level P2 (24 bays: 19 open, 5 used)
  { levelKey: 'P2', bayCode: 'A01', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.0, chargerKw: 150, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'A02', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.0, chargerKw: 150, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'A03', wing: 'north', bayType: 'ev', status: 'occupied', hourlyRate: 4.0, chargerKw: 150, untilTime: '16:45', holdReason: null, assignedPlate: 'EV-118PRK' },
  { levelKey: 'P2', bayCode: 'A04', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.0, chargerKw: 150, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'A05', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.0, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'A06', wing: 'north', bayType: 'ev', status: 'open', hourlyRate: 4.0, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'B01', wing: 'north', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'B02', wing: 'north', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: 50, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'B03', wing: 'north', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'B04', wing: 'north', bayType: 'fleet', status: 'occupied', hourlyRate: 5.0, chargerKw: null, untilTime: '19:00', holdReason: null, assignedPlate: 'FLT-204' },
  { levelKey: 'P2', bayCode: 'B05', wing: 'north', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'B06', wing: 'north', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'C01', wing: 'south', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'C02', wing: 'south', bayType: 'fleet', status: 'open', hourlyRate: 5.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'C03', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'C04', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.0, chargerKw: null, untilTime: '17:00', holdReason: null, assignedPlate: 'CA-7UJM88' },
  { levelKey: 'P2', bayCode: 'C05', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'C06', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'D01', wing: 'south', bayType: 'ada', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'D02', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'D03', wing: 'south', bayType: 'standard', status: 'occupied', hourlyRate: 3.0, chargerKw: null, untilTime: '15:15', holdReason: null, assignedPlate: 'CA-2QWE11' },
  { levelKey: 'P2', bayCode: 'D04', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
  { levelKey: 'P2', bayCode: 'D05', wing: 'south', bayType: 'standard', status: 'held', hourlyRate: 3.0, chargerKw: null, untilTime: '14:20', holdReason: 'Reserved Fleet', assignedPlate: null },
  { levelKey: 'P2', bayCode: 'D06', wing: 'south', bayType: 'standard', status: 'open', hourlyRate: 3.0, chargerKw: null, untilTime: null, holdReason: null, assignedPlate: null },
];

const LEVEL_METADATA: Record<LevelKey, { tabLabel: string; title: string; clearance: string }> = {
  B1: {
    tabLabel: 'Level B1 · Arrival',
    title: 'Level B1 — North & South Wings',
    clearance: 'CLEARANCE 2.4M',
  },
  P1: {
    tabLabel: 'Level P1 · Commuter',
    title: 'Level P1 — Commuter Deck',
    clearance: 'CLEARANCE 2.2M',
  },
  P2: {
    tabLabel: 'Level P2 · Fleet & EV',
    title: 'Level P2 — Fleet & EV Hub',
    clearance: 'CLEARANCE 3.1M',
  },
};

function computeEndTime(startStr: string, durationHours: number): string {
  const [hh, mm] = startStr.split(':').map(Number);
  const endHour = (hh + durationHours) % 24;
  return `${String(endHour).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function nowClock(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

export async function ensureGarageSeeded(userUid: string, userEmail: string) {
  try {
    const existingBays = await db.select({ id: bays.id }).from(bays).limit(1);
    if (existingBays.length === 0) {
      await db.insert(bays).values(SEED_BAYS).onConflictDoNothing();

      const nowMs = Date.now();
      await db
        .insert(passes)
        .values([
          {
            passCode: '#MP-4810',
            userUid,
            levelKey: 'B1',
            bayCodes: JSON.stringify(['B02']),
            bookingType: 'driver',
            plate: 'CA-7TRK92',
            email: userEmail,
            startTime: '14:00',
            endTime: '18:00',
            durationHours: 4,
            hourlyRate: 3.5,
            discountAmount: 0,
            totalAmount: 14.0,
            evPrecondition: false,
            expiresAt: new Date(nowMs + 13420 * 1000),
            status: 'ACTIVE',
          },
          {
            passCode: '#MP-4804',
            userUid,
            levelKey: 'P2',
            bayCodes: JSON.stringify(['B01', 'B02']),
            bookingType: 'fleet',
            plate: 'FLT-204',
            email: 'dispatch@civicfleet.org',
            startTime: '12:00',
            endTime: '20:00',
            durationHours: 8,
            hourlyRate: 8.5,
            discountAmount: 12.0,
            totalAmount: 68.0,
            evPrecondition: false,
            expiresAt: new Date(nowMs + 21450 * 1000),
            status: 'ACTIVE',
          },
          {
            passCode: '#MP-4791',
            userUid,
            levelKey: 'B1',
            bayCodes: JSON.stringify(['A03']),
            bookingType: 'driver',
            plate: 'EV-902KLA',
            email: userEmail,
            startTime: '13:30',
            endTime: '16:30',
            durationHours: 3,
            hourlyRate: 4.5,
            discountAmount: 0,
            totalAmount: 13.5,
            evPrecondition: true,
            expiresAt: new Date(nowMs + 7815 * 1000),
            status: 'ACTIVE',
          },
          {
            passCode: '#MP-4762',
            userUid,
            levelKey: 'P1',
            bayCodes: JSON.stringify(['C03']),
            bookingType: 'driver',
            plate: 'CA-4MNP18',
            email: userEmail,
            startTime: '10:30',
            endTime: '13:30',
            durationHours: 3,
            hourlyRate: 3.5,
            discountAmount: 0,
            totalAmount: 10.5,
            evPrecondition: false,
            expiresAt: new Date(nowMs - 3600 * 1000),
            status: 'EXITED',
          },
          {
            passCode: '#MP-4719',
            userUid,
            levelKey: 'B1',
            bayCodes: JSON.stringify(['A04']),
            bookingType: 'driver',
            plate: 'CA-7TRK92',
            email: userEmail,
            startTime: '08:00',
            endTime: '12:00',
            durationHours: 4,
            hourlyRate: 4.5,
            discountAmount: 0,
            totalAmount: 18.0,
            evPrecondition: true,
            expiresAt: new Date(nowMs - 7200 * 1000),
            status: 'EXITED',
          },
          {
            passCode: '#MP-4688',
            userUid,
            levelKey: 'P2',
            bayCodes: JSON.stringify(['B01', 'B02']),
            bookingType: 'fleet',
            plate: 'FLT-204',
            email: 'dispatch@civicfleet.org',
            startTime: '09:00',
            endTime: '17:00',
            durationHours: 8,
            hourlyRate: 8.5,
            discountAmount: 12.0,
            totalAmount: 68.0,
            evPrecondition: false,
            expiresAt: new Date(nowMs - 86400 * 1000),
            status: 'EXITED',
          },
        ])
        .onConflictDoNothing();

      await db.insert(lprEvents).values([
        {
          eventTime: '14:02:18',
          gateName: 'ENTRY A · CAM 01',
          plate: 'CA-7TRK92',
          bayRef: 'B1 · B02',
          action: 'Verified Pass #MP-4810',
          confidencePct: 99,
          revenueDelta: 0,
        },
        {
          eventTime: '13:58:41',
          gateName: 'ENTRY A · CAM 01',
          plate: 'EV-902KLA',
          bayRef: 'B1 · A03',
          action: 'Walk-in LPR Session',
          confidencePct: 98,
          revenueDelta: 10.5,
        },
        {
          eventTime: '13:51:09',
          gateName: 'EXIT B · CAM 02',
          plate: 'CA-4MNP18',
          bayRef: 'P1 · C03',
          action: 'Gate Cleared ($10.50)',
          confidencePct: 99,
          revenueDelta: 10.5,
        },
      ]);
    }

    const userVehicles = await db
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(eq(vehicles.userUid, userUid))
      .limit(1);

    if (userVehicles.length === 0) {
      await db
        .insert(vehicles)
        .values([
          {
            userUid,
            plate: 'CA-7TRK92',
            label: 'Primary Commuter',
            vehicleType: 'standard',
            evConnector: null,
            autoLprEnabled: true,
          },
          {
            userUid,
            plate: 'EV-902KLA',
            label: 'Civic EV Sedan',
            vehicleType: 'ev',
            evConnector: 'CCS2 150kW',
            autoLprEnabled: true,
          },
        ])
        .onConflictDoNothing();
    }
  } catch (error) {
    console.error('Failed to initialize garage seed state:', error);
    throw new Error('Failed to load garage data. Please try again later.', { cause: error });
  }
}

export async function getGarageSnapshot(userUid: string, userEmail: string) {
  try {
    await ensureGarageSeeded(userUid, userEmail);

    const [allBays, allPasses, recentEvents, userVehicles, userRow] = await Promise.all([
      db.select().from(bays).orderBy(asc(bays.levelKey), asc(bays.bayCode)),
      db.select().from(passes).orderBy(desc(passes.createdAt)),
      db.select().from(lprEvents).orderBy(desc(lprEvents.id)).limit(15),
      db.select().from(vehicles).where(eq(vehicles.userUid, userUid)).orderBy(asc(vehicles.id)),
      db.select().from(users).where(eq(users.uid, userUid)).limit(1),
    ]);

    const levelsMap = {
      B1: { key: 'B1' as LevelKey, ...LEVEL_METADATA.B1, bays: [] as unknown[] },
      P1: { key: 'P1' as LevelKey, ...LEVEL_METADATA.P1, bays: [] as unknown[] },
      P2: { key: 'P2' as LevelKey, ...LEVEL_METADATA.P2, bays: [] as unknown[] },
    };

    for (const row of allBays) {
      const key = row.levelKey as LevelKey;
      if (levelsMap[key]) {
        levelsMap[key].bays.push({
          id: row.bayCode,
          wing: row.wing,
          type: row.bayType,
          status: row.status,
          rate: row.hourlyRate,
          chargerKw: row.chargerKw,
          until: row.untilTime ?? undefined,
          holdReason: row.holdReason ?? undefined,
          assignedPlate: row.assignedPlate ?? undefined,
        });
      }
    }

    const totalCount = allBays.length || 72;
    const occupiedCount = allBays.filter((b) => b.status !== 'open').length;
    const occupancyRatio = occupiedCount / totalCount;
    const pricingMultiplier = occupancyRatio >= 0.7 ? 1.15 : occupancyRatio <= 0.25 ? 0.9 : 1.0;

    const nowMs = Date.now();
    const activePasses = allPasses
      .filter((p) => p.status === 'ACTIVE')
      .map((p) => ({
        id: p.passCode,
        level: p.levelKey as LevelKey,
        bays: JSON.parse(p.bayCodes) as string[],
        type: p.bookingType as BookingMode,
        plate: p.plate,
        email: p.email,
        startTime: p.startTime,
        endTime: p.endTime,
        durationHours: p.durationHours,
        hourlyRate: p.hourlyRate,
        discountAmount: p.discountAmount,
        total: p.totalAmount,
        evPrecondition: p.evPrecondition,
        remainingSec: Math.max(0, Math.floor((new Date(p.expiresAt).getTime() - nowMs) / 1000)),
      }));

    const completedSessions = allPasses
      .filter((p) => p.status !== 'ACTIVE')
      .slice(0, 12)
      .map((p) => ({
        id: p.passCode,
        level: p.levelKey as LevelKey,
        bays: JSON.parse(p.bayCodes) as string[],
        plate: p.plate,
        windowLabel: `${p.startTime}–${p.endTime} (${p.durationHours}h)`,
        status: p.status as 'EXITED' | 'RELEASED',
        total: p.totalAmount,
      }));

    const walkInRevenue = recentEvents.reduce((sum, ev) => sum + (ev.revenueDelta || 0), 263.5);

    return {
      levels: levelsMap,
      passes: activePasses,
      completedSessions,
      lprEvents: recentEvents.map((ev) => ({
        id: String(ev.id),
        time: ev.eventTime,
        gate: ev.gateName,
        plate: ev.plate,
        bay: ev.bayRef,
        action: ev.action,
        confidencePct: ev.confidencePct,
      })),
      vehicles: userVehicles.map((v) => ({
        id: v.id,
        plate: v.plate,
        label: v.label,
        vehicleType: v.vehicleType,
        evConnector: v.evConnector,
        autoLprEnabled: v.autoLprEnabled,
      })),
      pricingMultiplier,
      walkInRevenue,
      userProfile: userRow[0] ?? null,
    };
  } catch (error) {
    console.error('Error building garage snapshot:', error);
    throw new Error('Unable to load live garage state. Please try again.', { cause: error });
  }
}

export async function createReservation(params: {
  userUid: string;
  levelKey: LevelKey;
  bayCodes: string[];
  bookingType: BookingMode;
  plate: string;
  email: string;
  startTime: string;
  durationHours: number;
  evPrecondition: boolean;
}) {
  try {
    return await db.transaction(async (tx) => {
      const targetBays = await tx
        .select()
        .from(bays)
        .where(and(eq(bays.levelKey, params.levelKey), inArray(bays.bayCode, params.bayCodes)));

      if (targetBays.length !== params.bayCodes.length) {
        throw new Error('One or more selected bays were not found.');
      }

      const unavailable = targetBays.find((b) => b.status !== 'open');
      if (unavailable) {
        throw new Error(`Bay ${unavailable.bayCode} is no longer available.`);
      }

      const allBays = await tx.select({ status: bays.status }).from(bays);
      const occupiedCount = allBays.filter((b) => b.status !== 'open').length;
      const ratio = occupiedCount / (allBays.length || 72);
      const multiplier = ratio >= 0.7 ? 1.15 : ratio <= 0.25 ? 0.9 : 1.0;

      const endTime = computeEndTime(params.startTime, params.durationHours);
      const baseHourly = targetBays.reduce((sum, b) => sum + b.hourlyRate * multiplier, 0);
      const evFee = params.evPrecondition && targetBays.some((b) => b.bayType === 'ev') ? 2.5 : 0;
      const subtotal = Number((baseHourly * params.durationHours + evFee).toFixed(2));
      const discountAmount =
        params.bookingType === 'fleet' && targetBays.length >= 2
          ? Number((subtotal * 0.15).toFixed(2))
          : 0;
      const totalAmount = Number((subtotal - discountAmount).toFixed(2));
      const effectiveHourly = Number((totalAmount / params.durationHours).toFixed(2));

      const passCode = `#MP-${Math.floor(1000 + Math.random() * 9000)}`;
      const expiresAt = new Date(Date.now() + params.durationHours * 3600 * 1000);

      await tx
        .update(bays)
        .set({
          status: 'held',
          untilTime: endTime,
          holdReason: params.bookingType === 'fleet' ? 'Fleet Pass' : 'Reserved Pass',
          assignedPlate: params.plate,
          updatedAt: new Date(),
        })
        .where(and(eq(bays.levelKey, params.levelKey), inArray(bays.bayCode, params.bayCodes)));

      await tx.insert(passes).values({
        passCode,
        userUid: params.userUid,
        levelKey: params.levelKey,
        bayCodes: JSON.stringify(params.bayCodes),
        bookingType: params.bookingType,
        plate: params.plate,
        email: params.email,
        startTime: params.startTime,
        endTime,
        durationHours: params.durationHours,
        hourlyRate: effectiveHourly,
        discountAmount,
        totalAmount,
        evPrecondition: params.evPrecondition,
        expiresAt,
        status: 'ACTIVE',
      });

      await tx.insert(lprEvents).values({
        eventTime: nowClock(),
        gateName: 'RESERVE API',
        plate: params.plate,
        bayRef: `${params.levelKey} · ${params.bayCodes.join(', ')}`,
        action: `Issued Pass ${passCode}`,
        confidencePct: 100,
        revenueDelta: 0,
      });

      return {
        id: passCode,
        level: params.levelKey,
        bays: params.bayCodes,
        endTime,
        plate: params.plate,
        total: totalAmount,
      };
    });
  } catch (error) {
    console.error('Reservation failed:', error);
    if (error instanceof Error && (error.message.includes('available') || error.message.includes('found'))) {
      throw error;
    }
    throw new Error('Could not complete bay reservation. Please try again.', { cause: error });
  }
}

export async function extendActivePass(passCode: string) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(passes)
        .where(and(eq(passes.passCode, passCode), eq(passes.status, 'ACTIVE')))
        .limit(1);

      const pass = existing[0];
      if (!pass) {
        throw new Error('Active pass not found.');
      }

      const nextDuration = pass.durationHours + 1;
      const nextEnd = computeEndTime(pass.startTime, nextDuration);
      const nextTotal = Number((pass.totalAmount + pass.hourlyRate).toFixed(2));
      const nextExpiresAt = new Date(new Date(pass.expiresAt).getTime() + 3600 * 1000);
      const bayCodes = JSON.parse(pass.bayCodes) as string[];

      await tx
        .update(passes)
        .set({
          durationHours: nextDuration,
          endTime: nextEnd,
          totalAmount: nextTotal,
          expiresAt: nextExpiresAt,
        })
        .where(eq(passes.id, pass.id));

      await tx
        .update(bays)
        .set({
          untilTime: nextEnd,
          updatedAt: new Date(),
        })
        .where(and(eq(bays.levelKey, pass.levelKey), inArray(bays.bayCode, bayCodes)));

      await tx.insert(lprEvents).values({
        eventTime: nowClock(),
        gateName: 'RESERVE API',
        plate: pass.plate,
        bayRef: `${pass.levelKey} · ${bayCodes.join(', ')}`,
        action: `Extended ${pass.passCode} (+1 hr)`,
        confidencePct: 100,
        revenueDelta: 0,
      });
    });
  } catch (error) {
    console.error('Pass extension failed:', error);
    throw new Error('Unable to extend pass duration.', { cause: error });
  }
}

export async function releaseActivePass(passCode: string) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(passes)
        .where(and(eq(passes.passCode, passCode), eq(passes.status, 'ACTIVE')))
        .limit(1);

      const pass = existing[0];
      if (!pass) {
        throw new Error('Active pass not found.');
      }

      const bayCodes = JSON.parse(pass.bayCodes) as string[];

      await tx
        .update(passes)
        .set({ status: 'RELEASED' })
        .where(eq(passes.id, pass.id));

      await tx
        .update(bays)
        .set({
          status: 'open',
          untilTime: null,
          holdReason: null,
          assignedPlate: null,
          updatedAt: new Date(),
        })
        .where(and(eq(bays.levelKey, pass.levelKey), inArray(bays.bayCode, bayCodes)));

      await tx.insert(lprEvents).values({
        eventTime: nowClock(),
        gateName: 'EXIT B · CAM 02',
        plate: pass.plate,
        bayRef: `${pass.levelKey} · ${bayCodes.join(', ')}`,
        action: `Pass ${pass.passCode} Released`,
        confidencePct: 99,
        revenueDelta: 0,
      });
    });
  } catch (error) {
    console.error('Pass release failed:', error);
    throw new Error('Unable to release parking bay.', { cause: error });
  }
}

export async function verifyPassAtLprGate(passCode: string) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(passes)
        .where(and(eq(passes.passCode, passCode), eq(passes.status, 'ACTIVE')))
        .limit(1);

      const pass = existing[0];
      if (!pass) {
        throw new Error('Active pass not found.');
      }

      const bayCodes = JSON.parse(pass.bayCodes) as string[];

      await tx
        .update(bays)
        .set({
          status: 'occupied',
          assignedPlate: pass.plate,
          holdReason: null,
          updatedAt: new Date(),
        })
        .where(and(eq(bays.levelKey, pass.levelKey), inArray(bays.bayCode, bayCodes)));

      await tx.insert(lprEvents).values({
        eventTime: nowClock(),
        gateName: 'ENTRY A · CAM 01',
        plate: pass.plate,
        bayRef: `${pass.levelKey} · ${bayCodes.join(', ')}`,
        action: `Verified Pass ${pass.passCode}`,
        confidencePct: 99,
        revenueDelta: 0,
      });
    });
  } catch (error) {
    console.error('LPR pass check failed:', error);
    throw new Error('Unable to verify pass at LPR gate.', { cause: error });
  }
}

export async function simulateLprGateEvent(
  direction: 'entry' | 'exit',
  preferredLevel: LevelKey = 'B1'
) {
  try {
    return await db.transaction(async (tx) => {
      if (direction === 'entry') {
        const allOpen = await tx
          .select()
          .from(bays)
          .where(eq(bays.status, 'open'))
          .orderBy(asc(bays.levelKey), asc(bays.bayCode));

        const chosen =
          allOpen.find((b) => b.levelKey === preferredLevel) ?? allOpen[0];
        if (!chosen) {
          throw new Error('Garage is currently at 100% capacity.');
        }

        const plates = ['CA-9XLP41', 'EV-310MNR', 'TX-882KLP', 'WA-519BZT'];
        const plate = plates[Math.floor(Math.random() * plates.length)];

        await tx
          .update(bays)
          .set({
            status: 'occupied',
            untilTime: '18:30',
            assignedPlate: plate,
            updatedAt: new Date(),
          })
          .where(eq(bays.id, chosen.id));

        await tx.insert(lprEvents).values({
          eventTime: nowClock(),
          gateName: 'ENTRY A · CAM 01',
          plate,
          bayRef: `${chosen.levelKey} · ${chosen.bayCode}`,
          action: 'Walk-in LPR Session',
          confidencePct: 97 + Math.floor(Math.random() * 3),
          revenueDelta: 10.5,
        });
      } else {
        const occupied = await tx
          .select()
          .from(bays)
          .where(eq(bays.status, 'occupied'))
          .orderBy(asc(bays.updatedAt))
          .limit(1);

        const target = occupied[0];
        if (!target) {
          throw new Error('No occupied bays available to clear.');
        }

        const plate = target.assignedPlate ?? 'CA-4MNP18';

        await tx
          .update(bays)
          .set({
            status: 'open',
            untilTime: null,
            assignedPlate: null,
            holdReason: null,
            updatedAt: new Date(),
          })
          .where(eq(bays.id, target.id));

        await tx.insert(lprEvents).values({
          eventTime: nowClock(),
          gateName: 'EXIT B · CAM 02',
          plate,
          bayRef: `${target.levelKey} · ${target.bayCode}`,
          action: 'Gate Cleared ($10.50)',
          confidencePct: 99,
          revenueDelta: 10.5,
        });
      }
    });
  } catch (error) {
    console.error('LPR gate simulation failed:', error);
    if (error instanceof Error && (error.message.includes('capacity') || error.message.includes('occupied'))) {
      throw error;
    }
    throw new Error('Unable to record gate simulation.', { cause: error });
  }
}

export async function toggleBayHold(levelKey: LevelKey, bayCode: string, holdReason?: string) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(bays)
        .where(and(eq(bays.levelKey, levelKey), eq(bays.bayCode, bayCode)))
        .limit(1);

      const bay = existing[0];
      if (!bay) {
        throw new Error('Bay not found.');
      }

      const nextStatus = bay.status === 'open' ? 'held' : 'open';
      const nextUntil = nextStatus === 'held' ? 'MAINT' : null;
      const nextReason = nextStatus === 'held' ? holdReason || 'Attendant Hold' : null;

      await tx
        .update(bays)
        .set({
          status: nextStatus,
          untilTime: nextUntil,
          holdReason: nextReason,
          assignedPlate: null,
          updatedAt: new Date(),
        })
        .where(eq(bays.id, bay.id));

      await tx.insert(lprEvents).values({
        eventTime: nowClock(),
        gateName: 'OVERRIDE CONSOLE',
        plate: 'ATTENDANT',
        bayRef: `${levelKey} · ${bayCode}`,
        action: nextStatus === 'held' ? `Placed ${nextReason}` : 'Released Hold',
        confidencePct: 100,
        revenueDelta: 0,
      });
    });
  } catch (error) {
    console.error('Bay override toggle failed:', error);
    throw new Error('Unable to update bay status.', { cause: error });
  }
}

export async function addUserVehicle(params: {
  userUid: string;
  plate: string;
  label: string;
  vehicleType: 'standard' | 'ev' | 'ada' | 'fleet';
  evConnector?: string | null;
  autoLprEnabled: boolean;
}) {
  try {
    const inserted = await db
      .insert(vehicles)
      .values({
        userUid: params.userUid,
        plate: params.plate.trim().toUpperCase(),
        label: params.label.trim(),
        vehicleType: params.vehicleType,
        evConnector: params.evConnector ? params.evConnector.trim() : null,
        autoLprEnabled: params.autoLprEnabled,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to add vehicle:', error);
    throw new Error('Unable to register vehicle. Ensure license plate is unique.', { cause: error });
  }
}

export async function toggleVehicleLpr(vehicleId: number, userUid: string) {
  try {
    const existing = await db
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userUid, userUid)))
      .limit(1);

    if (!existing[0]) {
      throw new Error('Vehicle not found.');
    }

    const updated = await db
      .update(vehicles)
      .set({ autoLprEnabled: !existing[0].autoLprEnabled })
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userUid, userUid)))
      .returning();

    return updated[0];
  } catch (error) {
    console.error('Failed to toggle vehicle LPR:', error);
    throw new Error('Unable to update vehicle settings.', { cause: error });
  }
}

export async function deleteUserVehicle(vehicleId: number, userUid: string) {
  try {
    await db
      .delete(vehicles)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userUid, userUid)));
  } catch (error) {
    console.error('Failed to delete vehicle:', error);
    throw new Error('Unable to remove vehicle.', { cause: error });
  }
}
