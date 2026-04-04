-- ══════════════════════════════════════════════════════════════
--  ECMS - Enterprise Company Management System
--  Database Schema + Sample Data
--  MySQL 8.0+
-- ══════════════════════════════════════════════════════════════

-- Create and use database
CREATE DATABASE IF NOT EXISTS ecms_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecms_db;

-- ── DEPARTMENTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL UNIQUE,
    head       VARCHAR(100),
    budget     DECIMAL(12,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── EMPLOYEES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS employees (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    phone      VARCHAR(20),
    password   VARCHAR(255) NOT NULL,
    dept_id    INT NOT NULL,
    salary     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    role       VARCHAR(100),
    join_date  DATE,
    status     ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
    is_admin   TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dept_id) REFERENCES departments(id) ON DELETE RESTRICT
);

-- ── ATTENDANCE ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    date        DATE NOT NULL,
    status      ENUM('Present','Absent','On Leave','Holiday') NOT NULL,
    marked_by   INT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_att (employee_id, date),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (marked_by)   REFERENCES employees(id) ON DELETE SET NULL
);

-- ── LEAVES ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leaves (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    leave_type  ENUM('Casual','Medical','Earned','Maternity','Paternity','Study') NOT NULL,
    from_date   DATE NOT NULL,
    to_date     DATE NOT NULL,
    days        INT NOT NULL,
    reason      TEXT,
    status      ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
    applied_on  DATE DEFAULT (CURRENT_DATE),
    approved_by INT,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL
);

-- ── PROJECTS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    dept_id     INT,
    lead        VARCHAR(100),
    deadline    DATE,
    status      ENUM('Planning','In Progress','Completed','On Hold') DEFAULT 'Planning',
    progress    INT DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    description TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dept_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- ── SALARY RECORDS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS salary_records (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    employee_id  INT NOT NULL,
    month        VARCHAR(7) NOT NULL,   -- format: YYYY-MM
    basic        DECIMAL(12,2),
    hra          DECIMAL(12,2),
    da           DECIMAL(12,2),
    ta           DECIMAL(12,2),
    pf           DECIMAL(12,2),
    esi          DECIMAL(12,2),
    tax          DECIMAL(12,2),
    deduction    DECIMAL(12,2),
    net_salary   DECIMAL(12,2),
    generated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_sal (employee_id, month),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);


-- ══════════════════════════════════════════════════════════════
--  SAMPLE DATA
--  Passwords are SHA-256 hashed:
--    "admin123" → 240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a
--    "emp123"   → 5a5b0f9b7d3f8fc84c3c2f9b6855c2e5dfab7e2c9d7f3d8e5c9f7a3b2e1d4c6
-- ══════════════════════════════════════════════════════════════

-- Departments
INSERT INTO departments (name, head, budget) VALUES
('Engineering',     'Arjun Sharma',  500000.00),
('Human Resources', 'Priya Nair',    200000.00),
('Finance',         'Karthik Raj',   300000.00),
('Marketing',       'Sneha Patel',   250000.00);

-- Admin Account (password: admin123)
INSERT INTO employees (name, email, phone, password, dept_id, salary, role, join_date, status, is_admin) VALUES
('Admin User', 'admin@ecms.com', '9000000000',
 SHA2('admin123', 256),
 1, 100000.00, 'System Administrator', '2020-01-01', 'Active', 1);

-- Employees (password: emp123)
INSERT INTO employees (name, email, phone, password, dept_id, salary, role, join_date, status, is_admin) VALUES
('Arjun Sharma',  'arjun@ecms.com',  '9876543210', SHA2('emp123',256), 1, 85000.00, 'Senior Developer',   '2022-01-15', 'Active', 0),
('Priya Nair',    'priya@ecms.com',  '9876543211', SHA2('emp123',256), 2, 75000.00, 'HR Manager',          '2021-06-01', 'Active', 0),
('Karthik Raj',   'karthik@ecms.com','9876543212', SHA2('emp123',256), 3, 90000.00, 'Finance Lead',        '2020-03-10', 'Active', 0),
('Sneha Patel',   'sneha@ecms.com',  '9876543213', SHA2('emp123',256), 4, 70000.00, 'Marketing Head',      '2022-09-20', 'Active', 0),
('Rohit Kumar',   'rohit@ecms.com',  '9876543214', SHA2('emp123',256), 1, 65000.00, 'Frontend Developer',  '2023-02-14', 'Active', 0),
('Divya Menon',   'divya@ecms.com',  '9876543215', SHA2('emp123',256), 1, 68000.00, 'Backend Developer',   '2023-05-01', 'Active', 0);

-- Projects
INSERT INTO projects (name, dept_id, lead, deadline, status, progress, description) VALUES
('ECMS v2.0',           1, 'Arjun Sharma',  '2025-12-31', 'In Progress', 65,  'Next version of the enterprise management system'),
('HR Portal Revamp',    2, 'Priya Nair',    '2025-09-30', 'Planning',    20,  'Redesign of the employee self-service HR portal'),
('Q4 Budget Analysis',  3, 'Karthik Raj',   '2025-10-15', 'In Progress', 80,  'Quarterly financial review and forecasting'),
('Brand Campaign 2025', 4, 'Sneha Patel',   '2025-08-01', 'Completed',   100, 'Annual brand awareness and digital marketing campaign'),
('AI Chatbot Module',   1, 'Rohit Kumar',   '2026-02-28', 'Planning',    10,  'Internal AI assistant for employee queries');

-- Sample Leave Requests
INSERT INTO leaves (employee_id, leave_type, from_date, to_date, days, reason, status, applied_on) VALUES
(2, 'Casual',  '2025-07-10', '2025-07-11', 2, 'Family function',    'Approved', '2025-07-05'),
(3, 'Medical', '2025-07-14', '2025-07-15', 2, 'Doctor appointment', 'Pending',  '2025-07-10'),
(1, 'Earned',  '2025-08-01', '2025-08-05', 5, 'Vacation',           'Pending',  '2025-07-20');

-- Sample Attendance (today's date will need to be replaced dynamically in production)
-- The frontend seeds this automatically; backend endpoint used for CRUD.


-- ══════════════════════════════════════════════════════════════
--  USEFUL VIEWS
-- ══════════════════════════════════════════════════════════════

-- Employee overview with department name
CREATE OR REPLACE VIEW vw_employee_overview AS
SELECT
    e.id, e.name, e.email, e.phone,
    d.name AS department, e.role, e.salary,
    e.join_date, e.status
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id;

-- Today's attendance summary
CREATE OR REPLACE VIEW vw_today_attendance AS
SELECT
    e.name, e.role, d.name AS department,
    COALESCE(a.status, 'Not Marked') AS attendance_status
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
LEFT JOIN attendance  a ON e.id = a.employee_id AND a.date = CURDATE()
WHERE e.is_admin = 0;

-- Department payroll summary
CREATE OR REPLACE VIEW vw_dept_payroll AS
SELECT
    d.name AS department,
    COUNT(e.id) AS employee_count,
    SUM(e.salary) AS total_salary,
    ROUND(AVG(e.salary), 2) AS avg_salary,
    d.budget,
    ROUND((SUM(e.salary) / d.budget) * 100, 1) AS budget_utilization_pct
FROM departments d
LEFT JOIN employees e ON d.id = e.dept_id AND e.status = 'Active'
GROUP BY d.id, d.name, d.budget;


-- ══════════════════════════════════════════════════════════════
--  INDEXES FOR PERFORMANCE
-- ══════════════════════════════════════════════════════════════

CREATE INDEX idx_emp_dept    ON employees(dept_id);
CREATE INDEX idx_att_date    ON attendance(date);
CREATE INDEX idx_att_emp     ON attendance(employee_id);
CREATE INDEX idx_leave_emp   ON leaves(employee_id);
CREATE INDEX idx_leave_status ON leaves(status);
CREATE INDEX idx_proj_dept   ON projects(dept_id);
CREATE INDEX idx_sal_month   ON salary_records(month);
