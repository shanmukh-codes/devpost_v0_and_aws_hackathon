# Tech Stack & Architecture Document

## 1. Architecture Overview: The "Zero Stack"
The application is built entirely on serverless and managed infrastructure, adhering strictly to the "Hack the Zero Stack" requirements. 

*   **Frontend & API Layer:** Vercel (Next.js App Router)
*   **Database Layer:** AWS Databases (DynamoDB, Aurora DSQL, Aurora PostgreSQL)

There is no traditional EC2 or Dockerized backend server. All backend logic is handled via Next.js Serverless API routes running on Vercel.

## 2. Frontend Technologies
*   **Framework:** Next.js 14+ (App Router)
*   **UI Scaffolding:** Vercel v0 (for rapid generation of complex enterprise dashboard layouts).
*   **Styling:** TailwindCSS (for utility-first, rapid styling) and `lucide-react` for iconography.
*   **Data Visualization:** 
    *   `recharts` for financial charts (bar charts, line graphs for risk trends).
    *   `mapbox-gl` (or similar) for the interactive global supplier map.
*   **Authentication:** NextAuth.js (for secure, multi-tenant B2B login sessions).

## 3. Backend Technologies (Next.js API)
*   **Runtime:** Node.js on Vercel Serverless Functions.
*   **ORM / Query Builder:** **Drizzle ORM**. 
    *   *Why Drizzle over Prisma?* This project requires highly complex SQL (Recursive CTEs for graph traversal and PostGIS functions for geospatial matching). Prisma struggles with these edge cases, whereas Drizzle allows us to write near-raw SQL while maintaining type safety.
*   **Event Scheduling:** Vercel Cron Jobs (to periodically trigger the ingestion of real-world disaster events).

## 4. The Three-Database Strategy (AWS)
The core technical achievement of this project is the deliberate use of three distinct AWS databases, each chosen for its specific architectural strength.

### Database 1: Amazon DynamoDB (The Ingestion Engine)
*   **Role:** High-speed event ingestion.
*   **Why:** When scraping real-time disaster APIs, we need a database that can handle massive write-throughput without locking. DynamoDB's Single-Table Design is perfect for storing unstructured or semi-structured event payloads as they happen.

### Database 2: Amazon Aurora DSQL (The Distributed Ledger)
*   **Role:** Multi-region, active-active global supplier registry.
*   **Why:** DSQL is used to store the core entities (Tenants, Users, Suppliers, Components). It guarantees that a procurement manager in Singapore and a CFO in New York are seeing the exact same supplier graph with zero replication lag, utilizing Optimistic Concurrency Control (OCC).

### Database 3: Amazon Aurora PostgreSQL (The Analytical Engine)
*   **Role:** Financial modeling and geospatial matching.
*   **Why:** Once an event is ingested, we must calculate the financial blast radius. This requires **Recursive Common Table Expressions (CTEs)** to traverse the Bill of Materials, and **PostGIS** to match disaster coordinates to supplier coordinates. Only a robust relational database like PostgreSQL can handle this analytical depth. We will also use **Row-Level Security (RLS)** to enforce strict B2B multi-tenant data isolation.

## 5. The Golden Path Data Flow (Event to Dashboard)
1.  **Ingest:** A Vercel Cron Job hits the GDACS API every 5 minutes. It finds a new earthquake in Japan and writes the raw JSON payload to **DynamoDB**.
2.  **Trigger:** A DynamoDB Stream (via AWS EventBridge Pipes) immediately triggers our Next.js API route: `POST /api/events/process`.
3.  **Match:** The Next.js API takes the earthquake coordinates and queries **Aurora PostgreSQL** (PostGIS) to find all suppliers within a 100km radius.
4.  **Traverse:** For the affected suppliers, the API runs a Recursive CTE in **Aurora PostgreSQL** to traverse the Bill of Materials (Supplier -> Component -> Product).
5.  **Calculate & Save:** The query calculates the total Revenue at Risk and saves the result to the `disruption_impacts` table.
6.  **Notify:** The CFO's Vercel frontend dashboard refreshes, displaying the new financial impact on the screen.
