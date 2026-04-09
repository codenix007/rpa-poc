#!/bin/bash
# ============================================================
# Resource Allocation System — Start Script
# ============================================================

set -e

echo "🚀 Starting Resource Allocation System..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Step 1: Database
echo -e "${YELLOW}[1/3] Starting Oracle Database...${NC}"
docker compose -f docker-compose.db.yml up -d
echo -e "${GREEN}✓ Oracle container started${NC}"
echo "  Waiting for Oracle to be ready (this may take ~2 minutes on first run)..."

until docker exec resourcealloc-oracle sqlplus -L sys/oracle123@//localhost:1521/FREEPDB1 as sysdba <<< "SELECT 1 FROM DUAL;" > /dev/null 2>&1; do
    sleep 5
    echo "  Still waiting..."
done
echo -e "${GREEN}✓ Oracle is ready${NC}"

# Step 2: API
echo ""
echo -e "${YELLOW}[2/3] Starting Spring Boot API...${NC}"
cd packages/resourcealloc-api
mvn spring-boot:run &
API_PID=$!
cd ../..
sleep 10
echo -e "${GREEN}✓ API started (PID: $API_PID)${NC}"

# Step 3: Frontend
echo ""
echo -e "${YELLOW}[3/3] Starting React Frontend...${NC}"
cd packages/resourcealloc-web
npm install --silent
npm run dev &
WEB_PID=$!
cd ../..
echo -e "${GREEN}✓ Frontend started (PID: $WEB_PID)${NC}"

echo ""
echo "============================================"
echo -e "${GREEN}🎉 All services running!${NC}"
echo ""
echo "  Frontend:  http://localhost:5173"
echo "  API:       http://localhost:8080/api"
echo "  Swagger:   http://localhost:8080/swagger-ui.html"
echo "  Oracle:    localhost:1521/FREEPDB1"
echo ""
echo "  Press Ctrl+C to stop all services"
echo "============================================"

# Trap to clean up
trap "echo ''; echo 'Shutting down...'; kill $API_PID $WEB_PID 2>/dev/null; docker compose -f docker-compose.db.yml down; echo 'Done.'; exit 0" SIGINT SIGTERM

wait
