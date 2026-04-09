# Resource Allocation System — Complete Setup Guide

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Option A: Run Everything with Docker Compose](#2-option-a-docker-compose-all-services)
3. [Option B: Run Locally (Step by Step)](#3-option-b-local-development-setup)
4. [Verify Everything Works](#4-verify-everything-works)
5. [Useful Commands Reference](#5-useful-commands-reference)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. Prerequisites

### For Docker Setup
| Tool       | Minimum Version | Check Command           |
|------------|-----------------|-------------------------|
| Docker     | 20.10+          | `docker --version`      |
| Docker Compose | V2+         | `docker compose version`|
| Git        | 2.x             | `git --version`         |

### For Local Setup (in addition to Docker for the DB)
| Tool       | Minimum Version | Check Command      | Download                                        |
|------------|-----------------|--------------------|-------------------------------------------------|
| Java (JDK) | 17+            | `java -version`    | https://adoptium.net/                           |
| Maven      | 3.6+            | `mvn -version`     | https://maven.apache.org/download.cgi           |
| Node.js    | 18+             | `node -v`          | https://nodejs.org/                             |
| npm        | 9+              | `npm -v`           | (comes with Node.js)                            |
| Docker     | 20.10+          | `docker --version` | https://www.docker.com/products/docker-desktop  |

---

## 2. Option A: Docker Compose (All Services)

This is the easiest approach — one command starts Oracle + API + Frontend.

### Step 1: Clone the Project

```bash
git clone <your-repo-url> resource-allocation-system
cd resource-allocation-system
```

### Step 2: Login to Oracle Container Registry (One-Time)

Oracle's Docker image requires a free account:

```bash
# Create free account at: https://container-registry.oracle.com
# Accept the license for "Database" → "free"

docker login container-registry.oracle.com
# Enter your Oracle account email and password
```

### Step 3: Start All Services

```bash
docker compose up --build
```

This will:
1. Pull Oracle Database Free Edition (~1.5 GB first time)
2. Build the Spring Boot API (Maven inside Docker)
3. Build the React frontend (Vite inside Docker)
4. Wire everything together

**First run takes 5–10 minutes** (Oracle init + Maven dependency downloads). Subsequent runs are much faster.

### Step 4: Initialize the Database Schema

Once Oracle is healthy (check `docker ps` — the oracle container should show `healthy`), run:

```bash
# Create the application user
docker exec -it resourcealloc-oracle sqlplus sys/oracle123@//localhost:1521/FREEPDB1 as sysdba <<EOF
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
EOF

# Run schema creation
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql

# Run seed data
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

### Step 5: Restart the API (so it connects to the initialized DB)

```bash
docker compose restart resourcealloc-api
```

### Step 6: Open the Application

| Service   | URL                                      |
|-----------|------------------------------------------|
| Frontend  | http://localhost:5173                     |
| API       | http://localhost:8080/api                 |
| Swagger   | http://localhost:8080/swagger-ui.html     |
| Oracle    | `localhost:1521/FREEPDB1`                 |

### Stop Everything

```bash
docker compose down          # Stop containers (keeps data)
docker compose down -v       # Stop + delete Oracle data volume (full reset)
```

---

## 3. Option B: Local Development Setup

Run the database in Docker, but the API and frontend locally for fast development with hot-reload.

### Step 1: Clone the Project

```bash
git clone <your-repo-url> resource-allocation-system
cd resource-allocation-system
```

---

### Step 2: Start Oracle Database (Docker)

```bash
# Login to Oracle registry (one-time)
docker login container-registry.oracle.com

# Start only the database
docker compose -f docker-compose.db.yml up -d
```

**Wait for Oracle to be ready** (~2–3 minutes on first run):

```bash
# Watch the logs — wait for "DATABASE IS READY TO USE!"
docker logs -f resourcealloc-oracle
```

Or check container health:
```bash
# Keep running until STATUS shows "healthy"
docker ps --filter name=resourcealloc-oracle --format "table {{.Names}}\t{{.Status}}"
```

---

### Step 3: Create Database User & Schema

```bash
# Connect as SYSDBA and create the application user
docker exec -it resourcealloc-oracle sqlplus sys/oracle123@//localhost:1521/FREEPDB1 as sysdba
```

In the SQL*Plus prompt, paste:

```sql
-- Create the application user
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;

-- Grant necessary privileges
GRANT CONNECT TO RESOURCE_ALLOC;
GRANT RESOURCE TO RESOURCE_ALLOC;
GRANT CREATE VIEW TO RESOURCE_ALLOC;
GRANT CREATE SEQUENCE TO RESOURCE_ALLOC;
GRANT CREATE TRIGGER TO RESOURCE_ALLOC;
GRANT CREATE PROCEDURE TO RESOURCE_ALLOC;

-- Give unlimited tablespace quota
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;

EXIT;
```

Now run the schema and seed scripts:

```bash
# Create tables, indexes, views, triggers, stored procedures
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql

# Insert sample data (4 projects, 5 resources, 11 hourly rates)
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

Verify the data:

```bash
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 <<EOF
SELECT table_name FROM user_tables ORDER BY table_name;
SELECT COUNT(*) AS project_count FROM projects;
SELECT COUNT(*) AS resource_count FROM resources;
SELECT COUNT(*) AS rate_count FROM hourly_rates;
EXIT;
EOF
```

Expected output:
```
TABLE_NAME
------------------------------
ALLOCATIONS
ALLOCATION_MONTHS
HOURLY_RATES
PROJECTS
RESOURCES

PROJECT_COUNT  = 4
RESOURCE_COUNT = 5
RATE_COUNT     = 11
```

---

### Step 4: Start the Spring Boot API

Open a **new terminal** (Terminal 2):

```bash
cd resource-allocation-system/packages/resourcealloc-api

# Option A: Run with Maven (recommended for development)
mvn clean spring-boot:run

# Option B: Build JAR first, then run
mvn clean package -DskipTests
java -jar target/resourcealloc-api-0.0.1-SNAPSHOT.jar
```

You should see in the console:
```
Started ResourceAllocApplication in X.X seconds
```

Verify the API is running:

```bash
# In a new terminal
curl http://localhost:8080/api/projects | python3 -m json.tool
```

You should see JSON with 4 projects (Aurora, Beacon, Catalyst, Delta).

**Swagger UI** is at: http://localhost:8080/swagger-ui.html

---

### Step 5: Start the React Frontend

Open a **new terminal** (Terminal 3):

```bash
cd resource-allocation-system/packages/resourcealloc-web

# Install dependencies (first time only)
npm install

# Start the development server with hot-reload
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Open **http://localhost:5173** in your browser.

---

### Summary: 3 Terminals Running

| Terminal | Directory                      | Command                   | Port  |
|----------|--------------------------------|---------------------------|-------|
| 1        | project root                   | `docker compose -f docker-compose.db.yml up` | 1521  |
| 2        | `packages/resourcealloc-api`   | `mvn spring-boot:run`     | 8080  |
| 3        | `packages/resourcealloc-web`   | `npm run dev`             | 5173  |

---

## 4. Verify Everything Works

### Quick API Tests

```bash
# List all projects
curl -s http://localhost:8080/api/projects | python3 -m json.tool

# List all resources
curl -s http://localhost:8080/api/resources | python3 -m json.tool

# List all hourly rates
curl -s http://localhost:8080/api/hourly-rates | python3 -m json.tool

# Create a new allocation
curl -s -X POST http://localhost:8080/api/allocations \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": 1,
    "projectId": 1,
    "hourlyRateId": 5,
    "allocationYear": 2026,
    "monthlyFractions": [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    "notes": "Half-time Jan-Jun"
  }' | python3 -m json.tool

# Check capacity for resource 1
curl -s http://localhost:8080/api/allocations/capacity/1?year=2026 | python3 -m json.tool
```

### Frontend Checks

Open http://localhost:5173 and verify:

1. **Dashboard stats** show 0 allocations, 4 projects, 5 resources
2. Click **"+ New Allocation"** — the modal opens with dropdowns populated from the API
3. Select a **Project** — SLT, Department, and Status auto-fill as read-only
4. Select an **Hourly Rate** — cost preview appears at the bottom
5. Enter monthly fractions — costs update live
6. Submit — allocation appears in the table
7. Switch to **Capacity** tab — see utilization bars per resource
8. Switch to **Projects** tab — see all projects with allocation counts
9. Switch to **Resources** tab — see all resources with yearly costs

### Database Verification

```bash
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 <<EOF
-- Check allocations
SELECT a.id, r.full_name, p.project_name, hr.rate_value
FROM allocations a
JOIN resources r ON r.id = a.resource_id
JOIN projects p ON p.id = a.project_id
JOIN hourly_rates hr ON hr.id = a.hourly_rate_id
WHERE a.is_active = 1;

-- Check monthly fractions
SELECT am.allocation_id, am.month_number, am.fraction
FROM allocation_months am
ORDER BY am.allocation_id, am.month_number;

-- Check capacity view
SELECT * FROM vw_resource_capacity;

-- Check cost view
SELECT * FROM vw_allocation_costs;
EXIT;
EOF
```

---

## 5. Useful Commands Reference

### Docker

```bash
# Start database only
docker compose -f docker-compose.db.yml up -d

# Start all services
docker compose up --build

# Start in background
docker compose up -d --build

# View logs
docker logs -f resourcealloc-oracle        # Database logs
docker logs -f resourcealloc-api           # API logs
docker logs -f resourcealloc-web           # Frontend logs

# Stop
docker compose down                        # Keep volumes
docker compose down -v                     # Delete volumes (reset DB)

# Rebuild a specific service
docker compose build resourcealloc-api
docker compose up resourcealloc-api

# Shell into Oracle container
docker exec -it resourcealloc-oracle bash

# SQL*Plus quick query
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1
```

### Maven (API)

```bash
cd packages/resourcealloc-api

mvn clean spring-boot:run              # Run with hot-reload
mvn clean package -DskipTests          # Build JAR
mvn clean package                      # Build + run tests
mvn dependency:tree                    # Show dependencies
```

### npm (Frontend)

```bash
cd packages/resourcealloc-web

npm install                            # Install dependencies
npm run dev                            # Dev server (hot-reload)
npm run build                          # Production build → dist/
npm run preview                        # Preview production build
```

### SQL*Plus (Database)

```bash
# Connect as application user
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1

# Connect as SYSDBA (admin)
docker exec -it resourcealloc-oracle sqlplus sys/oracle123@//localhost:1521/FREEPDB1 as sysdba

# Run a script file
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
```

---

## 6. Troubleshooting

### Oracle won't start / unhealthy

```bash
# Check what's happening
docker logs resourcealloc-oracle | tail -50

# Full reset
docker compose -f docker-compose.db.yml down -v
docker compose -f docker-compose.db.yml up -d

# First startup can take 3+ minutes — be patient
```

### "ORA-01017: invalid username/password"

The `RESOURCE_ALLOC` user hasn't been created. Go back to Step 3 (Create Database User).

### "ORA-00942: table or view does not exist"

Schema scripts haven't run. Execute:
```bash
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

### API says "Connection refused" to Oracle

```bash
# Verify Oracle is running and healthy
docker ps --filter name=oracle

# If not healthy yet, wait. If crashed, restart:
docker compose -f docker-compose.db.yml restart
```

### Frontend shows "Network Error"

- Ensure the API is running at `http://localhost:8080`
- Check `.env` file: `VITE_API_BASE_URL=http://localhost:8080/api`
- Open browser DevTools (F12) → Console tab — look for CORS or connection errors
- Verify CORS origins in `WebConfig.java` include your frontend port

### Port already in use

```bash
# Find what's using the port
lsof -i :1521    # Oracle
lsof -i :8080    # API
lsof -i :5173    # Frontend

# Kill the process or change ports:
# Oracle: edit docker-compose.db.yml → ports: "1522:1521"
# API: edit application.yml → server.port: 8081
# Frontend: npm run dev -- --port 5174
```

### "ORA-00955: name is already used by an existing object"

Schema was already created. If you need to reset:
```sql
-- Connect as SYSDBA
DROP USER RESOURCE_ALLOC CASCADE;
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
-- Then re-run the schema and seed scripts
```

### Allocation creation fails: "total allocation exceeds 1.0"

This is working as designed. A resource's total allocation across all projects in a given month cannot exceed 1.0 (100%). Check the **Capacity** tab to see current utilization, then lower your fractions accordingly.

---

## Environment Variables Reference

### API (application.yml / environment)

| Variable     | Default          | Description          |
|-------------|------------------|----------------------|
| `DB_HOST`    | `localhost`       | Oracle hostname      |
| `DB_PORT`    | `1521`            | Oracle port          |
| `DB_SERVICE` | `FREEPDB1`        | Oracle service name  |
| `DB_USER`    | `RESOURCE_ALLOC`  | Database user        |
| `DB_PASSWORD`| `alloc123`        | Database password    |

### Frontend (.env)

| Variable             | Default                          | Description  |
|---------------------|----------------------------------|--------------|
| `VITE_API_BASE_URL` | `http://localhost:8080/api`       | API base URL |
