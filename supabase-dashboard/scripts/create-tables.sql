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
  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  term VARCHAR(50) DEFAULT 'قصير',
  completed BOOLEAN DEFAULT false,
  hours_spent DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample customers
INSERT INTO customers (name, contract_end, is_active) VALUES
('مطعم الرافدين', '2025-07-15', true),
('شركة النور للتجارة', '2025-05-20', true),
('مؤسسة الأمل', '2024-12-30', false),
('مكتب الهندسة المتقدمة', '2025-08-10', true),
('صيدلية الشفاء', '2024-11-15', false),
('الشركة العامة للنقل', '2025-09-20', true),
('مستشفى الحكمة', '2025-06-30', true),
('معهد التدريب المهني', '2024-10-15', false);

-- Insert sample employees
INSERT INTO employees (name, username, password, hours_worked, monthly_tasks) VALUES
('علي أحمد', 'ali', '1', 160, 25),
('فاطمة حسن', 'fatima', '2', 150, 20),
('محمد علي', 'mohammed', '3', 140, 18),
('زينب عمر', 'zainab', '4', 170, 22),
('أحمد خليل', 'ahmed', '5', 155, 19),
('مريم سعيد', 'maryam', '6', 145, 16);

-- Insert sample tasks
INSERT INTO tasks (customer_id, employee_id, title, description, term, completed, hours_spent) VALUES
(1, 1, 'تطوير موقع المطعم', 'إنشاء موقع إلكتروني للمطعم مع نظام الطلبات', 'طويل', true, 40),
(2, 2, 'تصميم هوية بصرية', 'تصميم شعار وهوية بصرية للشركة', 'قصير', false, 15),
(3, 3, 'إدارة وسائل التواصل', 'إدارة حسابات التواصل الاجتماعي', 'قصير', true, 20),
(4, 4, 'تطوير تطبيق جوال', 'تطوير تطبيق جوال للمكتب الهندسي', 'طويل', false, 60),
(5, 5, 'تحديث النظام', 'تحديث نظام إدارة الصيدلية', 'قصير', true, 25),
(6, 6, 'تصميم موقع النقل', 'تصميم موقع إلكتروني لشركة النقل', 'طويل', false, 35);
