-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contract_end DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  hours_worked INTEGER DEFAULT 0,
  monthly_tasks INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT false,
  hours_spent DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample data
INSERT INTO customers (name, contract_end, is_active) VALUES
('مطعم الرافدين', '2025-07-15', true),
('شركة النور للتجارة', '2025-05-20', true),
('مؤسسة الأمل', '2024-12-30', false),
('مكتب الهندسة المتقدمة', '2025-08-10', true),
('صيدلية الشفاء', '2024-11-15', false);

INSERT INTO employees (name, username, password, hours_worked, monthly_tasks) VALUES
('علي أحمد', 'ali', '1', 160, 25),
('فاطمة حسن', 'fatima', '2', 150, 20),
('محمد علي', 'mohammed', '3', 140, 18),
('زينب عمر', 'zainab', '4', 170, 22),
('أحمد خليل', 'ahmed', '5', 155, 19);

INSERT INTO tasks (employee_id, customer_id, title, completed, hours_spent) VALUES
(1, 1, 'تطوير موقع المطعم', true, 8),
(1, 2, 'تصميم هوية بصرية', false, 4),
(2, 3, 'إدارة وسائل التواصل', true, 6),
(2, 4, 'تطوير تطبيق جوال', false, 12),
(3, 5, 'تحديث النظام', true, 5);
