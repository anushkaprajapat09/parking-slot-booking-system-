import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  addUserVehicle,
  createReservation,
  deleteUserVehicle,
  extendActivePass,
  getGarageSnapshot,
  releaseActivePass,
  simulateLprGateEvent,
  toggleBayHold,
  toggleVehicleLpr,
  verifyPassAtLprGate,
} from './src/db/garageRepository.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const reserveSchema = z.object({
  levelKey: z.enum(['B1', 'P1', 'P2']),
  bayCodes: z.array(z.string().min(2).max(6)).min(1).max(12),
  bookingType: z.enum(['driver', 'fleet']),
  plate: z.string().trim().min(2).max(16),
  email: z.string().trim().email(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationHours: z.number().int().min(1).max(24),
  evPrecondition: z.boolean().optional().default(false),
});

const simulateGateSchema = z.object({
  direction: z.enum(['entry', 'exit']).default('entry'),
  preferredLevel: z.enum(['B1', 'P1', 'P2']).default('B1'),
});

const toggleHoldSchema = z.object({
  levelKey: z.enum(['B1', 'P1', 'P2']),
  bayCode: z.string().trim().min(2).max(6),
  holdReason: z.string().trim().max(40).optional(),
});

const createVehicleSchema = z.object({
  plate: z.string().trim().min(2).max(16),
  label: z.string().trim().min(2).max(40),
  vehicleType: z.enum(['standard', 'ev', 'ada', 'fleet']),
  evConnector: z.string().trim().max(30).nullable().optional(),
  autoLprEnabled: z.boolean().default(true),
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/garage', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? `${uid}@metropark.local`;
    const snapshot = await getGarageSnapshot(uid, email);
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load garage state';
    res.status(500).json({ error: message });
  }
});

app.post('/api/reservations', requireAuth, async (req: AuthRequest, res) => {
  const parsed = reserveSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid reservation request.' });
    return;
  }

  try {
    const confirmed = await createReservation({
      userUid: req.user!.uid,
      levelKey: parsed.data.levelKey,
      bayCodes: parsed.data.bayCodes,
      bookingType: parsed.data.bookingType,
      plate: parsed.data.plate.toUpperCase(),
      email: parsed.data.email,
      startTime: parsed.data.startTime,
      durationHours: parsed.data.durationHours,
      evPrecondition: parsed.data.evPrecondition,
    });
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? parsed.data.email
    );
    res.status(201).json({ confirmed, snapshot });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create reservation';
    res.status(400).json({ error: message });
  }
});

app.post('/api/passes/:passCode/extend', requireAuth, async (req: AuthRequest, res) => {
  const passCode = decodeURIComponent(String(req.params.passCode || ''));
  if (!passCode) {
    res.status(400).json({ error: 'Pass ID is required.' });
    return;
  }

  try {
    await extendActivePass(passCode);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to extend pass';
    res.status(400).json({ error: message });
  }
});

app.post('/api/passes/:passCode/release', requireAuth, async (req: AuthRequest, res) => {
  const passCode = decodeURIComponent(String(req.params.passCode || ''));
  if (!passCode) {
    res.status(400).json({ error: 'Pass ID is required.' });
    return;
  }

  try {
    await releaseActivePass(passCode);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to release pass';
    res.status(400).json({ error: message });
  }
});

app.post('/api/passes/:passCode/verify-gate', requireAuth, async (req: AuthRequest, res) => {
  const passCode = decodeURIComponent(String(req.params.passCode || ''));
  if (!passCode) {
    res.status(400).json({ error: 'Pass ID is required.' });
    return;
  }

  try {
    await verifyPassAtLprGate(passCode);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to verify gate pass';
    res.status(400).json({ error: message });
  }
});

app.post('/api/gates/simulate', requireAuth, async (req: AuthRequest, res) => {
  const parsed = simulateGateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid gate simulation payload.' });
    return;
  }

  try {
    await simulateLprGateEvent(parsed.data.direction, parsed.data.preferredLevel);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gate simulation failed';
    res.status(400).json({ error: message });
  }
});

app.post('/api/bays/override', requireAuth, async (req: AuthRequest, res) => {
  const parsed = toggleHoldSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid bay override payload.' });
    return;
  }

  try {
    await toggleBayHold(parsed.data.levelKey, parsed.data.bayCode, parsed.data.holdReason);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Override failed';
    res.status(400).json({ error: message });
  }
});

app.post('/api/vehicles', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createVehicleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid vehicle details.' });
    return;
  }

  try {
    await addUserVehicle({
      userUid: req.user!.uid,
      plate: parsed.data.plate,
      label: parsed.data.label,
      vehicleType: parsed.data.vehicleType,
      evConnector: parsed.data.evConnector ?? null,
      autoLprEnabled: parsed.data.autoLprEnabled,
    });
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.status(201).json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to register vehicle';
    res.status(400).json({ error: message });
  }
});

app.patch('/api/vehicles/:id/lpr', requireAuth, async (req: AuthRequest, res) => {
  const vehicleId = Number(req.params.id);
  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    res.status(400).json({ error: 'Invalid vehicle ID.' });
    return;
  }

  try {
    await toggleVehicleLpr(vehicleId, req.user!.uid);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update vehicle';
    res.status(400).json({ error: message });
  }
});

app.delete('/api/vehicles/:id', requireAuth, async (req: AuthRequest, res) => {
  const vehicleId = Number(req.params.id);
  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    res.status(400).json({ error: 'Invalid vehicle ID.' });
    return;
  }

  try {
    await deleteUserVehicle(vehicleId, req.user!.uid);
    const snapshot = await getGarageSnapshot(
      req.user!.uid,
      req.user!.email ?? `${req.user!.uid}@metropark.local`
    );
    res.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete vehicle';
    res.status(400).json({ error: message });
  }
});

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MetroPark server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
