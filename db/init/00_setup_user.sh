#!/bin/bash
# ============================================================
# Oracle auto-init script
# Runs automatically on first container startup
# Location: db/init/00_setup_user.sh
# ============================================================

echo "=========================================="
echo "  Setting up RESOURCE_ALLOC schema..."
echo "=========================================="

# Create user and grant privileges
sqlplus sys/${ORACLE_PWD}@//localhost:1521/FREEPDB1 as sysdba <<SQL
CREATE USER RESOURCE_ALLOC IDENTIFIED BY alloc123;
GRANT CONNECT TO RESOURCE_ALLOC;
GRANT RESOURCE TO RESOURCE_ALLOC;
GRANT CREATE VIEW TO RESOURCE_ALLOC;
GRANT CREATE SEQUENCE TO RESOURCE_ALLOC;
GRANT CREATE TRIGGER TO RESOURCE_ALLOC;
GRANT CREATE PROCEDURE TO RESOURCE_ALLOC;
ALTER USER RESOURCE_ALLOC QUOTA UNLIMITED ON USERS;
EXIT;
SQL

echo ">>> User created. Running schema..."

# Run schema creation
sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 <<SQL
@/opt/oracle/scripts/startup/01_create_schema.sql
EXIT;
SQL

echo ">>> Schema created. Running seed data..."

# Run seed data
sqlplus RESOURCE_ALLOC/alloc123@//localhost:1521/FREEPDB1 <<SQL
@/opt/oracle/scripts/startup/02_seed_data.sql
EXIT;
SQL

echo "=========================================="
echo "  RESOURCE_ALLOC schema ready!"
echo "=========================================="
