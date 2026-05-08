# ResourceAlloc API

Spring Boot REST API for Resource Allocation Management with Oracle Database.

## Tech Stack

- Spring Boot 3.2.2 / Java 17
- Spring Data JPA + Hibernate
- Oracle Database (Free Edition)
- Maven / Lombok / SpringDoc OpenAPI

## Architecture

```
Controller → Service (business logic + validation) → Repository (JPA) → Oracle
```

## Endpoints

Base URL: `http://localhost:8080/api`

### Projects
- `GET /projects` — List all
- `GET /projects/{id}` — Get by ID
- `POST /projects` — Create (validates unique project code)
- `PUT /projects/{id}` — Update
- `DELETE /projects/{id}` — Delete

### Resources
- `GET /resources` — List active
- `GET /resources/{id}` — Get by ID
- `POST /resources` — Create (validates unique email)
- `PUT /resources/{id}` — Update
- `DELETE /resources/{id}` — Soft-delete (sets isActive=false)

### Hourly Rates
- `GET /hourly-rates` — List active
- `POST /hourly-rates` — Create (validates unique rate value)
- `DELETE /hourly-rates/{id}` — Soft-delete

### Allocations
- `GET /allocations` — List all (optional filters: `?resourceId=X&projectId=Y`)
- `GET /allocations/{id}` — Get by ID (includes computed costs)
- `POST /allocations` — Create with 12 monthly fractions (validates capacity ≤ 1.0)
- `PUT /allocations/{id}` — Update (re-validates capacity excluding self)
- `DELETE /allocations/{id}` — Soft-delete
- `GET /allocations/capacity/{resourceId}?year=2026` — Monthly capacity totals

## Validation

Allocation creation/update validates:
1. Resource, Project, HourlyRate exist
2. Each fraction: 0.0 ≤ value ≤ 1.0
3. Per resource per month: sum of all fractions across projects ≤ 1.0
4. Unique constraint: one allocation per resource + project + year

## Response Format

Success returns the DTO with computed fields (`monthlyCosts[]`, `yearlyCost`, project/resource names).

Error returns:
```json
{
  "timestamp": "2026-04-09T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Month 2: total allocation would be 1.9 (exceeds 1.0). Current usage: 1.0"
}
```

## Configuration

`src/main/resources/application.yml` — override with environment variables:
`DB_HOST`, `DB_PORT`, `DB_SERVICE`, `DB_USER`, `DB_PASSWORD`

## Run

```bash
mvn clean spring-boot:run
# Swagger: http://localhost:8080/swagger-ui.html
```

## Build

```bash
mvn clean package -DskipTests
java -jar target/resourcealloc-api-0.0.1-SNAPSHOT.jar
```
