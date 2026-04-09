# ⚡ Quick Start

Copy-paste these commands to get running immediately.

## Prerequisites
- Java 17+
- Maven 3.6+
- Node.js 18+
- Docker (for Oracle DB)

## Step 1: Start Oracle Database

```bash
cd resource-allocation-system
docker compose -f docker-compose.db.yml up -d
```

Wait ~2 minutes for Oracle to initialize. Check status:
```bash
docker logs -f resourcealloc-oracle
# Wait until you see: "DATABASE IS READY TO USE!"
```

## Step 2: Create Database User

```bash
docker exec -it resourcealloc-oracle sqlplus sys/oracle123@//localhost:1521/FREEPDB1 as sysdba
```

Run in SQL*Plus:
```sql
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
```

Then run the schema and seed scripts:
```bash
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

## Step 3: Start the API

```bash
cd packages/resourcealloc-api
mvn clean spring-boot:run
```

API will be at: http://localhost:8080/api  
Swagger UI: http://localhost:8080/swagger-ui.html

Test it:
```bash
curl http://localhost:8080/api/projects
```

## Step 4: Start the Frontend

```bash
cd packages/resourcealloc-web
npm install
npm run dev
```

Open: **http://localhost:5173**

## All-in-One Docker (Alternative)

```bash
docker compose up --build
# Open: http://localhost:5173
```

## Verify Everything Works

```bash
# API health
curl http://localhost:8080/api/projects
# Should return JSON array of projects

# Frontend
# Open http://localhost:5173 — you should see the dashboard
```

## Stop Everything

```bash
docker compose down
# Or just the database:
docker compose -f docker-compose.db.yml down
```
