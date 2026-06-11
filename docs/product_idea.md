# Auraic Sentinel

### Real-Time Supply Chain Financial Risk Intelligence for CFOs

> _"See the break before it happens."_

---

## The One-Line Pitch

Auraic Sentinel monitors global disruptions in real time and tells CFOs exactly how much money they are about to lose — before it happens.

---

## Hackathon Details

| Field             | Value                                                          |
| ----------------- | -------------------------------------------------------------- |
| **Hackathon**     | H0: Hack the Zero Stack with Vercel v0 and AWS Databases       |
| **Track**         | Track 2 — Monetizable B2B App                                  |
| **Deadline**      | June 29, 2026 @ 5:00 PM                                        |
| **Prize Target**  | 1st Place B2B ($10,000 cash + $10,000 AWS credits)             |
| **Bonus Targets** | Best Technical Implementation + Most Impactful + Most Original |
| **Stack**         | Next.js on Vercel + DynamoDB + Aurora DSQL + Aurora PostgreSQL |

---

## The Problem

Every company that sources materials or products internationally is exposed to global supply chain risk. Typhoons, port strikes, trade tariffs, factory shutdowns, geopolitical tensions — these events happen constantly.

The problem is not awareness. Every CFO knows disruptions exist. The problem is that **nobody can answer the one question that actually matters in the moment:**

> _"What does this specific event cost my specific company — right now?"_

When a typhoon hits Taiwan today, a CFO finds out from a news alert. Then begins a painful, manual process:

- Pull up the supplier spreadsheet
- Figure out which suppliers are in the affected region
- Cross-reference which components those suppliers provide
- Find which products depend on those components
- Estimate the delay duration
- Calculate what that delay means for revenue and costs this quarter
- Evaluate whether alternative suppliers exist and what switching costs
  This process takes **days**. It involves five different tools, three different teams, and a mountain of spreadsheets. By the time the CFO has a number, the financial damage has already begun.

**This is the gap Auraic Sentinel fills.**

---

## The Solution

Auraic Sentinel is a B2B SaaS platform that does three things:

**1. Maps your supply chain.**
You tell Auraic Sentinel who your suppliers are, what they supply, and which of your products depend on which components. This creates a living supplier dependency graph — a complete picture of how your business connects to the world.

**2. Watches the world for you.**
Auraic Sentinel continuously monitors global events — weather disasters, port disruptions, geopolitical news, trade tariff changes, shipping lane closures, labor strikes. It ingests thousands of data points every hour from real-time public and commercial data feeds.

**3. Tells you exactly what it costs.**
When a disruption occurs, Auraic Sentinel automatically matches the event to your supplier graph, traces which components and products are affected, and calculates the precise financial impact on your specific company. Not an industry average. Not a generic risk score. A dollar figure.

> _"Port of Shanghai backlog — your estimated Q3 revenue impact: $4.2M. Rerouting via Singapore adds $340K. Switching to your backup supplier in Vietnam saves you $3.86M net."_

And then it lets you act on it — inside the same platform.

---

## Who This Is For

### Primary Buyer

**CFOs and Chief Risk Officers** at mid-size to enterprise companies with global supply chains.

These are people who:

- Are personally accountable when supply chain disruptions hit quarterly revenue
- Must explain financial impacts to boards and investors within hours
- Currently spend days pulling together information Auraic Sentinel delivers in seconds
- Will pay $299–$4,999/month without hesitation if the tool prevents one bad quarter

### Day-to-Day Users

- Procurement Directors managing supplier relationships
- Supply Chain Managers tracking component availability
- Financial Analysts building risk models

### Report Audience

- Board Risk Committees
- Investors and PE firms monitoring portfolio company exposure

### Ideal Customer Profile

- Mid-size to enterprise company
- $50M–$5B annual revenue
- 20–500 suppliers across multiple countries
- At least one product line dependent on international components
- Has experienced at least one supply chain disruption in the past 3 years

### Industries

- Electronics and technology manufacturing
- Fashion and apparel retail
- Automotive components
- Pharmaceutical and medical devices
- Consumer goods and FMCG
- Industrial equipment

---

## Core Features

### 1. Supplier Graph Builder

The foundation of everything. When a company joins Auraic Sentinel, they build their supplier dependency graph via:

- **CSV Import** — upload a spreadsheet of suppliers, components, products, and BOM relationships. Parsed, validated, and loaded into the platform in one operation. Import preview shown before commit.
- **Manual Entry** — add suppliers, components, and product dependencies through guided forms
  **What gets mapped:**
- **Suppliers** — name, country, coordinates, criticality tier (1–3), category, active/inactive status, primary vs. backup designation
- **Components** — SKU, unit cost, base lead time, category
- **Products** — name, quarterly revenue, gross margin percentage
- **Bill of Materials** — which components go into which products, units required per assembly, disruption criticality score (1–5)
- **Supplier-Component Matrix** — which supplier provides which component, allocation percentage, switching cost, replacement lead time
  Once mapped, Auraic Sentinel knows that Product A requires Component X from Supplier Y in Kaohsiung, Taiwan — and that Product A contributes $1.2M to quarterly revenue. That connection is what powers every downstream calculation.

---

### 2. Real-Time Global Event Monitoring

Auraic Sentinel runs a continuous background process ingesting data from:

- **Weather & Climate** — NOAA API, GDACS (Global Disaster Alert and Coordination System) for typhoons, floods, earthquakes, droughts
- **Maritime** — port congestion data, vessel delay feeds, harbor strike alerts
- **Geopolitical** — GDELT Project real-time global news event stream for sanctions, trade restrictions, conflict zones
- **Trade Policy** — tariff change feeds, import/export restriction alerts
- **Labor** — factory shutdown alerts, industrial action notices
  Every event is tagged with:
- Geographic coordinates and impact radius (km)
- Event type (weather / port / geopolitical / tariff / labor)
- Severity level (watch / warning / critical)
- Expected duration
- Source and source URL
  Events flow into DynamoDB continuously. Most are irrelevant to any given company. The intelligence is in the matching.

A **Simulate Disruption** button lets users trigger a realistic seeded event for demo purposes — ensuring the demo flow never depends on a live external API.

---

### 3. Risk-to-Finance Translation Engine

This is the heart of Auraic Sentinel. This is what no other tool does.

**When a disruption event arrives:**

1. System checks whether the event's geographic coordinates overlap with any of the company's supplier locations (within the event's impact radius)
2. Identifies matched suppliers by distance and confidence score
3. Traverses the supplier-component matrix to find every component those suppliers provide
4. Traverses the bill of materials to find every product depending on those components
5. Calculates delivery delay probability based on event severity and supplier criticality
6. Applies deterministic financial formulas to compute impact
   **Financial formulas:**

```
Revenue at Risk =
  product_quarterly_revenue
  × allocation_percentage
  × severity_factor
  × delay_factor

COGS Increase =
  (backup_unit_cost - primary_unit_cost) × monthly_volume
  + switching_cost
  + reroute_logistics_cost (if applicable)

Cash Flow Impact =
  Revenue at Risk + COGS Increase

Delay Factor = min(expected_duration_days / 90, 1)

Severity Factors:
  low      → 0.10
  medium   → 0.25
  high     → 0.55
  critical → 0.85
```

**The output is not a risk score. It is a dollar figure:**

- Revenue at risk this quarter ($)
- COGS increase ($)
- Cash flow impact ($)
- Estimated delay in days
- Confidence score
- Full calculation trace (auditable, judge-friendly)
  Every number is computed deterministically from real data. No AI-generated figures. No estimates pulled from thin air.

---

### 4. What-If Mitigation Sandbox

Once a CFO sees the impact figure, they need to decide what to do. Auraic Sentinel lets them simulate mitigation options before committing.

**Three scenario types:**

**Supplier Switch**
Move a percentage of component sourcing to a backup supplier.

- Input: switch percentage, target backup supplier
- Output: revised revenue at risk, revised COGS (including switching cost and lead time delta), net savings
  **Safety Stock Increase**
  Buffer critical components with additional inventory.
- Input: buffer weeks
- Output: reduction in delay exposure, inventory carrying cost added
  **Reroute / Expedite**
  Use alternative logistics routes or expedited shipping.
- Input: revised expected duration, one-time logistics cost
- Output: revised revenue at risk, net cost vs. savings
  Each scenario shows side-by-side:
- Baseline impact vs. mitigated impact
- Cost to execute the mitigation
- Net savings
- Confidence score
  When the CFO decides, they click **Authorize** — the scenario is recorded, the supplier graph updates, and the decision is logged in the audit trail.

---

### 5. Executive Dashboard

The main interface for daily use. Contains:

**KPI Cards (top of page)**

- Total Cash at Risk this quarter ($)
- Active disruption events count
- Affected suppliers count
- Estimated mitigation savings available ($)
  **Global Supplier Map**
  Interactive world map (Mapbox GL JS) showing:
- Every supplier as a node, colored by risk level (green / amber / red)
- Dependency lines connecting suppliers to components to products
- Active event overlays with impact radius circles
- Click any supplier node to open the supplier detail drawer
  **Cash-at-Risk Trend Chart**
  Time-series line chart showing total revenue at risk over the current quarter. Updates as new events arrive and are resolved.

**Risk Concentration Heatmap**
Geographic concentration of supplier dependencies. Surfaces visibility like: _"42% of your critical components are sourced within 300km of the Taiwan Strait."_ Most companies have never seen this before.

**Live Risk Feed Panel**
Real-time stream of incoming disruption events, filtered to only show events relevant to the company's supplier graph. Noise-free — only what matters to this specific company.

**Top Impacted Products Table**
Ranked list of products by current revenue at risk, updated in real time.

---

### 6. Impact Analysis Detail

For each disruption event, a dedicated page showing:

- Event details (type, location, severity, expected duration)
- Matched suppliers and match confidence scores
- Affected components and products
- Full financial impact breakdown
- Line-item view: per-supplier, per-component, per-product exposure
- Complete calculation trace — every input and formula visible
- Link to open the Mitigation Sandbox for this event
  The calculation trace is specifically designed to be shown to judges during the demo. It proves the numbers come from real database queries, not mock data.

---

### 7. Board-Ready Reports

Auraic Sentinel generates executive-grade PDF reports for board and investor presentations.

**Report contents:**

- Executive summary narrative (AI-generated from deterministic calculation outputs — Amazon Bedrock via AWS SDK)
- Cash-at-risk summary with quarter-over-quarter comparison
- Top 10 suppliers by risk exposure
- Top affected product lines
- Mitigation actions taken and net savings achieved
- Geographic concentration analysis
- Confidence and methodology disclaimer
  **Important:** The AI generates prose from the computed numbers. It never invents figures. The database generates the numbers. The AI writes the sentences around them. Clean separation.

---

### 8. Multi-Tenant Access & Security

- Secure session-based authentication (NextAuth)
- Dynamic tenant context set per session — tenant ID is never hardcoded
- PostgreSQL Row-Level Security enforces data isolation at the database level
- Company A cannot access Company B's data under any circumstances
- Role-based access:
  - **Owner/Admin** — full access, import data, invite users, run simulations
  - **Analyst** — run impact and scenario calculations, view all data
  - **Viewer** — read-only access to dashboards and reports
- Full audit log of every import, simulation, calculation, scenario save, and report generation

---

## Technical Architecture

### The Three-Database Strategy

Three AWS databases, each doing what it does best. This is the core engineering decision.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Vercel / Next.js Frontend                             │
│         Executive Dashboard · Supplier Graph · What-If Sandbox              │
│         Live Risk Feed · Impact Analysis · Board Reports                    │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                        Vercel Edge API Routes
                                   │
          ┌────────────────────────┼──────────────────────┐
          ▼                        ▼                       ▼
  [ DynamoDB ]           [ Aurora DSQL ]         [ Aurora PostgreSQL ]
  Event Ingestion        Global Asset Ledger      Analytical Engine
  ───────────────        ───────────────────      ──────────────────────
  • Weather alerts       • Supplier graph         • Financial models
  • Port disruptions     • Component catalog      • Recursive CTE impact
  • GDELT news feed      • Multi-tenant accounts  • RLS tenant isolation
  • Active event cache   • Multi-region sync      • Mitigation scenarios
  • Notification queue   • Geo-risk projections   • Reports & audit logs
  • TTL auto-expiry      • Zero replication lag   • Cash-at-risk trends
          │                        │                       │
          └────────────────────────┼───────────────────────┘
                                   │
                    Event Processing Bridge
          DynamoDB Stream → API Route → Geo Match →
          Aurora DSQL traversal → PostgreSQL calculation →
          WebSocket push to dashboard
```

---

### Why Each Database

**Amazon DynamoDB — High-Speed Event Ingestion**

Supply chain monitoring requires ingesting thousands of global events per minute — weather alerts, port status changes, news feeds, shipping telemetry. DynamoDB's single-digit millisecond write throughput at any scale makes it the only correct choice for this event ingestion layer. No relational structure is needed at ingestion time. Speed and volume are the requirements.

Single-Table Design with GSI indexes for efficient querying by region, event type, and severity. TTL auto-expires old raw events after 90 days.

**Amazon Aurora DSQL — Global Distributed Asset Ledger**

A procurement manager in Singapore and a CFO in New York must read and write the same supplier graph with zero inconsistency. Aurora DSQL's active-active multi-region architecture with Optimistic Concurrency Control (OCC) is the architecturally correct choice for globally-shared structural data that must stay consistent across regions.

Known constraint: Aurora DSQL does not support foreign key constraints. All referential integrity is enforced at the application layer in Next.js API routes. This is a deliberate and understood architectural trade-off.

**Amazon Aurora PostgreSQL — Analytical Compute Engine**

Once risk events are mapped onto the supplier graph, financial impact calculation requires recursive Common Table Expressions (CTEs) to traverse multi-level BOM hierarchies, window functions for time-series revenue projections, and complex multi-dimensional aggregations. Aurora PostgreSQL handles this analytical depth correctly. Aurora DSQL is optimized for transactional writes and does not support these heavy analytical extensions.

PostgreSQL Row-Level Security (RLS) policies enforce complete tenant data isolation at the database level — not the application level.

---

### Event Processing Bridge

The pipeline that connects all three databases in real time:

```
New event lands in DynamoDB
        ↓
DynamoDB Stream fires
        ↓
Next.js API Route: /api/events/process
        ↓
Geospatial match: does event coordinates + radius
overlap with any supplier locations in Aurora DSQL?
        ↓
      Yes → fetch affected supplier IDs
      No  → discard event (not relevant to this tenant)
        ↓
Pass supplier IDs to Aurora PostgreSQL
        ↓
Recursive CTE traverses BOM graph
Financial impact calculated
Result stored in disruption_impacts table
        ↓
WebSocket push → dashboard updates live
CFO sees dollar figure in real time
```

---

### Frontend Stack

| Component         | Technology               |
| ----------------- | ------------------------ |
| Framework         | Next.js 14 App Router    |
| Deployment        | Vercel (Edge Runtime)    |
| UI Components     | shadcn/ui + Tailwind CSS |
| Map               | Mapbox GL JS             |
| Charts            | Recharts                 |
| Real-time         | WebSockets via Next.js   |
| Auth              | NextAuth v5              |
| Schema validation | Zod                      |
| ORM               | Drizzle ORM              |
| PDF generation    | jsPDF                    |
| CSV parsing       | PapaParse                |
| AI narratives     | Amazon Bedrock (Claude 3)|

---

## Data Model

### Aurora DSQL — Global Structural Registry

```sql
corporate_tenants     id, company_name, industry, annual_revenue, created_at
users                 id, email, name, password_hash, created_at
organization_members  organization_id, user_id, role, created_at
invitations           id, organization_id, email, role, token_hash, expires_at

global_suppliers      id, tenant_id, name, tier, country, latitude, longitude,
                      criticality, status, category

components_catalog    id, tenant_id, sku, name, unit_cost, lead_time_days, category

supplier_components   id, tenant_id, supplier_id, component_id,
                      allocation_percentage, is_primary, switching_cost,
                      replacement_lead_time_days

-- Note: No foreign key constraints (Aurora DSQL limitation)
-- Referential integrity enforced at application layer
-- All PKs use random UUIDs to eliminate distributed write hotspots
```

### Aurora PostgreSQL — Financial & Analytical Engine

```sql
tenant_products          id, tenant_id, name, sku,
                         quarterly_revenue, gross_margin_percentage

bill_of_materials        id, tenant_id, product_id, component_id,
                         quantity_per_unit, disruption_criticality_score

disruption_matches       id, tenant_id, event_id, supplier_id,
                         match_distance_km, match_confidence, created_at

impact_assessments       id, tenant_id, event_id, title, severity,
                         revenue_at_risk, cogs_increase, cash_flow_impact,
                         delay_days, confidence, created_at

impact_assessment_items  id, assessment_id, supplier_id, component_id,
                         product_id, revenue_at_risk, cogs_increase, delay_days

mitigation_scenarios     id, tenant_id, assessment_id, name, type,
                         input_json, revenue_at_risk_after,
                         cost_to_execute, net_savings, created_at

reports                  id, tenant_id, assessment_id, title,
                         narrative, created_at

audit_logs               id, tenant_id, user_id, action,
                         entity_type, entity_id, metadata_json, created_at

risk_trends              id, tenant_id, fiscal_quarter, cash_at_risk,
                         events_count, mitigations_applied, recorded_at

-- RLS policies on all tenant-scoped tables
-- Tenant ID set dynamically per session: SET LOCAL app.current_tenant_id = ?
-- Never hardcoded
```

### DynamoDB — Single-Table Event Design

```
Table: auraic_sentinel_disruption_events

PK:  REGION#{country_iso}          e.g. REGION#TW
SK:  TS#{iso_timestamp}#TYPE#{type} e.g. TS#2026-06-15T08:30:00Z#TYPE#WEATHER

Attributes:
  event_id, event_type, title, description, source, source_url
  country, region, latitude, longitude, radius_km
  severity, started_at, expected_duration_days
  normalized_status, processed (Boolean), ttl

GSI-1: event_type + started_at  (query by event type)
GSI-2: severity + started_at    (query by severity level)

TTL: auto-expire raw events after 90 days
DynamoDB Streams: enabled (triggers event processing bridge)
```

---

## The Core Financial Calculation

```sql
-- Set tenant context dynamically (never hardcoded)
SET LOCAL app.current_tenant_id = current_setting('session.tenant_id');

-- Recursive CTE: calculate financial blast radius for a disrupted component
WITH RECURSIVE dependency_blast_radius AS (

    -- Anchor: products directly dependent on the disrupted component
    SELECT
        bom.product_id,
        bom.component_id,
        bom.disruption_criticality_score,
        bom.quantity_per_unit,
        prod.product_name,
        prod.quarterly_revenue,
        prod.gross_margin_percentage,
        1 AS depth
    FROM bill_of_materials bom
    JOIN tenant_products prod ON bom.product_id = prod.id
    WHERE bom.component_id = $1  -- disrupted component UUID
      AND bom.tenant_id = current_setting('app.current_tenant_id')::UUID

    UNION ALL

    -- Recursive: handle multi-level assembly hierarchies (depth guard at 5)
    SELECT
        bom2.product_id,
        bom2.component_id,
        bom2.disruption_criticality_score,
        bom2.quantity_per_unit,
        prod2.product_name,
        prod2.quarterly_revenue,
        prod2.gross_margin_percentage,
        dbr.depth + 1
    FROM bill_of_materials bom2
    JOIN tenant_products prod2 ON bom2.product_id = prod2.id
    JOIN dependency_blast_radius dbr
        ON bom2.component_id = dbr.product_id
    WHERE dbr.depth < 5
)

SELECT
    product_id,
    product_name,
    SUM(quarterly_revenue)           AS revenue_at_risk,
    SUM(quarterly_revenue
        * gross_margin_percentage
        / 100)                       AS margin_at_risk,
    MAX(disruption_criticality_score) AS peak_vulnerability,
    COUNT(DISTINCT component_id)     AS affected_component_count
FROM dependency_blast_radius
GROUP BY product_id, product_name
ORDER BY revenue_at_risk DESC;
```

---

## Demo Seed Dataset

**Fictional company: Northstar Electronics**

| Field          | Value                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| Industry       | Electronics Manufacturing                                                               |
| Annual Revenue | $380M                                                                                   |
| Products       | Smart Home Hub, Industrial Sensor Gateway, Wearable Health Band, EV Charging Controller |

**Supplier Network:**

| Supplier                | Location          | Tier | Components                     |
| ----------------------- | ----------------- | ---- | ------------------------------ |
| TaiwanSemi Corp         | Kaohsiung, Taiwan | 1    | Microprocessors, Display units |
| Shenzhen PCB Co         | Shenzhen, China   | 1    | PCB assemblies                 |
| Vietnam Circuit Ltd     | Ho Chi Minh City  | 1    | Backup PCB assemblies          |
| Malaysia Sensors        | Penang, Malaysia  | 2    | MEMS sensors                   |
| Japan Battery Materials | Osaka, Japan      | 2    | Lithium cells                  |
| Singapore Logistics Hub | Singapore         | 3    | Distribution                   |

**Seed Disruption Events:**

| Event              | Location      | Severity | Demo Impact              |
| ------------------ | ------------- | -------- | ------------------------ |
| Typhoon Mawar      | Taiwan Strait | Critical | $4.2M Q3 revenue at risk |
| Port Backlog       | Shanghai      | High     | $1.8M COGS increase      |
| Electronics Tariff | China imports | High     | $2.1M cost exposure      |
| Labor Strike       | Shenzhen      | Medium   | $890K delay exposure     |

**Demo headline numbers:**

- "$4.2M Q3 revenue at risk"
- "Backup supplier scenario saves $3.86M net"
- "Rerouting via Singapore adds $340K but reduces delay by 18 days"

---

## Demo Video Script (3 Minutes)

**0:00–0:30 — The Hook**
_"Meet Sarah, CFO of Northstar Electronics. She just got a news alert — Typhoon Mawar is approaching Taiwan. She has suppliers there. She has no idea what it means for this quarter's numbers. She opens Auraic Sentinel."_

**0:30–1:30 — The Live Walkthrough**

- Show the global supply map — supplier nodes across Asia, dependency connections visible
- A typhoon event arrives in the live risk feed — DynamoDB ingestion visible
- Event processing bridge runs — Aurora DSQL traverses the supplier graph
- Aurora PostgreSQL calculates the blast radius
- Dashboard updates live: **"$4.2M Q3 Revenue at Risk — 3 suppliers affected, 2 product lines impacted"**
  **1:30–2:15 — The Mitigation Sandbox**
- Sarah opens the What-If Sandbox
- Slides 30% of microchip sourcing to the Vietnam backup supplier
- Financial impact recalculates instantly: drops from $4.2M to $1.2M
- Net savings: $3.0M. Cost to execute: $340K.
- She clicks Authorize — supplier graph updates live across the distributed ledger
  **2:15–3:00 — The Architecture & Close**
- Pull up architecture diagram
- 30-second explanation: DynamoDB ingests → Aurora DSQL traverses → PostgreSQL calculates → dashboard updates
- Generate board report: one click, PDF ready for tomorrow's board meeting
- _"Auraic Sentinel turns global chaos into a number your board can act on."_

---

## Monetization

| Plan           | Price        | Suppliers | Users     | Features                                      |
| -------------- | ------------ | --------- | --------- | --------------------------------------------- |
| **Starter**    | $299/month   | 50        | 1         | Dashboard, alerts, basic reports              |
| **Growth**     | $999/month   | 200       | 5         | + Simulation sandbox, API access              |
| **Enterprise** | $4,999/month | Unlimited | Unlimited | + SSO, custom integrations, dedicated support |

**The ROI argument:** A single supply chain disruption typically costs a mid-size manufacturer $1M–$10M. Auraic Sentinel at $999/month costs $12,000/year. One better decision per year = 100x ROI minimum. This is not a nice-to-have. It is supply chain insurance with a dashboard.

**The data moat:** Historical disruption impact records accumulate over time. The longer a company uses Auraic Sentinel, the more accurate its predictions become. Switching means losing years of institutional supply chain intelligence — creating strong natural retention.

**Secondary revenue:** White-label licensing to risk consultancies and insurance underwriters pricing supply chain disruption policies.

---

## Why This Wins

### Judging Criteria Breakdown

**Technological Implementation**
Three AWS databases used correctly and deliberately — each for a different performance profile. DynamoDB for high-throughput event ingestion. Aurora DSQL for globally distributed supplier graph consistency. Aurora PostgreSQL for recursive financial computation and RLS tenant isolation. The event processing bridge connecting all three is explicitly architected. No mock data anywhere — every figure computed from real database queries.

**Design**
The interface maps directly to the underlying architecture. The live risk feed panel = DynamoDB. The global supply graph = Aurora DSQL. The financial impact charts = Aurora PostgreSQL. Frontend and backend designed together, not bolted on. Dense, executive-grade UI that feels boardroom-ready.

**Impact**
$184 billion annual problem. Clear target user with personal financial accountability. Obvious SaaS pricing. The demo moment — a typhoon hits, a CFO sees "$4.2M at risk" in seconds — is immediately understandable to any business audience. The judges are AWS database architects who work with enterprise companies. They know this problem firsthand.

**Originality**
Most submissions will be AI chat wrappers or CRUD dashboards. Auraic Sentinel is a data platform where the AWS database architecture is the product itself. Remove the databases and the product ceases to exist. That distinction is what judges at this specific hackathon will remember.

---

## Competitive Landscape

| Tool                 | What It Does                  | What It Misses                                       |
| -------------------- | ----------------------------- | ---------------------------------------------------- |
| Resilinc, Everstream | Supply chain risk monitoring  | No company-specific financial impact calculation     |
| SAP, Oracle SCM      | Deep ERP supply chain modules | Months to implement, no real-time impact modeling    |
| Bloomberg Terminal   | Macro-level data platform     | Not designed for per-company supply chain financials |
| Spreadsheets         | Manual risk tracking          | Days to produce a number, not seconds                |

**The gap nobody fills:** Take a company's specific supplier graph, match it against a real-time global event, traverse the bill of materials, and output a dollar figure in seconds.

That is Auraic Sentinel.

---

## Submission Checklist

- [ ] Live Vercel project URL
- [ ] Vercel Team ID
- [ ] Text description of features and functionality
- [ ] 3-minute demo video (YouTube)
- [ ] AWS databases used: DynamoDB + Aurora DSQL + Aurora PostgreSQL
- [ ] Architecture diagram (all three DBs with their roles labeled)
- [ ] Screenshot: Vercel Storage Configuration showing AWS database connections
- [ ] Technical blog post on dev.to with #H0Hackathon (bonus points)

---

## The Core Insight

> _Risk without a dollar figure is just anxiety. Risk with a dollar figure is a decision._

Every other supply chain risk tool gives CFOs anxiety. They say "your supplier in Taiwan has a 7/10 risk score." That number means nothing. It does not say what to do. It does not say how much. It does not say what to tell the board.

Auraic Sentinel gives a decision. "$4.2M at risk. Mitigation option B costs $340K and saves $3.86M. Authorize?"

That is the product. That is why it exists. That is why people will pay for it.

---

_Auraic Sentinel — Final Product Idea Document_
_Version 3.0 | June 2026_
_Hackathon: H0: Hack the Zero Stack | Deadline: June 29, 2026 @ 5:00 PM_
