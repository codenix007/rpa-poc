# 🔧 Startup Guide — Detailed Setup

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  React Frontend  │────▶│  Spring Boot API  │────▶│  Oracle Database  │
│  (Port 5173)     │     │  (Port 8080)      │     │  (Port 1521)      │
│  Vite + TS       │     │  Java 17 + JPA    │     │  Free Edition     │
└─────────────────┘     └──────────────────┘     └──────────────────┘
```

## 1. Oracle Database Setup

### Option A: Docker (Recommended)

```bash
docker compose -f docker-compose.db.yml up -d
```

This pulls Oracle Free Edition and exposes it on port 1521. First startup takes ~2 minutes.

### Option B: Existing Oracle Instance

If you have an existing Oracle DB, update connection details in:
- `packages/resourcealloc-api/src/main/resources/application.yml`
- Or set environment variables: `DB_HOST`, `DB_PORT`, `DB_SERVICE`, `DB_USER`, `DB_PASSWORD`

### Create the Application Schema

Connect as SYSDBA and create the user:

```sql
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
```

Then connect as `RESOURCE_ALLOC` and run:

```bash
# Schema (tables, views, triggers, procedures)
@db/init/01_create_schema.sql

# Seed data (sample projects, resources, hourly rates)
@db/init/02_seed_data.sql
```

### Verify Database

```sql
SELECT table_name FROM user_tables;
-- Should show: PROJECTS, RESOURCES, HOURLY_RATES, ALLOCATIONS, ALLOCATION_MONTHS

SELECT COUNT(*) FROM projects;
-- Should return: 4

SELECT COUNT(*) FROM resources;
-- Should return: 5

SELECT COUNT(*) FROM hourly_rates;
-- Should return: 11
```

## 2. Spring Boot API

### Prerequisites
- Java 17 (check: `java -version`)
- Maven 3.6+ (check: `mvn -version`)

### Build & Run

```bash
cd packages/resourcealloc-api

# Build
mvn clean package

# Run
mvn spring-boot:run
```

### Verify API

```bash
# List projects
curl http://localhost:8080/api/projects | python3 -m json.tool

# List resources
curl http://localhost:8080/api/resources | python3 -m json.tool

# List hourly rates
curl http://localhost:8080/api/hourly-rates | python3 -m json.tool

# Swagger UI
open http://localhost:8080/swagger-ui.html
```

### Configuration

All config is in `application.yml`. Override with environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| DB_HOST | localhost | Oracle host |
| DB_PORT | 1521 | Oracle port |
| DB_SERVICE | FREEPDB1 | Oracle service name |
| DB_USER | RESOURCE_ALLOC | Schema user |
| DB_PASSWORD | alloc123 | Schema password |

## 3. React Frontend

### Prerequisites
- Node.js 18+ (check: `node -v`)
- npm 9+ (check: `npm -v`)

### Install & Run

```bash
cd packages/resourcealloc-web

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open **http://localhost:5173**

### Configuration

API URL is configured in `.env`:
```
VITE_API_BASE_URL=http://localhost:8080/api
```

The Vite dev server also proxies `/api` requests to `localhost:8080` automatically.

### Build for Production

```bash
npm run build
# Output in dist/
```

## 4. Full Docker Compose

To run everything in Docker:

```bash
# Development
docker compose up --build

# Production
docker compose -f docker-compose.prod.yml up --build
```

## Project Directory Structure

```
resource-allocation-system/
├── packages/
│   ├── resourcealloc-api/                   ← Spring Boot Backend
│   │   ├── src/main/java/com/resourcealloc/
│   │   │   ├── ResourceAllocApplication.java
│   │   │   ├── config/
│   │   │   │   └── WebConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── ProjectController.java
│   │   │   │   ├── ResourceController.java
│   │   │   │   ├── HourlyRateController.java
│   │   │   │   └── AllocationController.java
│   │   │   ├── dto/
│   │   │   │   ├── ProjectDTO.java
│   │   │   │   ├── ResourceDTO.java
│   │   │   │   ├── HourlyRateDTO.java
│   │   │   │   ├── AllocationDTO.java
│   │   │   │   └── CapacityDTO.java
│   │   │   ├── entity/
│   │   │   │   ├── Project.java
│   │   │   │   ├── Resource.java
│   │   │   │   ├── HourlyRate.java
│   │   │   │   ├── Allocation.java
│   │   │   │   └── AllocationMonth.java
│   │   │   ├── exception/
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   ├── ResourceNotFoundException.java
│   │   │   │   ├── AllocationExceededException.java
│   │   │   │   └── DuplicateEntityException.java
│   │   │   ├── repository/
│   │   │   │   ├── ProjectRepository.java
│   │   │   │   ├── ResourceRepository.java
│   │   │   │   ├── HourlyRateRepository.java
│   │   │   │   └── AllocationRepository.java
│   │   │   └── service/
│   │   │       ├── ProjectService.java
│   │   │       ├── ResourceService.java
│   │   │       ├── HourlyRateService.java
│   │   │       └── AllocationService.java
│   │   ├── src/main/resources/
│   │   │   └── application.yml
│   │   ├── Dockerfile
│   │   ├── pom.xml
│   │   └── README.md
│   │
│   └── resourcealloc-web/                   ← React Frontend
│       ├── src/
│       │   ├── api/
│       │   │   └── client.ts
│       │   ├── components/
│       │   │   ├── common/
│       │   │   │   ├── Modal.tsx
│       │   │   │   └── RateModal.tsx
│       │   │   ├── allocation/
│       │   │   │   ├── AllocationModal.tsx
│       │   │   │   ├── AllocationTable.tsx
│       │   │   │   └── CapacityTable.tsx
│       │   │   ├── project/
│       │   │   │   ├── ProjectModal.tsx
│       │   │   │   └── ProjectTable.tsx
│       │   │   └── resource/
│       │   │       ├── ResourceModal.tsx
│       │   │       └── ResourceTable.tsx
│       │   ├── hooks/
│       │   │   └── useApi.ts
│       │   ├── types/
│       │   │   └── index.ts
│       │   ├── utils/
│       │   │   └── helpers.ts
│       │   ├── styles/
│       │   │   └── global.css
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── index.html
│       ├── package.json
│       ├── tsconfig.json
│       ├── tsconfig.node.json
│       ├── vite.config.ts
│       └── .env
│
├── db/
│   └── init/
│       ├── 01_create_schema.sql
│       └── 02_seed_data.sql
│
├── docker-compose.yml
├── docker-compose.db.yml
├── docker-compose.prod.yml
├── Dockerfile
├── Dockerfile.prod
├── .gitignore
├── .dockerignore
├── QUICK_START.md
├── STARTUP_GUIDE.md
├── TROUBLESHOOTING.md
├── API_INTEGRATION.md
└── README.md
```
