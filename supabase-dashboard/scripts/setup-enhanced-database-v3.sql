-- Drop existing tables if they exist to start fresh
DROP TABLE IF EXISTS work_sessions CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS customers CASCADE;

-- Create employees table with simple numeric login IDs
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  login_id VARCHAR(10) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create customers table
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contract_end DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enhanced tasks table with creator tracking and due dates
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  details TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'completed' CHECK (status IN ('completed', 'short_postponed', 'long_postponed')),
  created_by_employee_id VARCHAR(50) REFERENCES employees(employee_id) ON DELETE CASCADE,
  created_by_employee_name VARCHAR(255) NOT NULL,
  completed_by_employee_id VARCHAR(50) REFERENCES employees(employee_id) ON DELETE SET NULL,
  completed_by_employee_name VARCHAR(255),
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create work_sessions table for tracking work hours
CREATE TABLE work_sessions (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(50) REFERENCES employees(employee_id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  total_hours DECIMAL(5,2),
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert the 6 employees with login IDs 1-6
INSERT INTO employees (employee_id, name, login_id) VALUES
('EMP001', 'John Smith', '1'),
('EMP002', 'Sarah Johnson', '2'),
('EMP003', 'Michael Brown', '3'),
('EMP004', 'Emily Davis', '4'),
('EMP005', 'David Wilson', '5'),
('EMP006', 'Lisa Anderson', '6');

-- Insert sample customers
INSERT INTO customers (name, contract_end, is_active) VALUES
('ABC Corporation', '2025-07-15', true),
('XYZ Industries', '2025-05-20', true),
('Tech Solutions Ltd', '2024-12-30', false),
('Global Services Inc', '2025-08-10', true),
('Digital Marketing Co', '2024-11-15', false),
('Innovation Hub', '2025-09-20', true),
('Smart Systems', '2025-06-30', true),
('Future Technologies', '2024-10-15', false);

-- Insert sample tasks with creator and completion tracking
INSERT INTO tasks (customer_name, title, details, status, created_by_employee_id, created_by_employee_name, completed_by_employee_id, completed_by_employee_name, due_date, completed_at) VALUES
('ABC Corporation', 'Website Development', 'Develop a responsive corporate website with modern design', 'completed', 'EMP001', 'John Smith', 'EMP001', 'John Smith', NULL, NOW()),
('XYZ Industries', 'Brand Identity Design', 'Create logo and brand guidelines for the company', 'short_postponed', 'EMP002', 'Sarah Johnson', NULL, NULL, '2025-02-15', NULL),
('Tech Solutions Ltd', 'Social Media Management', 'Manage social media accounts and content creation', 'completed', 'EMP003', 'Michael Brown', 'EMP002', 'Sarah Johnson', NULL, NOW()),
('Global Services Inc', 'Mobile App Development', 'Develop iOS and Android mobile application', 'long_postponed', 'EMP004', 'Emily Davis', NULL, NULL, '2025-06-30', NULL),
('Digital Marketing Co', 'System Update', 'Update existing management system with new features', 'completed', 'EMP005', 'David Wilson', 'EMP005', 'David Wilson', NULL, NOW()),
('Innovation Hub', 'E-commerce Platform', 'Build online shopping platform with payment integration', 'short_postponed', 'EMP006', 'Lisa Anderson', NULL, NULL, '2025-03-01', NULL),
('Smart Systems', 'Database Optimization', 'Optimize database performance and queries', 'long_postponed', 'EMP001', 'John Smith', NULL, NULL, '2025-05-15', NULL),
('Future Technologies', 'API Integration', 'Integrate third-party APIs for enhanced functionality', 'long_postponed', 'EMP002', 'Sarah Johnson', NULL, NULL, '2025-04-20', NULL);

-- Insert sample work sessions
INSERT INTO work_sessions (employee_id, start_time, end_time, total_hours, date) VALUES
('EMP001', '2024-01-15 09:00:00', '2024-01-15 17:30:00', 8.5, '2024-01-15'),
('EMP002', '2024-01-15 08:30:00', '2024-01-15 17:00:00', 8.5, '2024-01-15'),
('EMP003', '2024-01-15 09:15:00', '2024-01-15 18:00:00', 8.75, '2024-01-15'),
('EMP004', '2024-01-15 08:45:00', '2024-01-15 17:15:00', 8.5, '2024-01-15'),
('EMP005', '2024-01-15 09:00:00', '2024-01-15 17:45:00', 8.75, '2024-01-15'),
('EMP006', '2024-01-15 08:30:00', '2024-01-15 17:30:00', 9.0, '2024-01-15');
