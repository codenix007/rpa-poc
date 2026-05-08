-- ============================================================
-- Resource Allocation System — Oracle Database Schema
-- File: db/init/01_create_schema.sql
-- ============================================================

-- ===================== SEQUENCES =====================
CREATE SEQUENCE seq_project       START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_resource      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_hourly_rate   START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_allocation    START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_alloc_month   START WITH 1 INCREMENT BY 1 NOCACHE;

-- ===================== TABLES =====================

CREATE TABLE projects (
    id              NUMBER(19)      DEFAULT seq_project.NEXTVAL PRIMARY KEY,
    project_name    VARCHAR2(200)   NOT NULL,
    project_code    VARCHAR2(50)    NOT NULL UNIQUE,
    slt_name        VARCHAR2(200)   NOT NULL,
    department      VARCHAR2(100),
    status          VARCHAR2(30)    DEFAULT 'ACTIVE' NOT NULL,
    start_date      DATE,
    end_date        DATE,
    description     VARCHAR2(1000),
    created_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    updated_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    created_by      VARCHAR2(100)   DEFAULT 'SYSTEM',
    CONSTRAINT chk_project_status CHECK (status IN ('ACTIVE','PLANNING','ON_HOLD','COMPLETED','ARCHIVED')),
    CONSTRAINT chk_project_dates  CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE resources (
    id              NUMBER(19)      DEFAULT seq_resource.NEXTVAL PRIMARY KEY,
    full_name       VARCHAR2(200)   NOT NULL,
    employee_id     VARCHAR2(50)    UNIQUE,
    email           VARCHAR2(200)   NOT NULL UNIQUE,
    role_title      VARCHAR2(150)   NOT NULL,
    department      VARCHAR2(100),
    is_active       NUMBER(1)       DEFAULT 1 NOT NULL,
    created_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    updated_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT chk_resource_active CHECK (is_active IN (0,1))
);

CREATE TABLE hourly_rates (
    id              NUMBER(19)      DEFAULT seq_hourly_rate.NEXTVAL PRIMARY KEY,
    rate_value      NUMBER(10,2)    NOT NULL UNIQUE,
    rate_label      VARCHAR2(50),
    is_active       NUMBER(1)       DEFAULT 1 NOT NULL,
    created_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT chk_rate_positive CHECK (rate_value > 0),
    CONSTRAINT chk_rate_active   CHECK (is_active IN (0,1))
);

CREATE TABLE allocations (
    id              NUMBER(19)      DEFAULT seq_allocation.NEXTVAL PRIMARY KEY,
    resource_id     NUMBER(19)      NOT NULL,
    project_id      NUMBER(19)      NOT NULL,
    hourly_rate_id  NUMBER(19)      NOT NULL,
    allocation_year NUMBER(4)       NOT NULL,
    notes           VARCHAR2(500),
    is_active       NUMBER(1)       DEFAULT 1 NOT NULL,
    created_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    updated_at      TIMESTAMP       DEFAULT SYSTIMESTAMP NOT NULL,
    created_by      VARCHAR2(100)   DEFAULT 'SYSTEM',
    CONSTRAINT fk_alloc_resource  FOREIGN KEY (resource_id)    REFERENCES resources(id),
    CONSTRAINT fk_alloc_project   FOREIGN KEY (project_id)     REFERENCES projects(id),
    CONSTRAINT fk_alloc_rate      FOREIGN KEY (hourly_rate_id) REFERENCES hourly_rates(id),
    CONSTRAINT uk_alloc_unique    UNIQUE (resource_id, project_id, allocation_year),
    CONSTRAINT chk_alloc_active   CHECK (is_active IN (0,1))
);

CREATE TABLE allocation_months (
    id              NUMBER(19)      DEFAULT seq_alloc_month.NEXTVAL PRIMARY KEY,
    allocation_id   NUMBER(19)      NOT NULL,
    month_number    NUMBER(2)       NOT NULL,
    fraction        NUMBER(3,2)     DEFAULT 0 NOT NULL,
    CONSTRAINT fk_am_allocation   FOREIGN KEY (allocation_id) REFERENCES allocations(id) ON DELETE CASCADE,
    CONSTRAINT uk_am_unique       UNIQUE (allocation_id, month_number),
    CONSTRAINT chk_am_month       CHECK (month_number BETWEEN 1 AND 12),
    CONSTRAINT chk_am_fraction    CHECK (fraction BETWEEN 0 AND 1)
);

-- ===================== INDEXES =====================
CREATE INDEX idx_alloc_resource   ON allocations(resource_id);
CREATE INDEX idx_alloc_project    ON allocations(project_id);
CREATE INDEX idx_alloc_year       ON allocations(allocation_year);
CREATE INDEX idx_am_allocation    ON allocation_months(allocation_id);
CREATE INDEX idx_project_status   ON projects(status);
CREATE INDEX idx_resource_active  ON resources(is_active);

-- ===================== VIEWS =====================

CREATE OR REPLACE VIEW vw_resource_capacity AS
SELECT
    r.id              AS resource_id,
    r.full_name       AS resource_name,
    r.role_title,
    a.allocation_year,
    am.month_number,
    SUM(am.fraction)  AS total_fraction
FROM resources r
JOIN allocations a       ON a.resource_id = r.id AND a.is_active = 1
JOIN allocation_months am ON am.allocation_id = a.id
GROUP BY r.id, r.full_name, r.role_title, a.allocation_year, am.month_number;

CREATE OR REPLACE VIEW vw_allocation_costs AS
SELECT
    a.id              AS allocation_id,
    r.full_name       AS resource_name,
    p.project_name,
    p.slt_name,
    hr.rate_value     AS hourly_rate,
    a.allocation_year,
    am.month_number,
    am.fraction,
    ROUND(am.fraction * 22 * 8 * hr.rate_value, 2) AS monthly_cost
FROM allocations a
JOIN resources r        ON r.id  = a.resource_id
JOIN projects p         ON p.id  = a.project_id
JOIN hourly_rates hr    ON hr.id = a.hourly_rate_id
JOIN allocation_months am ON am.allocation_id = a.id
WHERE a.is_active = 1;

-- ===================== TRIGGERS =====================

CREATE OR REPLACE TRIGGER trg_projects_updated
BEFORE UPDATE ON projects FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

CREATE OR REPLACE TRIGGER trg_allocations_updated
BEFORE UPDATE ON allocations FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

CREATE OR REPLACE TRIGGER trg_resources_updated
BEFORE UPDATE ON resources FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

-- ===================== STORED PROCEDURE =====================

CREATE OR REPLACE PROCEDURE sp_validate_allocation(
    p_resource_id   IN NUMBER,
    p_year          IN NUMBER,
    p_month         IN NUMBER,
    p_new_fraction  IN NUMBER,
    p_exclude_alloc IN NUMBER DEFAULT NULL,
    p_is_valid      OUT NUMBER,
    p_current_total OUT NUMBER
) AS
    v_existing NUMBER(5,2);
BEGIN
    SELECT NVL(SUM(am.fraction), 0) INTO v_existing
    FROM allocations a
    JOIN allocation_months am ON am.allocation_id = a.id
    WHERE a.resource_id    = p_resource_id
      AND a.allocation_year = p_year
      AND am.month_number   = p_month
      AND a.is_active       = 1
      AND (p_exclude_alloc IS NULL OR a.id != p_exclude_alloc);
    p_current_total := v_existing;
    IF (v_existing + p_new_fraction) > 1.0 THEN p_is_valid := 0;
    ELSE p_is_valid := 1;
    END IF;
END;
/
