-- ============================================================
-- Seed Data — db/init/02_seed_data.sql
-- ============================================================

-- Hourly Rates
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 45.00, 'Junior');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 55.00, 'Junior+');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 65.00, 'Mid-Level');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 75.00, 'Mid-Level+');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 85.00, 'Senior');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 95.00, 'Senior+');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 110.00, 'Lead');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 125.00, 'Principal');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 150.00, 'Staff');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 175.00, 'Director');
INSERT INTO hourly_rates (id, rate_value, rate_label) VALUES (seq_hourly_rate.NEXTVAL, 200.00, 'VP');

-- Projects
INSERT INTO projects (id, project_name, project_code, slt_name, department, status, start_date, end_date, description)
VALUES (seq_project.NEXTVAL, 'Project Aurora', 'PRJ-AURORA', 'Sarah Chen', 'Engineering', 'ACTIVE',
        TO_DATE('2026-01-01','YYYY-MM-DD'), TO_DATE('2026-12-31','YYYY-MM-DD'), 'Core platform modernization');

INSERT INTO projects (id, project_name, project_code, slt_name, department, status, start_date, end_date, description)
VALUES (seq_project.NEXTVAL, 'Project Beacon', 'PRJ-BEACON', 'Marcus Rivera', 'Product', 'ACTIVE',
        TO_DATE('2026-03-01','YYYY-MM-DD'), TO_DATE('2026-09-30','YYYY-MM-DD'), 'Customer portal development');

INSERT INTO projects (id, project_name, project_code, slt_name, department, status, start_date, end_date, description)
VALUES (seq_project.NEXTVAL, 'Project Catalyst', 'PRJ-CATALYST', 'Priya Sharma', 'Data Science', 'ACTIVE',
        TO_DATE('2026-02-01','YYYY-MM-DD'), TO_DATE('2026-11-30','YYYY-MM-DD'), 'ML pipeline and analytics');

INSERT INTO projects (id, project_name, project_code, slt_name, department, status, start_date, end_date, description)
VALUES (seq_project.NEXTVAL, 'Project Delta', 'PRJ-DELTA', 'James OBrien', 'Infrastructure', 'PLANNING',
        TO_DATE('2026-06-01','YYYY-MM-DD'), TO_DATE('2026-12-31','YYYY-MM-DD'), 'Cloud migration initiative');

-- Resources
INSERT INTO resources (id, full_name, employee_id, email, role_title, department)
VALUES (seq_resource.NEXTVAL, 'Alex Thompson',  'EMP-001', 'alex.thompson@company.com',  'Senior Engineer',    'Engineering');
INSERT INTO resources (id, full_name, employee_id, email, role_title, department)
VALUES (seq_resource.NEXTVAL, 'Maria Garcia',   'EMP-002', 'maria.garcia@company.com',   'Product Designer',   'Product');
INSERT INTO resources (id, full_name, employee_id, email, role_title, department)
VALUES (seq_resource.NEXTVAL, 'David Kim',      'EMP-003', 'david.kim@company.com',      'Data Analyst',       'Data Science');
INSERT INTO resources (id, full_name, employee_id, email, role_title, department)
VALUES (seq_resource.NEXTVAL, 'Emma Wilson',    'EMP-004', 'emma.wilson@company.com',    'DevOps Engineer',    'Infrastructure');
INSERT INTO resources (id, full_name, employee_id, email, role_title, department)
VALUES (seq_resource.NEXTVAL, 'Raj Patel',      'EMP-005', 'raj.patel@company.com',      'Full Stack Developer','Engineering');

COMMIT;
