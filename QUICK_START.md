# Quick Start

## Prerequisites

- Docker 20.10+ and Docker Compose V2+
- Free account at [container-registry.oracle.com](https://container-registry.oracle.com) (accept Database → Free license)

## Run Everything (Docker)

```bash
# 1. Login to Oracle registry (one-time)
docker login container-registry.oracle.com

# 2. Start all services
docker compose up --build
# Wait 3-5 minutes for Oracle to initialize

# 3. Initialize database (once Oracle shows healthy in docker ps)
echo "
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
" | docker exec -i resourcealloc-oracle sqlplus -S sys/oracle123@//localhost:1521/FREEPDB1 as sysdba

docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql

docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql

# 4. Restart API to connect to initialized DB
docker compose restart resourcealloc-api
```

## Access

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API | http://localhost:8080/api |
| Swagger | http://localhost:8080/swagger-ui.html |

## Run Locally (3 Terminals)

```bash
# Terminal 1: Database
docker compose -f docker-compose.db.yml up -d
# Wait for "DATABASE IS READY TO USE!" then run step 3 above

# Terminal 2: API (requires Java 17+, Maven 3.6+)
cd packages/resourcealloc-api
mvn clean spring-boot:run

# Terminal 3: Frontend (requires Node.js 18+)
cd packages/resourcealloc-web
npm install
npm run dev
```

## Verify

```bash
curl http://localhost:8080/api/projects    # → 4 projects
curl http://localhost:8080/api/resources   # → 5 resources
curl http://localhost:8080/api/hourly-rates # → 11 rates
```

## Stop

```bash
docker compose down       # keep data
docker compose down -v    # full reset
```
