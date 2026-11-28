import { TableMeta } from '../types/sql';

export const SEED_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  dept_name TEXT NOT NULL,
  location TEXT NOT NULL,
  annual_budget REAL NOT NULL
);

CREATE TABLE employees (
  emp_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  dept_id INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  salary REAL NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  joined_date TEXT NOT NULL,
  loyalty_tier TEXT NOT NULL
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock_qty INTEGER NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  shipping_cost REAL NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_items (
  item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO departments (dept_id, dept_name, location, annual_budget) VALUES
  (1, 'Engineering', 'London', 420000),
  (2, 'Curation & Editorial', 'Edinburgh', 260000),
  (3, 'Customer Experience', 'Manchester', 195000),
  (4, 'Operations & Logistics', 'Bristol', 310000);

INSERT INTO employees (emp_id, full_name, role, dept_id, hire_date, salary) VALUES
  (101, 'Hannah Patel', 'Lead Data Engineer', 1, '2021-03-15', 74000),
  (102, 'Owen Griffiths', 'Backend Developer', 1, '2022-07-01', 61000),
  (103, 'Claire Beaumont', 'Senior Commissioning Editor', 2, '2020-01-20', 58000),
  (104, 'Marcus Reid', 'Catalogue Curator', 2, '2023-02-10', 44000),
  (105, 'Priya Nair', 'Support Lead', 3, '2021-11-08', 46000),
  (106, 'Liam O''Connor', 'Customer Specialist', 3, '2024-04-03', 35000),
  (107, 'Nadia Kowalski', 'Supply Chain Manager', 4, '2020-09-14', 56000),
  (108, 'Tariq Al-Mansoor', 'Fulfilment Analyst', 4, '2023-06-19', 42000);

INSERT INTO customers (customer_id, full_name, email, city, country, joined_date, loyalty_tier) VALUES
  (1, 'Alice Thornton', 'alice.thornton@example.co.uk', 'London', 'United Kingdom', '2024-01-12', 'Gold'),
  (2, 'Benjamin Shaw', 'ben.shaw@example.co.uk', 'Manchester', 'United Kingdom', '2024-02-18', 'Silver'),
  (3, 'Chloe Dubois', 'chloe.dubois@example.fr', 'Lyon', 'France', '2024-03-05', 'Gold'),
  (4, 'Daniel Evans', 'daniel.evans@example.co.uk', 'Cardiff', 'United Kingdom', '2024-04-22', 'Bronze'),
  (5, 'Elena Rossi', 'elena.rossi@example.it', 'Milan', 'Italy', '2024-05-14', 'Silver'),
  (6, 'Freya Lindqvist', 'freya.l@example.se', 'Stockholm', 'Sweden', '2024-06-09', 'Gold'),
  (7, 'George Mercer', 'george.mercer@example.co.uk', 'Bristol', 'United Kingdom', '2024-07-19', 'Bronze'),
  (8, 'Imogen Vance', 'imogen.vance@example.co.uk', 'Edinburgh', 'United Kingdom', '2024-08-30', 'Silver'),
  (9, 'Jonas Weber', 'jonas.weber@example.de', 'Berlin', 'Germany', '2024-09-11', 'Bronze'),
  (10, 'Kiera Gallagher', 'kiera.g@example.ie', 'Dublin', 'Ireland', '2024-10-03', 'Bronze');

INSERT INTO products (product_id, title, author, category, price, stock_qty) VALUES
  (1, 'Designing Data Systems', 'Martin Vance', 'Data & Tech', 38.00, 42),
  (2, 'Practical SQL Patterns', 'Elena Vance', 'Data & Tech', 32.50, 28),
  (3, 'The Glass Observatory', 'Clara Finch', 'Fiction', 16.00, 65),
  (4, 'Northern Harbour', 'David Kerr', 'Fiction', 14.50, 19),
  (5, 'A Brief History of Maps', 'Julian Mercer', 'History', 24.00, 31),
  (6, 'Empires of Paper', 'Sora Takahashi', 'History', 28.00, 14),
  (7, 'Quantum Foundations', 'Dr. R. Singh', 'Science', 34.00, 22),
  (8, 'The Ocean Clock', 'Maya Lin', 'Science', 21.50, 50),
  (9, 'Clean Python Recipes', 'Arthur Doyle', 'Data & Tech', 29.00, 37),
  (10, 'Letters from Lisbon', 'Sofia Almeida', 'Fiction', 18.00, 8);

INSERT INTO orders (order_id, customer_id, order_date, status, shipping_cost) VALUES
  (1001, 1, '2025-01-08', 'Completed', 0.00),
  (1002, 2, '2025-01-14', 'Completed', 4.50),
  (1003, 3, '2025-01-22', 'Completed', 6.00),
  (1004, 1, '2025-02-04', 'Completed', 0.00),
  (1005, 4, '2025-02-11', 'Cancelled', 4.50),
  (1006, 5, '2025-02-19', 'Completed', 6.00),
  (1007, 6, '2025-03-03', 'Completed', 0.00),
  (1008, 2, '2025-03-15', 'Shipped', 4.50),
  (1009, 3, '2025-03-21', 'Completed', 6.00),
  (1010, 8, '2025-04-02', 'Completed', 4.50),
  (1011, 1, '2025-04-16', 'Completed', 0.00),
  (1012, 6, '2025-04-24', 'Shipped', 0.00),
  (1013, 7, '2025-05-05', 'Completed', 4.50),
  (1014, 5, '2025-05-12', 'Completed', 6.00);

INSERT INTO order_items (item_id, order_id, product_id, quantity, unit_price) VALUES
  (1, 1001, 1, 1, 38.00),
  (2, 1001, 3, 2, 16.00),
  (3, 1002, 2, 1, 32.50),
  (4, 1003, 5, 1, 24.00),
  (5, 1003, 7, 1, 34.00),
  (6, 1004, 9, 2, 29.00),
  (7, 1005, 4, 1, 14.50),
  (8, 1006, 6, 1, 28.00),
  (9, 1006, 8, 1, 21.50),
  (10, 1007, 1, 2, 38.00),
  (11, 1008, 3, 1, 16.00),
  (12, 1008, 4, 2, 14.50),
  (13, 1009, 2, 1, 32.50),
  (14, 1009, 9, 1, 29.00),
  (15, 1010, 8, 2, 21.50),
  (16, 1011, 7, 1, 34.00),
  (17, 1011, 5, 1, 24.00),
  (18, 1012, 1, 1, 38.00),
  (19, 1012, 2, 1, 32.50),
  (20, 1013, 3, 3, 16.00),
  (21, 1014, 6, 2, 28.00),
  (22, 1014, 7, 1, 34.00);
`;

export const TABLE_SCHEMAS: TableMeta[] = [
  {
    name: 'customers',
    description: 'Registered bookshop readers across the UK and Europe.',
    columns: [
      { name: 'customer_id', type: 'INTEGER', key: 'PK' },
      { name: 'full_name', type: 'TEXT' },
      { name: 'email', type: 'TEXT' },
      { name: 'city', type: 'TEXT' },
      { name: 'country', type: 'TEXT' },
      { name: 'joined_date', type: 'TEXT' },
      { name: 'loyalty_tier', type: 'TEXT' },
    ],
  },
  {
    name: 'products',
    description: 'Bookshop catalogue with categories, pricing, and stock levels.',
    columns: [
      { name: 'product_id', type: 'INTEGER', key: 'PK' },
      { name: 'title', type: 'TEXT' },
      { name: 'author', type: 'TEXT' },
      { name: 'category', type: 'TEXT' },
      { name: 'price', type: 'REAL' },
      { name: 'stock_qty', type: 'INTEGER' },
    ],
  },
  {
    name: 'orders',
    description: 'Customer order headers with status, date, and shipping fee.',
    columns: [
      { name: 'order_id', type: 'INTEGER', key: 'PK' },
      { name: 'customer_id', type: 'INTEGER', key: 'FK', references: 'customers.customer_id' },
      { name: 'order_date', type: 'TEXT' },
      { name: 'status', type: 'TEXT' },
      { name: 'shipping_cost', type: 'REAL' },
    ],
  },
  {
    name: 'order_items',
    description: 'Individual book line items belonging to each order.',
    columns: [
      { name: 'item_id', type: 'INTEGER', key: 'PK' },
      { name: 'order_id', type: 'INTEGER', key: 'FK', references: 'orders.order_id' },
      { name: 'product_id', type: 'INTEGER', key: 'FK', references: 'products.product_id' },
      { name: 'quantity', type: 'INTEGER' },
      { name: 'unit_price', type: 'REAL' },
    ],
  },
  {
    name: 'departments',
    description: 'Internal bookshop company teams and annual budgets.',
    columns: [
      { name: 'dept_id', type: 'INTEGER', key: 'PK' },
      { name: 'dept_name', type: 'TEXT' },
      { name: 'location', type: 'TEXT' },
      { name: 'annual_budget', type: 'REAL' },
    ],
  },
  {
    name: 'employees',
    description: 'Bookshop staff linked to their respective departments.',
    columns: [
      { name: 'emp_id', type: 'INTEGER', key: 'PK' },
      { name: 'full_name', type: 'TEXT' },
      { name: 'role', type: 'TEXT' },
      { name: 'dept_id', type: 'INTEGER', key: 'FK', references: 'departments.dept_id' },
      { name: 'hire_date', type: 'TEXT' },
      { name: 'salary', type: 'REAL' },
    ],
  },
];
