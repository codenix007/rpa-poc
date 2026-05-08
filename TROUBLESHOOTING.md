# Troubleshooting

## Oracle Database

**Container shows "Created" but never starts:**
```bash
docker compose down -v
docker compose -f docker-compose.db.yml up    # foreground, watch logs
```

**"ORA-01017: invalid username/password":**
User hasn't been created. Run:
```bash
echo "
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TRIGGER, CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
" | docker exec -i resourcealloc-oracle sqlplus -S sys/oracle123@//localhost:1521/FREEPDB1 as sysdba
```

**"ORA-00942: table or view does not exist":**
```bash
docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/01_create_schema.sql
docker exec -i resourcealloc-oracle sqlplus -S RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 @/opt/oracle/scripts/startup/02_seed_data.sql
```

**"ORA-00955: name already used":**
Schema already exists. To reset:
```bash
echo "DROP USER RESOURCE_ALLOC CASCADE;" | docker exec -i resourcealloc-oracle sqlplus -S sys/oracle123@//localhost:1521/FREEPDB1 as sysdba
# Then re-run user creation + schema scripts
```

**Port 1521 in use:**
```bash
lsof -i :1521
# Kill the process or change port in docker-compose.db.yml
```

**"the input device is not a TTY":**
Use `docker exec -i` (not `-it`) when piping SQL with `echo "..." |`.

---

## Spring Boot API

**"Connection refused" / "Network Adapter could not establish the connection":**
- Oracle isn't ready yet — wait for `healthy` in `docker ps`
- Restart API: `docker compose restart resourcealloc-api`
- In Docker, API uses hostname `oracle-db`, not `localhost`

**Port 8080 in use:**
```bash
lsof -i :8080
# Or change in application.yml: server.port: 8081
```

---

## React Frontend

**"Network Error" / CORS errors:**
- Ensure API is running at `http://localhost:8080`
- Check `.env`: `VITE_API_BASE_URL=http://localhost:8080/api`
- Open browser DevTools (F12) → Console for details

**Blank page:**
```bash
cd packages/resourcealloc-web
rm -rf node_modules
npm install
npm run dev
```

**Port 5173 in use:**
```bash
npm run dev -- --port 5174
```

---

## Allocation Errors

**"Total allocation would be X.XX (exceeds 1.0)":**
The resource is already allocated for that month. Check the Capacity page or look at the inline capacity warnings in the allocation form.

**"Project code already exists":**
Each project needs a unique code.

**"Email already exists":**
Each resource needs a unique email.

**Project disabled in dropdown:**
That project already has an allocation for the selected resource. Edit the existing allocation instead, or choose a different project.

---

## Docker (Full Stack)

**Services won't start:**
```bash
docker compose down -v
docker compose up --build
```

**Check individual logs:**
```bash
docker logs -f resourcealloc-oracle
docker logs -f resourcealloc-api
docker logs -f resourcealloc-web
```

**Rebuild just the frontend after code changes:**
```bash
docker compose up resourcealloc-web --build
```
