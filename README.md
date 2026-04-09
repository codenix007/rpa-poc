# Resource Allocation System

A full-stack **Resource Allocation Management System** built with React, Spring Boot, and Oracle Database.

Managers can allocate resources (people) to multiple projects with monthly fractional allocations (0.0–1.0), enforce capacity limits (never exceeding 100%), track hourly rates, and view auto-calculated monthly/yearly costs.

---

## 📋 Quick Navigation

### 🎯 Getting Started
- **⚡ Just run it**: [QUICK_START.md](QUICK_START.md)
- **🔧 Detailed setup**: [STARTUP_GUIDE.md](STARTUP_GUIDE.md)
- **🆘 Something broken**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

### 📚 Understanding
- **API Integration**: [API_INTEGRATION.md](API_INTEGRATION.md)
- **API README**: [packages/resourcealloc-api/README.md](packages/resourcealloc-api/README.md)

---

## 📦 Project Structure

This is a **monorepo** with multiple packages:

```
resource-allocation-system/
├── packages/
│   ├── resourcealloc-web/           ← React Frontend (Vite + TypeScript)
│   └── resourcealloc-api/           ← Spring Boot API Backend (Java 17)
├── db/
│   └── init/                        ← Oracle Database init scripts
├── docker-compose.yml               ← Multi-service Docker setup
├── docker-compose.db.yml            ← Database-only Docker setup
├── Dockerfile                       ← Frontend Dockerfile
├── Dockerfile.prod                  ← Production build
├── 📄 QUICK_START.md
├── 📄 STARTUP_GUIDE.md
├── 📄 TROUBLESHOOTING.md
├── 📄 API_INTEGRATION.md
└── 📄 README.md (this file)
```

### Key Packages

| Package | Purpose | Tech |
| --- | --- | --- |
| `resourcealloc-web` | Allocation Manager UI | React 18 + TypeScript + Vite |
| `resourcealloc-api` | REST API Backend | Spring Boot 3.2 + JPA |
| `db/init` | Oracle schema & seeds | PL/SQL |

---

## 🚀 Getting Started

### Option 1: Quick Start (Recommended)

```bash
# Terminal 1: Database
docker compose -f docker-compose.db.yml up -d

# Terminal 2: API
cd packages/resourcealloc-api && mvn spring-boot:run

# Terminal 3: Frontend
cd packages/resourcealloc-web && npm install && npm run dev

# Open: http://localhost:5173
```

### Option 2: Docker Compose (All Services)

```bash
docker compose up --build
# Open: http://localhost:5173
```

---

## 🎯 Features

### Frontend (React + TypeScript)
- ✅ Dashboard with allocation overview and cost summaries
- ✅ Resource allocation with monthly fractional inputs (0–1)
- ✅ Capacity enforcement — total per resource per month ≤ 1.0
- ✅ Auto-populated read-only project fields (SLT, department, status)
- ✅ Hourly rate selection with auto-calculated monthly & yearly costs
- ✅ CRUD for projects, resources, hourly rates, and allocations
- ✅ Filter allocations by resource or project
- ✅ Capacity heatmap view per resource

### Backend (Spring Boot)
- ✅ REST API with full CRUD endpoints
- ✅ Allocation validation (no month exceeds 100%)
- ✅ DTOs with MapStruct-style mapping
- ✅ CORS configuration
- ✅ Global exception handling
- ✅ Swagger/OpenAPI documentation

### Database (Oracle)
- ✅ Normalized schema with sequences and constraints
- ✅ Stored procedures for validation
- ✅ Views for capacity and cost reporting
- ✅ Auto-initialization via Docker

---

## 🔌 API Endpoints

**Base URL**: `http://localhost:8080/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /projects | List all projects |
| GET | /projects/{id} | Get project by ID |
| POST | /projects | Create project |
| PUT | /projects/{id} | Update project |
| DELETE | /projects/{id} | Delete project |
| GET | /resources | List all resources |
| POST | /resources | Create resource |
| PUT | /resources/{id} | Update resource |
| DELETE | /resources/{id} | Delete resource |
| GET | /hourly-rates | List all hourly rates |
| POST | /hourly-rates | Create hourly rate |
| DELETE | /hourly-rates/{id} | Delete hourly rate |
| GET | /allocations | List all allocations |
| GET | /allocations?resourceId=X | Filter by resource |
| GET | /allocations?projectId=X | Filter by project |
| POST | /allocations | Create allocation |
| PUT | /allocations/{id} | Update allocation |
| DELETE | /allocations/{id} | Delete allocation |
| GET | /allocations/capacity/{resourceId} | Get resource capacity |

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Axios |
| Backend | Spring Boot 3.2.2, Java 17, Spring Data JPA |
| Database | Oracle Database Free Edition |
| Build | Maven (API), npm (Frontend) |
| DevOps | Docker, Docker Compose |

---

## 📊 Cost Calculation

```
Monthly Cost = Fraction × 22 working days × 8 hours/day × Hourly Rate
Yearly Cost  = Sum of all 12 monthly costs
```

Example: Resource at 0.5 allocation, $125/hr
→ Monthly: 0.5 × 22 × 8 × $125 = **$11,000**
→ Yearly (if 0.5 all 12 months): **$132,000**

---

## 📄 License

MIT
