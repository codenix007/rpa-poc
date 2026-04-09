# 🔌 API Integration Guide

## Overview

The frontend communicates with the Spring Boot backend via REST API calls using Axios. All endpoints return JSON and follow standard HTTP status codes.

**Base URL**: `http://localhost:8080/api`

---

## Allocation Flow (Core Business Logic)

### Creating an Allocation

```
Manager selects Resource → selects Project → project details auto-populate (read-only)
    → selects Hourly Rate → enters monthly fractions (0.0–1.0) for each month
    → cost preview auto-calculates → Submit
```

### Backend Validation

When creating/updating an allocation, the backend validates:

1. **Resource exists** and is active
2. **Project exists**
3. **Hourly rate exists** and is active
4. **Each monthly fraction** is between 0.0 and 1.0
5. **Total allocation per resource per month** does not exceed 1.0 across ALL projects

If validation fails, the API returns `400 Bad Request` with a descriptive message.

### Example: Create Allocation

```bash
curl -X POST http://localhost:8080/api/allocations \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": 1,
    "projectId": 1,
    "hourlyRateId": 5,
    "allocationYear": 2026,
    "monthlyFractions": [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    "notes": "Half-time on Aurora"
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
  "monthlyFractions": [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
  "resourceName": "Alex Thompson",
  "resourceRole": "Senior Engineer",
  "projectName": "Project Aurora",
  "sltName": "Sarah Chen",
  "projectDepartment": "Engineering",
  "projectStatus": "ACTIVE",
  "hourlyRateValue": 85.00,
  "monthlyCosts": [7480.00, 7480.00, ...],
  "yearlyCost": 89760.00,
  "notes": "Half-time on Aurora"
}
```

### Capacity Check

```bash
curl http://localhost:8080/api/allocations/capacity/1?year=2026
```

Response:
```json
{
  "resourceId": 1,
  "resourceName": "Alex Thompson",
  "roleTitle": "Senior Engineer",
  "allocationYear": 2026,
  "monthlyTotals": [0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50]
}
```

---

## Cost Calculation

```
Monthly Cost = fraction × 22 (working days) × 8 (hours/day) × hourly_rate
Yearly Cost  = Sum of all 12 monthly costs
```

The backend computes and returns `monthlyCosts[]` and `yearlyCost` in every allocation response.

---

## Error Responses

All errors follow this format:

```json
{
  "timestamp": "2026-04-08T14:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Month 3: total allocation would be 1.15 (exceeds 1.0). Current usage: 0.65"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Validation failed (fraction out of range, capacity exceeded) |
| 404 | Entity not found |
| 409 | Duplicate (project code, email, rate value) |
| 500 | Server error |

---

## Frontend API Client

Located at `packages/resourcealloc-web/src/api/client.ts`

```typescript
import { projectApi, resourceApi, hourlyRateApi, allocationApi } from './api/client';

// Fetch all
const projects = await projectApi.getAll();        // GET /api/projects
const resources = await resourceApi.getAll();      // GET /api/resources
const rates = await hourlyRateApi.getAll();        // GET /api/hourly-rates
const allocs = await allocationApi.getAll();       // GET /api/allocations

// Filtered
const filtered = await allocationApi.getAll({ resourceId: 1, projectId: 2 });

// CRUD
await allocationApi.create(newAllocation);
await allocationApi.update(id, updatedAllocation);
await allocationApi.delete(id);

// Capacity
const capacity = await allocationApi.getCapacity(resourceId, 2026);
```

---

## CORS

The API allows requests from these origins:
- `http://localhost:5173`
- `http://localhost:5174`
- `http://localhost:5176`
- `http://localhost:3000`

Configured in `WebConfig.java`.
