# 🆘 Troubleshooting

## Oracle Database

### Container won't start
```bash
# Check logs
docker logs resourcealloc-oracle

# Restart fresh
docker compose -f docker-compose.db.yml down -v
docker compose -f docker-compose.db.yml up -d
```

### "ORA-01017: invalid username/password"
The user hasn't been created yet. Connect as SYSDBA first:
```bash
docker exec -it resourcealloc-oracle sqlplus sys/oracle123@//localhost:1521/FREEPDB1 as sysdba
```
Then create the user (see QUICK_START.md Step 2).

### "ORA-00942: table or view does not exist"
Schema hasn't been initialized. Run:
```bash
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
docker exec -it resourcealloc-oracle sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

### Port 1521 already in use
```bash
lsof -i :1521
# Kill the process or change the port in docker-compose.db.yml
```

---

## Spring Boot API

### "Connection refused" to Oracle
- Ensure Oracle container is running: `docker ps | grep oracle`
- Wait for healthcheck to pass (~2 minutes on first start)
- Check `application.yml` connection settings match your Oracle setup

### API starts but returns 500 errors
Check the Spring Boot logs for Hibernate errors. Common issues:
- Schema not created → run `01_create_schema.sql`
- Column mismatch → ensure entity column names match Oracle table columns (case-sensitive)

### Maven build fails
```bash
# Clear cache and rebuild
mvn clean package -U
```

### Port 8080 in use
```bash
lsof -i :8080
# Kill or change port in application.yml: server.port: 8081
```

---

## React Frontend

### "Network Error" or CORS errors
- Ensure API is running at `http://localhost:8080`
- Check `.env` has correct `VITE_API_BASE_URL`
- Verify CORS is configured in `WebConfig.java`

### Blank page after `npm run dev`
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### TypeScript errors
```bash
# Check for type issues
npx tsc --noEmit
```

### Port 5173 in use
```bash
# Vite will auto-increment, but you can force it:
npm run dev -- --port 5174
```

---

## Docker Compose (Full Stack)

### Services won't start
```bash
# Full rebuild
docker compose down -v
docker compose up --build

# Check individual service logs
docker logs resourcealloc-oracle
docker logs resourcealloc-api
docker logs resourcealloc-web
```

### API can't connect to DB in Docker
When running in Docker, the API uses `oracle-db` as hostname (not `localhost`).
Ensure `DB_HOST=oracle-db` is set in `docker-compose.yml`.

---

## Common Allocation Errors

### "total allocation would be X.XX (exceeds 1.0)"
A resource is already allocated for that month across other projects. Check the Capacity tab to see current utilization, then reduce the fraction.

### "Project code already exists"
Project codes must be unique. Use a different code (e.g., `PRJ-PHOENIX-2`).

### "Email already exists"
Each resource must have a unique email address.
