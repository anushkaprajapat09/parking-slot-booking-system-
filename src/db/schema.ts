import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('driver'),
  defaultPlate: text('default_plate').notNull().default('CA-7TRK92'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .references(() => users.uid, { onDelete: 'cascade' })
    .notNull(),
  plate: text('plate').notNull().unique(),
  label: text('label').notNull(),
  vehicleType: text('vehicle_type').notNull().default('standard'),
  evConnector: text('ev_connector'),
  autoLprEnabled: boolean('auto_lpr_enabled').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bays = pgTable(
  'bays',
  {
    id: serial('id').primaryKey(),
    levelKey: text('level_key').notNull(),
    bayCode: text('bay_code').notNull(),
    wing: text('wing').notNull(),
    bayType: text('bay_type').notNull().default('standard'),
    status: text('status').notNull().default('open'),
    hourlyRate: doublePrecision('hourly_rate').notNull(),
    chargerKw: integer('charger_kw'),
    untilTime: text('until_time'),
    holdReason: text('hold_reason'),
    assignedPlate: text('assigned_plate'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('bays_level_code_idx').on(table.levelKey, table.bayCode)]
);

export const passes = pgTable('passes', {
  id: serial('id').primaryKey(),
  passCode: text('pass_code').notNull().unique(),
  userUid: text('user_uid').references(() => users.uid, { onDelete: 'set null' }),
  levelKey: text('level_key').notNull(),
  bayCodes: text('bay_codes').notNull(),
  bookingType: text('booking_type').notNull().default('driver'),
  plate: text('plate').notNull(),
  email: text('email').notNull(),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  durationHours: integer('duration_hours').notNull(),
  hourlyRate: doublePrecision('hourly_rate').notNull(),
  discountAmount: doublePrecision('discount_amount').notNull().default(0),
  totalAmount: doublePrecision('total_amount').notNull(),
  evPrecondition: boolean('ev_precondition').notNull().default(false),
  expiresAt: timestamp('expires_at').notNull(),
  status: text('status').notNull().default('ACTIVE'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lprEvents = pgTable('lpr_events', {
  id: serial('id').primaryKey(),
  eventTime: text('event_time').notNull(),
  gateName: text('gate_name').notNull(),
  plate: text('plate').notNull(),
  bayRef: text('bay_ref').notNull(),
  action: text('action').notNull(),
  confidencePct: integer('confidence_pct').notNull().default(99),
  revenueDelta: doublePrecision('revenue_delta').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  vehicles: many(vehicles),
  passes: many(passes),
}));

export const vehiclesRelations = relations(vehicles, ({ one }) => ({
  owner: one(users, {
    fields: [vehicles.userUid],
    references: [users.uid],
  }),
}));

export const passesRelations = relations(passes, ({ one }) => ({
  owner: one(users, {
    fields: [passes.userUid],
    references: [users.uid],
  }),
}));
