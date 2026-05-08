# Resource Allocation System

A full-stack **Resource Allocation Management System** with project funding tracking. Built with React 18, Spring Boot 3.2, and Oracle Database.

Managers can allocate resources to projects with monthly fractional allocations (0.0–1.0), enforce capacity limits (100% max), track hourly costs, and monitor project budgets with remaining balance.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Axios, React Router |
| Backend | Spring Boot 3.2.2, Java 17, Spring Data JPA, Lombok |
| Database | Oracle Database Free Edition |
| DevOps | Docker, Docker Compose |

---

## Project Structure

```
resource-allocation-system/
├── packages/
│   ├── resourcealloc-web/               ← React Frontend (white theme, top header nav)
│   │   └── src/
│   │       ├── components/              12 standalone reusable components
│   │       │   ├── PageHeader/          Standard page header with back button
│   │       │   ├── StatCard/            Clickable dashboard metric card
│   │       │   ├── DataTable/           Generic typed table component
│   │       │   ├── FormField/           Form label + input / ReadonlyField
│   │       │   ├── FormActions/         Submit/Cancel action bar
│   │       │   ├── GridLayout/          Grid2, Grid3, Grid4 wrappers
│   │       │   ├── MonthGrid/           12-month input grid with capacity validation
│   │       │   ├── CostPreview/         Monthly + yearly cost display
│   │       │   ├── StatusBadge/         Colored status pill
│   │       │   ├── ProgressBar/         Horizontal bar for capacity/funding
│   │       │   ├── EmptyState/          Empty state + ErrorBanner
│   │       │   └── Layout/             Top header navigation bar
│   │       ├── modules/                 7 self-contained feature modules
│   │       │   ├── dashboard/           Stats overview + recent allocations
│   │       │   ├── allocations/
│   │       │   │   ├── list/            Filterable allocations grid
│   │       │   │   └── form/            Full-page create/edit with:
│   │       │   │                        • Read-only project fields (SLT, dept, status)
│   │       │   │                        • Inline capacity validation per month
│   │       │   │                        • Already-allocated projects disabled
│   │       │   │                        • Live cost preview
│   │       │   ├── capacity/            Resource utilization heatmap
│   │       │   ├── funding/             Budget vs allocation summary
│   │       │   ├── projects/
│   │       │   │   ├── list/            Projects table (name links to detail)
│   │       │   │   ├── form/            Full-page create/edit
│   │       │   │   └── detail/          Project detail page with:
│   │       │   │                        • Budget summary (set/edit inline)
│   │       │   │                        • Monthly cost breakdown
│   │       │   │                        • All resources + costs on project
│   │       │   │                        • Individual resource cost cards
│   │       │   ├── resources/
│   │       │   │   ├── list/            Resources table with yearly costs
│   │       │   │   └── form/            Full-page create/edit
│   │       │   └── rates/               Rates table + inline add form
│   │       ├── api/index.ts             Axios API client
│   │       ├── types/index.ts           All DTOs + ProjectFunding type
│   │       ├── utils/index.ts           Currency formatters, color helpers
│   │       ├── hooks/index.ts           useFetch generic hook
│   │       ├── routes/index.tsx         14 page routes
│   │       ├── styles/global.css        White theme design system
│   │       ├── App.tsx                  Router → Layout → Routes
│   │       └── main.tsx                 Entry point
│   │
│   └── resourcealloc-api/               ← Spring Boot Backend
│       └── src/main/java/com/resourcealloc/
│           ├── controller/              4 REST controllers
│           ├── service/                 4 service classes with business logic
│           ├── repository/              4 JPA repositories
│           ├── entity/                  5 JPA entities
│           ├── dto/                     5 DTOs
│           ├── exception/               Global handler + 3 custom exceptions
│           └── config/                  CORS configuration
│
├── db/init/                             ← Oracle SQL
│   ├── 00_setup_user.sh                 Auto-creates DB user on first run
│   ├── 01_create_schema.sql             Tables, views, triggers, procedures
│   └── 02_seed_data.sql                 Sample data (4 projects, 5 resources, 11 rates)
│
├── docker-compose.yml                   All 3 services
├── docker-compose.db.yml                Database only
├── docker-compose.prod.yml              Production with nginx
├── Dockerfile / Dockerfile.prod         Frontend containers
└── start.sh                             One-command launcher
```

---

## Key Features

### Allocation Management
- Monthly fractional allocation (0.0–1.0) across 12 months per resource per project
- **Inline capacity validation** — shows available capacity per month before submit
- **Already-allocated projects disabled** in dropdown when creating new allocation
- Read-only project fields auto-populate (SLT, department, status, dates)
- Live cost preview: fraction × 22 days × 8 hrs × hourly rate

### Project Detail Page
- Click any project name → full detail page
- Budget summary cards (budget, allocated, remaining, utilization %)
- Inline budget editor (click to set/change)
- Progress bar showing budget consumption
- Monthly cost breakdown across all resources
- Full resource allocation table with monthly fractions + totals
- Individual resource cost cards with % of project spend

### Project Funding
- Overview of budget vs allocation across all projects
- Per-project: budget, allocated cost, remaining balance, utilization %
- Status badges: On Track / At Risk / Over Budget
- Summary table with totals row

### Capacity Heatmap
- Per-resource monthly utilization across all projects
- Color-coded: green → yellow → red (over 100%)
- Progress bars per cell

---

## API Endpoints

**Base URL**: `http://localhost:8080/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | /projects | List all projects |
| GET | /projects/{id} | Get project by ID |
| POST | /projects | Create project |
| PUT | /projects/{id} | Update project |
| DELETE | /projects/{id} | Delete project |
| GET | /resources | List active resources |
| POST | /resources | Create resource |
| PUT | /resources/{id} | Update resource |
| DELETE | /resources/{id} | Soft-delete resource |
| GET | /hourly-rates | List active rates |
| POST | /hourly-rates | Create rate |
| DELETE | /hourly-rates/{id} | Soft-delete rate |
| GET | /allocations | List all (filter: ?resourceId=&projectId=) |
| GET | /allocations/{id} | Get allocation by ID |
| POST | /allocations | Create allocation (validates capacity ≤ 1.0) |
| PUT | /allocations/{id} | Update allocation |
| DELETE | /allocations/{id} | Soft-delete allocation |
| GET | /allocations/capacity/{resourceId} | Get capacity by year |

---

## Frontend Routes

| Route | Page | Description |
|---|---|---|
| `/` | Dashboard | Stats + recent allocations |
| `/allocations` | Allocations List | Filterable grid with edit/delete |
| `/allocations/new` | Allocation Form | Full-page create with validation |
| `/allocations/:id/edit` | Allocation Form | Full-page edit |
| `/capacity` | Capacity | Resource utilization heatmap |
| `/funding` | Funding | Budget vs allocation overview |
| `/projects` | Projects List | All projects with allocation counts |
| `/projects/new` | Project Form | Full-page create |
| `/projects/:id` | Project Detail | Budget, resources, costs |
| `/projects/:id/edit` | Project Form | Full-page edit |
| `/resources` | Resources List | All resources with costs |
| `/resources/new` | Resource Form | Full-page create |
| `/resources/:id/edit` | Resource Form | Full-page edit |
| `/rates` | Rates | Rates list + inline add |

---

## Quick Start

See [QUICK_START.md](QUICK_START.md) for copy-paste commands.

## License

MIT
