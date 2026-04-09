# ResourceAlloc API

Spring Boot REST API for Resource Allocation Management System with Oracle Database.

## Tech Stack

- **Framework**: Spring Boot 3.2.2
- **Language**: Java 17
- **Database**: Oracle Database (Free Edition)
- **ORM**: Spring Data JPA with Hibernate
- **Build Tool**: Maven
- **Libraries**: Lombok, Validation, SpringDoc OpenAPI

## Architecture

```
Controller Layer (REST API)
    ↓
Service Layer (Business Logic + Validation)
    ↓
Repository Layer (Data Access - JPA)
    ↓
Oracle Database
```

## API Endpoints

Base URL: `http://localhost:8080/api`

### Projects
- `GET    /projects`          — List all projects
- `GET    /projects/{id}`     — Get project by ID
- `POST   /projects`          — Create new project
- `PUT    /projects/{id}`     — Update project
- `DELETE /projects/{id}`     — Delete project

### Resources
- `GET    /resources`         — List all active resources
- `GET    /resources/{id}`    — Get resource by ID
- `POST   /resources`         — Create new resource
- `PUT    /resources/{id}`    — Update resource
- `DELETE /resources/{id}`    — Soft-delete resource

### Hourly Rates
- `GET    /hourly-rates`      — List all active rates
- `POST   /hourly-rates`      — Create new rate
- `DELETE /hourly-rates/{id}` — Soft-delete rate

### Allocations
- `GET    /allocations`                       — List all (with optional ?resourceId=&projectId= filters)
- `GET    /allocations/{id}`                  — Get allocation by ID
- `POST   /allocations`                       — Create allocation (validates capacity ≤ 1.0)
- `PUT    /allocations/{id}`                  — Update allocation
- `DELETE /allocations/{id}`                  — Soft-delete allocation
- `GET    /allocations/capacity/{resourceId}` — Get resource capacity by year (?year=2026)

## Database Configuration

```yaml
URL: jdbc:oracle:thin:@localhost:1521/FREEPDB1
Username: RESOURCE_ALLOC
Password: alloc123
```

Environment variable overrides: `DB_HOST`, `DB_PORT`, `DB_SERVICE`, `DB_USER`, `DB_PASSWORD`

## Running Locally

```bash
# Prerequisites: Java 17+, Maven 3.6+, Oracle DB on port 1521

mvn clean package
mvn spring-boot:run

# Swagger UI: http://localhost:8080/swagger-ui.html
```

## Project Structure

```
src/main/java/com/resourcealloc/
├── ResourceAllocApplication.java    # Main application class
├── config/
│   └── WebConfig.java               # CORS configuration
├── controller/
│   ├── ProjectController.java       # /api/projects endpoints
│   ├── ResourceController.java      # /api/resources endpoints
│   ├── HourlyRateController.java    # /api/hourly-rates endpoints
│   └── AllocationController.java    # /api/allocations endpoints
├── dto/
│   ├── ProjectDTO.java
│   ├── ResourceDTO.java
│   ├── HourlyRateDTO.java
│   ├── AllocationDTO.java
│   └── CapacityDTO.java
├── entity/
│   ├── Project.java
│   ├── Resource.java
│   ├── HourlyRate.java
│   ├── Allocation.java
│   └── AllocationMonth.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── AllocationExceededException.java
│   └── DuplicateEntityException.java
├── repository/
│   ├── ProjectRepository.java
│   ├── ResourceRepository.java
│   ├── HourlyRateRepository.java
│   └── AllocationRepository.java
└── service/
    ├── ProjectService.java
    ├── ResourceService.java
    ├── HourlyRateService.java
    └── AllocationService.java
```

## Error Handling

All errors return JSON:
```json
{
  "timestamp": "2026-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Month 3: total allocation would be 1.15 (exceeds 1.0). Current usage: 0.65"
}
```
