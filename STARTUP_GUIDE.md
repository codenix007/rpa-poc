# Startup Guide — Detailed Setup

## Architecture

```
┌──────────────────────────────────────┐
│  React Frontend (Port 5173)          │
│  White theme, top header navigation  │
│  Vite + TypeScript + React Router    │
└──────────────┬───────────────────────┘
               │ Axios REST calls
┌──────────────▼───────────────────────┐
│  Spring Boot API (Port 8080)         │
│  Java 17 + JPA + Hibernate           │
└──────────────┬───────────────────────┘
               │ JDBC
┌──────────────▼───────────────────────┐
│  Oracle Database (Port 1521)         │
│  Free Edition in Docker              │
└──────────────────────────────────────┘
```

---

## 1. Oracle Database

### Start with Docker

```bash
docker compose -f docker-compose.db.yml up -d
# Wait 2-3 minutes, then check:
docker logs -f resourcealloc-oracle
# Wait for "DATABASE IS READY TO USE!"
```

### Create Schema

```bash
# Create user
echo "
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
" | docker exec -i resourcealloc-oracle sqlplus -S sys/oracle123@//localhost:1521/FREEPDB1 as sysdba

# Run schema + seed
docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

### Verify

```bash
echo "SELECT COUNT(*) FROM projects;" | docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1
# Should return 4
```

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| DB_HOST | localhost | Oracle host |
| DB_PORT | 1521 | Oracle port |
| DB_SERVICE | FREEPDB1 | Service name |
| DB_USER | RESOURCE_ALLOC | Schema user |
| DB_PASSWORD | alloc123 | Password |

---

## 2. Spring Boot API

### Prerequisites
- Java 17+ (`java -version`)
- Maven 3.6+ (`mvn -version`)

### Run

```bash
cd packages/resourcealloc-api
mvn clean spring-boot:run
```

### Verify

```bash
curl http://localhost:8080/api/projects | python3 -m json.tool
# Swagger: http://localhost:8080/swagger-ui.html
```

### API Project Structure

```
src/main/java/com/resourcealloc/
├── ResourceAllocApplication.java
├── config/WebConfig.java                    CORS config
├── controller/
│   ├── ProjectController.java               /api/projects
│   ├── ResourceController.java              /api/resources
│   ├── HourlyRateController.java            /api/hourly-rates
│   └── AllocationController.java            /api/allocations
├── service/
│   ├── ProjectService.java                  CRUD + validation
│   ├── ResourceService.java                 CRUD + soft-delete
│   ├── HourlyRateService.java               CRUD + soft-delete
│   └── AllocationService.java               CRUD + capacity validation
├── repository/
│   ├── ProjectRepository.java
│   ├── ResourceRepository.java
│   ├── HourlyRateRepository.java
│   └── AllocationRepository.java            Custom JPQL for capacity
├── entity/
│   ├── Project.java
│   ├── Resource.java
│   ├── HourlyRate.java
│   ├── Allocation.java                      OneToMany → AllocationMonth
│   └── AllocationMonth.java                 Per-month fraction (0–1)
├── dto/
│   ├── ProjectDTO.java
│   ├── ResourceDTO.java
│   ├── HourlyRateDTO.java
│   ├── AllocationDTO.java                   Includes computed costs
│   └── CapacityDTO.java
└── exception/
    ├── GlobalExceptionHandler.java
    ├── ResourceNotFoundException.java
    ├── AllocationExceededException.java
    └── DuplicateEntityException.java
```

---

## 3. React Frontend

### Prerequisites
- Node.js 18+ (`node -v`)

### Run

```bash
cd packages/resourcealloc-web
npm install
npm run dev
# Open http://localhost:5173
```

### Frontend Architecture

Decoupled modular architecture — every component is standalone and reusable.

```
src/
├── components/              12 independent reusable components
│   ├── PageHeader/          Header with back button + action slot
│   ├── StatCard/            Dashboard metric card
│   ├── DataTable/           Generic typed table (Column<T> interface)
│   ├── FormField/           Label + input wrapper, ReadonlyField
│   ├── FormActions/         Submit/Cancel bar
│   ├── GridLayout/          Grid2, Grid3, Grid4
│   ├── MonthGrid/           12-month input with capacity validation
│   ├── CostPreview/         Monthly + yearly cost breakdown
│   ├── StatusBadge/         Colored status pill
│   ├── ProgressBar/         Horizontal bar
│   ├── EmptyState/          Empty state + ErrorBanner
│   └── Layout/              Top header navigation bar
│
├── modules/                 7 feature modules (self-contained pages)
│   ├── dashboard/           DashboardPage
│   ├── allocations/list/    AllocationsListPage
│   ├── allocations/form/    AllocationFormPage (with inline validation)
│   ├── capacity/            CapacityPage
│   ├── funding/             FundingPage
│   ├── projects/list/       ProjectsListPage
│   ├── projects/form/       ProjectFormPage
│   ├── projects/detail/     ProjectDetailPage (budget + resources)
│   ├── resources/list/      ResourcesListPage
│   ├── resources/form/      ResourceFormPage
│   └── rates/               RatesPage
│
├── api/index.ts             Axios client (projectApi, resourceApi, rateApi, allocApi)
├── types/index.ts           DTOs, constants, ProjectFunding type
├── utils/index.ts           fmt, fmtShort, statusClr, capClr, budgetClr
├── hooks/index.ts           useFetch<T>
├── routes/index.tsx         14 routes
├── styles/global.css        White theme CSS
├── App.tsx                  BrowserRouter → Layout → AppRoutes
└── main.tsx                 ReactDOM entry
```

### Key Frontend Behaviors

**Allocation Form Validation:**
- Selecting a resource fetches all their existing allocations
- Available capacity shown below each month input
- Exceeded months get red border + warning banner
- Submit button disabled until all months pass validation
- Already-allocated projects disabled in dropdown (new allocations only)
- Resource change resets project selection and fractions

**Project Detail Page (`/projects/:id`):**
- Budget summary cards with inline editor
- Progress bar for budget utilization
- Monthly cost breakdown bar
- Full resource table with monthly fractions + totals row
- Individual resource cost cards with % of project spend

**Funding Page (`/funding`):**
- Budget vs allocation table for all projects
- Status: On Track / At Risk / Over Budget
- Inline budget editor per project
- Totals row

---

## 4. Docker Compose (All Services)

```bash
# Full stack
docker compose up --build

# Production (nginx for frontend)
docker compose -f docker-compose.prod.yml up --build
```

---

## Frontend Environment

File: `packages/resourcealloc-web/.env`

```
VITE_API_BASE_URL=http://localhost:8080/api
```

Vite dev server also proxies `/api` to `localhost:8080` via `vite.config.ts`.
