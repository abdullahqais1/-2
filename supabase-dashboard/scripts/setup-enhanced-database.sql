-- Create employees table with employee_id
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contract_end DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table with new status options
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  details TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'completed' CHECK (status IN ('completed', 'short_postponed', 'long_postponed')),
  employee_id VARCHAR(50) REFERENCES employees(employee_id) ON DELETE CASCADE,
  employee_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Create work_sessions table for tracking work hours
CREATE TABLE IF NOT EXISTS work_sessions (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(50) REFERENCES employees(employee_id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  total_hours DECIMAL(5,2),
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample employees with employee IDs
INSERT INTO employees (employee_id, name) VALUES
('EMP001', 'John Smith'),
('EMP002', 'Sarah Johnson'),
('EMP003', 'Michael Brown'),
('EMP004', 'Emily Davis'),
('EMP005', 'David Wilson'),
('EMP006', 'Lisa Anderson');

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

-- Insert sample tasks with new status options
INSERT INTO tasks (customer_name, title, details, status, employee_id, employee_name) VALUES
('ABC Corporation', 'Website Development', 'Develop a responsive corporate website with modern design', 'completed', 'EMP001', 'John Smith'),
('XYZ Industries', 'Brand Identity Design', 'Create logo and brand guidelines for the company', 'short_postponed', 'EMP002', 'Sarah Johnson'),
('Tech Solutions Ltd', 'Social Media Management', 'Manage social media accounts and content creation', 'completed', 'EMP003', 'Michael Brown'),
('Global Services Inc', 'Mobile App Development', 'Develop iOS and Android mobile application', 'long_postponed', 'EMP004', 'Emily Davis'),
('Digital Marketing Co', 'System Update', 'Update existing management system with new features', 'completed', 'EMP005', 'David Wilson'),
('Innovation Hub', 'E-commerce Platform', 'Build online shopping platform with payment integration', 'short_postponed', 'EMP006', 'Lisa Anderson'),
('Smart Systems', 'Database Optimization', 'Optimize database performance and queries', 'completed', 'EMP001', 'John Smith'),
('Future Technologies', 'API Integration', 'Integrate third-party APIs for enhanced functionality', 'long_postponed', 'EMP002', 'Sarah Johnson');

-- Insert sample work sessions
INSERT INTO work_sessions (employee_id, start_time, end_time, total_hours, date) VALUES
('EMP001', '2024-01-15 09:00:00', '2024-01-15 17:30:00', 8.5, '2024-01-15'),
('EMP002', '2024-01-15 08:30:00', '2024-01-15 17:00:00', 8.5, '2024-01-15'),
('EMP003', '2024-01-15 09:15:00', '2024-01-15 18:00:00', 8.75, '2024-01-15'),
('EMP004', '2024-01-15 08:45:00', '2024-01-15 17:15:00', 8.5, '2024-01-15'),
('EMP005', '2024-01-15 09:00:00', '2024-01-15 17:45:00', 8.75, '2024-01-15'),
('EMP006', '2024-01-15 08:30:00', '2024-01-15 17:30:00', 9.0, '2024-01-15');
