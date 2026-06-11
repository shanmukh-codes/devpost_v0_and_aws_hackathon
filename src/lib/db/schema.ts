import { pgTable, serial, text, integer, timestamp, uuid, decimal } from 'drizzle-orm/pg-core';

// -------------------------------------------------------------
// AURORA DSQL: Global Structural Registry
// -------------------------------------------------------------
export const corporateTenants = pgTable('corporate_tenants', {
  id: uuid('id').defaultRandom().primaryKey(),
  companyName: text('company_name').notNull(),
  industry: text('industry').notNull(),
  annualRevenue: decimal('annual_revenue', { precision: 15, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const organizationMembers = pgTable('organization_members', {
  organizationId: uuid('organization_id').references(() => corporateTenants.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  role: text('role').notNull(), // 'ADMIN', 'VIEWER'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// -------------------------------------------------------------
// AURORA POSTGRESQL: Analytical Engine (BOM & Suppliers)
// -------------------------------------------------------------
export const suppliers = pgTable('suppliers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  location: text('location').notNull(), // e.g. 'Taipei, Taiwan'
  riskScore: integer('risk_score').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  revenueAtRisk: decimal('revenue_at_risk', { precision: 15, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// The crucial table for our Recursive CTEs
export const bomEdges = pgTable('bom_edges', {
  id: serial('id').primaryKey(),
  parentId: uuid('parent_id').references(() => products.id), // Null if raw material
  childId: uuid('child_id').references(() => products.id),
  supplierId: uuid('supplier_id').references(() => suppliers.id),
  quantity: integer('quantity').notNull(),
});

export const riskEvents = pgTable('risk_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  location: text('location').notNull(),
  severity: text('severity').notNull(), // 'Critical', 'High', 'Medium', 'Low'
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  supplierId: uuid('supplier_id').references(() => suppliers.id),
});
