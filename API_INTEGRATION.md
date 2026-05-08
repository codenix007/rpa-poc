# API Integration Guide

## Overview

The React frontend communicates with the Spring Boot backend via REST API using Axios. All endpoints return JSON. The frontend uses a white theme with top header navigation and full-page forms (no modals).

**Base URL**: `http://localhost:8080/api`

---

## Allocation Flow

```
Select Resource → fetch existing allocations for capacity check
    → Select Project (already-allocated projects shown as disabled)
    → Project details auto-populate as read-only (SLT, dept, status, dates)
    → Select Hourly Rate → enter monthly fractions (0.0–1.0)
    → Inline validation: shows available capacity per month
    → If any month exceeds 1.0 → red border + warning banner, submit blocked
    → Cost preview auto-calculates
    → Submit (only enabled when all validation passes)
```

### Frontend Validation (before API call)

The allocation form performs real-time validation:

1. **Capacity check** — fetches all existing allocations for the selected resource via `GET /allocations?resourceId=X`, computes per-month usage excluding the current allocation (if editing), and shows available capacity below each month input
2. **Already-allocated projects** — projects that already have an allocation for this resource are disabled in the dropdown with "(already allocated)" label (new allocations only)
3. **Exceeded months** — if entered value + existing usage > 1.0 for any month, the input border turns red, a warning banner lists all exceeded months with details, and the submit button is disabled

### Backend Validation (on API call)

The backend also validates independently:

1. Resource, Project, and HourlyRate must exist
2. Each monthly fraction must be between 0.0 and 1.0
3. Total allocation per resource per month must not exceed 1.0 across all projects
4. Returns `400 Bad Request` with descriptive message on failure

### Example: Create Allocation

```bash
curl -X POST http://localhost:8080/api/allocations \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": 1,
    "projectId": 1,
    "hourlyRateId": 5,
    "allocationYear": 2026,
    "monthlyFractions": [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    "notes": "Half-time Jan–Jun"
  }'
```

Response (201 Created):
```json
{
  "id": 1,
  "resourceId": 1,
  "projectId": 1,
  "hourlyRateId": 5,
  "allocationYear": 2026,
  "monthlyFractions": [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  "resourceName": "Alex Thompson",
  "resourceRole": "Senior Engineer",
  "projectName": "Project Aurora",
  "sltName": "Sarah Chen",
  "projectDepartment": "Engineering",
  "projectStatus": "ACTIVE",
  "hourlyRateValue": 85.00,
  "monthlyCosts": [7480.00, 7480.00, 7480.00, 7480.00, 7480.00, 7480.00, 0, 0, 0, 0, 0, 0],
  "yearlyCost": 44880.00
}
```

---

## Cost Calculation

```
Monthly Cost = fraction × 22 working days × 8 hours/day × hourly_rate
Yearly Cost  = Sum of all 12 monthly costs
```

The backend computes and returns `monthlyCosts[]` and `yearlyCost` in every allocation response. The frontend also computes these client-side for the live cost preview.

---

## Project Funding (Frontend-only)

Project budgets are stored in `localStorage` (key: `project_budgets`). The funding page and project detail page compute:

```
Allocated Cost     = sum of yearlyCost for all allocations on the project
Remaining Balance  = Total Budget - Allocated Cost
Utilization %      = (Allocated Cost / Total Budget) × 100
```

Status is derived: Over Budget (remaining < 0), At Risk (util ≥ 80%), On Track.

---

## Error Responses

```json
{
  "timestamp": "2026-04-08T14:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Month 3: total allocation would be 1.15 (exceeds 1.0). Current usage: 0.65"
}
```

| Status | Meaning |
|---|---|
| 400 | Validation failed (fraction out of range, capacity exceeded) |
| 404 | Entity not found |
| 409 | Duplicate (project code, email, rate value) |
| 500 | Server error |

---

## Frontend API Client

Located at `packages/resourcealloc-web/src/api/index.ts`:

```typescript
import { projectApi, resourceApi, rateApi, allocApi } from './api';

// Projects
await projectApi.list();
await projectApi.get(1);
await projectApi.create(data);
await projectApi.update(1, data);
await projectApi.remove(1);

// Resources
await resourceApi.list();
await resourceApi.create(data);

// Rates
await rateApi.list();
await rateApi.create({ rateValue: 130, rateLabel: 'Architect' });

// Allocations
await allocApi.list();                          // all
await allocApi.list({ resourceId: 1 });         // filtered by resource
await allocApi.list({ projectId: 2 });          // filtered by project
await allocApi.create(allocationData);
await allocApi.update(1, allocationData);
await allocApi.remove(1);
await allocApi.capacity(1, 2026);               // resource capacity by year
```

---

## CORS Configuration

Allowed origins (configured in `WebConfig.java`):
- `http://localhost:5173`
- `http://localhost:5174`
- `http://localhost:5176`
- `http://localhost:3000`
