import { CourseModule, Lesson } from '../types/sql';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 1,
    level: 'Beginner',
    title: 'Module 1: Beginner SQL Foundations',
    subtitle: 'Lessons 1–6',
    description:
      'Learn how to retrieve specific columns, filter rows accurately, sort outputs, and summarise tables with aggregate functions and GROUP BY.',
  },
  {
    id: 2,
    level: 'Intermediate',
    title: 'Module 2: Intermediate SQL Queries',
    subtitle: 'Lessons 7–12',
    description:
      'Connect normalised tables using INNER JOIN and LEFT JOIN, apply conditional CASE WHEN logic, write subqueries, and structure queries with CTEs.',
  },
  {
    id: 3,
    level: 'Advanced',
    title: 'Module 3: Advanced SQL Analytics',
    subtitle: 'Lessons 13–18',
    description:
      'Master analytical window functions (ROW_NUMBER, DENSE_RANK, running SUM, LAG/LEAD), correlated EXISTS checks, and multi-step CTE pipelines.',
  },
];

export const LESSONS: Lesson[] = [
  // =========================================================================
  // MODULE 1: BEGINNER SQL FOUNDATIONS (Lessons 1–6)
  // =========================================================================
  {
    id: 'm1-l1',
    moduleId: 1,
    number: 1,
    title: 'Selecting Columns & Aliases',
    topic: 'SELECT · AS',
    explanation:
      'Every SQL data retrieval query starts with SELECT to specify which columns you want to read, followed by FROM to name the source table. Naming only the columns you need keeps queries readable and avoids transferring unnecessary data. You can also rename any output column for clarity using the AS keyword, which creates an alias for the duration of that query.',
    syntaxExample: `SELECT
  title AS book_title,
  price AS retail_price
FROM products;`,
    practicalTip:
      'In production queries, always list explicit column names instead of SELECT * so downstream reports never break if a table gains new columns.',
    activeTables: ['products'],
    prompt:
      'Return the title (aliased as book_title), category, and price for every book in the products table, ordered by product_id ascending.',
    starterQuery: `SELECT
  title AS book_title,
  category
FROM products
ORDER BY product_id ASC;`,
    hint: 'Add price to the SELECT column list after category, keeping the alias book_title on title.',
    solutionQuery: `SELECT
  title AS book_title,
  category,
  price
FROM products
ORDER BY product_id ASC;`,
  },
  {
    id: 'm1-l2',
    moduleId: 1,
    number: 2,
    title: 'Filtering Rows with WHERE',
    topic: 'WHERE · Comparison Operators',
    explanation:
      'The WHERE clause filters rows before they are returned, keeping only records that satisfy a logical condition. You can compare text values using = or !=, and compare numbers or UK BS ISO 8601 dates (YYYY-MM-DD) using >, >=, <, and <=. Remember that SQLite text comparisons in WHERE use single quotes around string literals.',
    syntaxExample: `SELECT full_name, salary
FROM employees
WHERE salary >= 55000
ORDER BY salary DESC;`,
    practicalTip:
      'Although everyday UK dates are written DD/MM/YYYY, store and compare database dates in BS ISO 8601 format (YYYY-MM-DD) so alphabetical order matches chronological order.',
    activeTables: ['products'],
    prompt:
      'Retrieve title, category, and price from products where price is strictly greater than 25.00, sorted by price ascending.',
    starterQuery: `SELECT title, category, price
FROM products
-- Add your WHERE filter here
ORDER BY price ASC;`,
    hint: 'Use WHERE price > 25.00 between the FROM and ORDER BY clauses.',
    solutionQuery: `SELECT title, category, price
FROM products
WHERE price > 25.00
ORDER BY price ASC;`,
  },
  {
    id: 'm1-l3',
    moduleId: 1,
    number: 3,
    title: 'Compound Filters & Pattern Matching',
    topic: 'AND · OR · IN · LIKE',
    explanation:
      'Real-world questions rarely rely on a single condition. You can combine multiple tests with AND (both must be true), OR (at least one must be true), and IN (matches any value in a list). For partial text searches, LIKE matches patterns where % represents zero or more characters and _ represents a single character.',
    syntaxExample: `SELECT full_name, city, loyalty_tier
FROM customers
WHERE loyalty_tier IN ('Gold', 'Silver')
  AND email LIKE '%.co.uk';`,
    practicalTip:
      'Always wrap OR conditions in parentheses whenever you combine them with AND, because AND binds more tightly than OR in SQL.',
    activeTables: ['customers'],
    prompt:
      'Find the customer_id, full_name, city, and loyalty_tier of customers whose loyalty_tier is in (\'Gold\', \'Silver\') AND whose email ends with \'.co.uk\', ordered by customer_id ascending.',
    starterQuery: `SELECT customer_id, full_name, city, loyalty_tier
FROM customers
WHERE loyalty_tier IN ('Gold', 'Silver')
ORDER BY customer_id ASC;`,
    hint: "Add AND email LIKE '%.co.uk' to the WHERE clause.",
    solutionQuery: `SELECT customer_id, full_name, city, loyalty_tier
FROM customers
WHERE loyalty_tier IN ('Gold', 'Silver')
  AND email LIKE '%.co.uk'
ORDER BY customer_id ASC;`,
  },
  {
    id: 'm1-l4',
    moduleId: 1,
    number: 4,
    title: 'Sorting & Limiting Results',
    topic: 'ORDER BY · LIMIT',
    explanation:
      'SQL tables have no guaranteed physical row order unless you explicitly specify ORDER BY. You can sort by multiple columns (for example, department ascending and salary descending to break ties cleanly). Adding LIMIT N at the end of the query caps the output to the first N rows after sorting.',
    syntaxExample: `SELECT full_name, role, salary
FROM employees
ORDER BY salary DESC, full_name ASC
LIMIT 3;`,
    practicalTip:
      'Always include a deterministic tie-breaker column (like emp_id or title) in ORDER BY when using LIMIT so top-N results are repeatable.',
    activeTables: ['employees'],
    prompt:
      'List the top 4 highest-paid employees (returning full_name, role, and salary), sorted by salary descending and emp_id ascending as a tie-breaker.',
    starterQuery: `SELECT full_name, role, salary
FROM employees
ORDER BY salary DESC
LIMIT 4;`,
    hint: 'Add emp_id ASC as a second sort column inside ORDER BY: ORDER BY salary DESC, emp_id ASC.',
    solutionQuery: `SELECT full_name, role, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
LIMIT 4;`,
  },
  {
    id: 'm1-l5',
    moduleId: 1,
    number: 5,
    title: 'Aggregate Summary Functions',
    topic: 'COUNT · SUM · AVG · ROUND',
    explanation:
      'Aggregate functions collapse multiple rows into a single summary metric. COUNT(*) counts rows, SUM(col) totals numeric values, AVG(col) computes the arithmetic mean, and MIN/MAX find extremes. Wrapping AVG() inside ROUND(value, 2) keeps decimal output clean and readable for financial or operational metrics.',
    syntaxExample: `SELECT
  COUNT(*) AS total_books,
  ROUND(AVG(price), 2) AS avg_price,
  SUM(stock_qty) AS total_units
FROM products;`,
    practicalTip:
      'COUNT(*) counts all rows including NULLs, whereas COUNT(column_name) skips rows where that specific column is NULL.',
    activeTables: ['employees'],
    prompt:
      'Calculate the total number of employees (aliased as staff_count), the rounded average salary to 2 decimal places (avg_salary), and the total payroll (total_payroll) across the employees table.',
    starterQuery: `SELECT
  COUNT(*) AS staff_count,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees;`,
    hint: 'Include SUM(salary) AS total_payroll as the third column in the SELECT list.',
    solutionQuery: `SELECT
  COUNT(*) AS staff_count,
  ROUND(AVG(salary), 2) AS avg_salary,
  SUM(salary) AS total_payroll
FROM employees;`,
  },
  {
    id: 'm1-l6',
    moduleId: 1,
    number: 6,
    title: 'Grouping Data with GROUP BY & HAVING',
    topic: 'GROUP BY · HAVING',
    explanation:
      'GROUP BY partitions rows into buckets that share the same value (such as book category or loyalty tier) before running aggregate functions on each bucket. While WHERE filters individual rows before grouping, HAVING filters entire groups after aggregation. Every non-aggregated column in SELECT must appear in the GROUP BY clause.',
    syntaxExample: `SELECT
  category,
  COUNT(*) AS book_count,
  ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY book_count DESC;`,
    practicalTip:
      'Remember the execution order: WHERE runs before GROUP BY, and HAVING runs after GROUP BY.',
    activeTables: ['products'],
    prompt:
      'Group products by category and return category, book_count (COUNT(*)), and avg_price (ROUND(AVG(price), 2)) only for categories with at least 2 books and avg_price above 20.00, sorted by avg_price descending.',
    starterQuery: `SELECT
  category,
  COUNT(*) AS book_count,
  ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY avg_price DESC;`,
    hint: 'Extend the HAVING clause with AND AVG(price) > 20.00.',
    solutionQuery: `SELECT
  category,
  COUNT(*) AS book_count,
  ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2 AND AVG(price) > 20.00
ORDER BY avg_price DESC;`,
  },

  // =========================================================================
  // MODULE 2: INTERMEDIATE SQL QUERIES (Lessons 7–12)
  // =========================================================================
  {
    id: 'm2-l7',
    moduleId: 2,
    number: 7,
    title: 'Combining Tables with INNER JOIN',
    topic: 'INNER JOIN · ON',
    explanation:
      'Relational databases split entities into separate tables to eliminate duplicate data—for example, employees store a dept_id rather than repeating the department name and location on every row. INNER JOIN reunites two tables where their key columns match. Using short table aliases (such as e and d) keeps multi-table queries concise and unambiguous.',
    syntaxExample: `SELECT
  e.full_name,
  e.role,
  d.dept_name
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.emp_id ASC;`,
    practicalTip:
      'Always qualify column names with table aliases (e.full_name, d.dept_name) in joins so SQL never raises an ambiguous column error.',
    activeTables: ['employees', 'departments'],
    prompt:
      'Join employees and departments to return e.full_name, e.role, d.dept_name, and d.location for employees earning at least 50000, ordered by e.salary descending.',
    starterQuery: `SELECT
  e.full_name,
  e.role,
  d.dept_name,
  d.location
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.salary DESC;`,
    hint: 'Add WHERE e.salary >= 50000 after the JOIN clause.',
    solutionQuery: `SELECT
  e.full_name,
  e.role,
  d.dept_name,
  d.location
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
WHERE e.salary >= 50000
ORDER BY e.salary DESC;`,
  },
  {
    id: 'm2-l8',
    moduleId: 2,
    number: 8,
    title: 'Finding Unmatched Rows with LEFT JOIN',
    topic: 'LEFT JOIN · IS NULL',
    explanation:
      'While INNER JOIN drops rows without a match, LEFT JOIN keeps every row from the left table and fills unmatched right-table columns with NULL. This makes LEFT JOIN paired with WHERE right_table.key IS NULL the classic pattern for finding records with zero activity—such as customers who have never placed an order or books that have never sold.',
    syntaxExample: `SELECT c.customer_id, c.full_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;`,
    practicalTip:
      'When counting matches in a LEFT JOIN, count the right table primary key (COUNT(o.order_id)) rather than COUNT(*), because COUNT(*) counts unmatched rows as 1.',
    activeTables: ['customers', 'orders'],
    prompt:
      'Find all customers who have never placed an order. Return customer_id, full_name, and city, ordered by customer_id ascending.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.city
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
ORDER BY c.customer_id ASC;`,
    hint: 'Add WHERE o.order_id IS NULL before ORDER BY so only customers without any matching order remain.',
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.city
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;`,
  },
  {
    id: 'm2-l9',
    moduleId: 2,
    number: 9,
    title: 'Multi-Table Joins Across Orders & Items',
    topic: 'Chained JOINs · Aggregations',
    explanation:
      'Real analytical queries frequently chain three or four tables together. In our bookshop schema, orders connect customers to order_items, and order_items connect to products. By chaining JOIN clauses and multiplying quantity * unit_price, you can compute exact revenue per category or per customer while excluding cancelled orders.',
    syntaxExample: `SELECT
  p.category,
  SUM(oi.quantity * oi.unit_price) AS gross_revenue
FROM order_items oi
INNER JOIN orders o ON oi.order_id = o.order_id
INNER JOIN products p ON oi.product_id = p.product_id
WHERE o.status != 'Cancelled'
GROUP BY p.category;`,
    practicalTip:
      'Notice we use oi.unit_price rather than p.price for order revenue, because historical order line items preserve the price paid at checkout.',
    activeTables: ['orders', 'order_items', 'products'],
    prompt:
      'Compute total units_sold (SUM(oi.quantity)) and total revenue (ROUND(SUM(oi.quantity * oi.unit_price), 2)) per product category, excluding Cancelled orders. Sort by revenue descending.',
    starterQuery: `SELECT
  p.category,
  SUM(oi.quantity) AS units_sold,
  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM order_items oi
INNER JOIN orders o ON oi.order_id = o.order_id
INNER JOIN products p ON oi.product_id = p.product_id
GROUP BY p.category
ORDER BY revenue DESC;`,
    hint: "Filter out cancelled orders using WHERE o.status != 'Cancelled' before GROUP BY.",
    solutionQuery: `SELECT
  p.category,
  SUM(oi.quantity) AS units_sold,
  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM order_items oi
INNER JOIN orders o ON oi.order_id = o.order_id
INNER JOIN products p ON oi.product_id = p.product_id
WHERE o.status != 'Cancelled'
GROUP BY p.category
ORDER BY revenue DESC;`,
  },
  {
    id: 'm2-l10',
    moduleId: 2,
    number: 10,
    title: 'Conditional Logic with CASE WHEN',
    topic: 'CASE WHEN · ELSE · END',
    explanation:
      'CASE WHEN brings if/else branching directly inside SQL expressions. Each WHEN condition is evaluated in order from top to bottom, returning the result of the first matching branch or falling back to ELSE. You can use CASE WHEN both to label rows into readable tiers and inside SUM(CASE WHEN ... THEN 1 ELSE 0 END) to build pivot-style counts.',
    syntaxExample: `SELECT
  title,
  price,
  CASE
    WHEN price >= 30 THEN 'Premium'
    WHEN price >= 20 THEN 'Standard'
    ELSE 'Budget'
  END AS price_band
FROM products;`,
    practicalTip:
      'Always check the strictest or highest threshold first inside CASE WHEN because SQL stops evaluating as soon as the first WHEN matches.',
    activeTables: ['products'],
    prompt:
      'Classify every product into a stock_status: "Low Stock" when stock_qty < 15, "Adequate" when stock_qty BETWEEN 15 AND 35, and "Well Stocked" otherwise. Return product_id, title, stock_qty, and stock_status ordered by product_id ascending.',
    starterQuery: `SELECT
  product_id,
  title,
  stock_qty,
  CASE
    WHEN stock_qty < 15 THEN 'Low Stock'
    ELSE 'Well Stocked'
  END AS stock_status
FROM products
ORDER BY product_id ASC;`,
    hint: "Add WHEN stock_qty <= 35 THEN 'Adequate' between the first WHEN and ELSE.",
    solutionQuery: `SELECT
  product_id,
  title,
  stock_qty,
  CASE
    WHEN stock_qty < 15 THEN 'Low Stock'
    WHEN stock_qty <= 35 THEN 'Adequate'
    ELSE 'Well Stocked'
  END AS stock_status
FROM products
ORDER BY product_id ASC;`,
  },
  {
    id: 'm2-l11',
    moduleId: 2,
    number: 11,
    title: 'Scalar & List Subqueries',
    topic: 'Subqueries · WHERE IN',
    explanation:
      'A subquery is a SELECT statement nested inside parentheses inside another query. A scalar subquery returns a single value (such as the company average salary) so you can compare rows against a dynamic benchmark. A list subquery returns a single column of multiple values for use with IN or NOT IN.',
    syntaxExample: `SELECT full_name, salary
FROM employees
WHERE salary > (
  SELECT AVG(salary) FROM employees
)
ORDER BY salary DESC;`,
    practicalTip:
      'Avoid NOT IN with a subquery that could return NULL values, because any NULL in the list causes NOT IN to evaluate to unknown and return zero rows.',
    activeTables: ['products'],
    prompt:
      'Return title, category, and price for all books whose price is strictly greater than the average price across all products, sorted by price descending and product_id ascending.',
    starterQuery: `SELECT title, category, price
FROM products
WHERE price > (
  -- Write scalar subquery for average price
)
ORDER BY price DESC, product_id ASC;`,
    hint: 'Use (SELECT AVG(price) FROM products) inside the WHERE comparison.',
    solutionQuery: `SELECT title, category, price
FROM products
WHERE price > (
  SELECT AVG(price) FROM products
)
ORDER BY price DESC, product_id ASC;`,
  },
  {
    id: 'm2-l12',
    moduleId: 2,
    number: 12,
    title: 'Common Table Expressions (WITH / CTEs)',
    topic: 'WITH · CTEs',
    explanation:
      'A Common Table Expression (CTE) defined with WITH names a temporary result set that exists only for a single query. Unlike deeply nested subqueries, CTEs let you read complex transformations top-to-bottom like clean building blocks. You can aggregate order totals inside a CTE first, then join or filter those totals in the main SELECT.',
    syntaxExample: `WITH order_totals AS (
  SELECT
    order_id,
    SUM(quantity * unit_price) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT o.order_id, ot.items_total
FROM orders o
INNER JOIN order_totals ot ON o.order_id = ot.order_id;`,
    practicalTip:
      'Give each CTE a descriptive noun phrase (like order_totals or active_customers) so any colleague reading the query immediately understands its grain.',
    activeTables: ['orders', 'order_items', 'customers'],
    prompt:
      'Using a CTE named order_totals, compute the items_total (ROUND(SUM(quantity * unit_price), 2)) for each order_id, then join orders and customers to return order_id, full_name, status, and items_total for Completed orders with items_total >= 55.00, ordered by items_total DESC, order_id ASC.',
    starterQuery: `WITH order_totals AS (
  SELECT
    order_id,
    ROUND(SUM(quantity * unit_price), 2) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT
  o.order_id,
  c.full_name,
  o.status,
  ot.items_total
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id
INNER JOIN order_totals ot ON o.order_id = ot.order_id
ORDER BY ot.items_total DESC, o.order_id ASC;`,
    hint: "Add WHERE o.status = 'Completed' AND ot.items_total >= 55.00 before ORDER BY.",
    solutionQuery: `WITH order_totals AS (
  SELECT
    order_id,
    ROUND(SUM(quantity * unit_price), 2) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT
  o.order_id,
  c.full_name,
  o.status,
  ot.items_total
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id
INNER JOIN order_totals ot ON o.order_id = ot.order_id
WHERE o.status = 'Completed'
  AND ot.items_total >= 55.00
ORDER BY ot.items_total DESC, o.order_id ASC;`,
  },

  // =========================================================================
  // MODULE 3: ADVANCED SQL ANALYTICS (Lessons 13–18)
  // =========================================================================
  {
    id: 'm3-l13',
    moduleId: 3,
    number: 13,
    title: 'Ranking with ROW_NUMBER & DENSE_RANK',
    topic: 'Window Functions · OVER',
    explanation:
      'Window functions calculate values across related rows without collapsing them into one row per group like GROUP BY does. The OVER (PARTITION BY ... ORDER BY ...) clause defines the window frame. ROW_NUMBER() assigns a unique sequential integer (1, 2, 3...) within each partition, whereas DENSE_RANK() assigns identical ranks to ties without skipping numbers.',
    syntaxExample: `SELECT
  category,
  title,
  price,
  DENSE_RANK() OVER (
    PARTITION BY category
    ORDER BY price DESC
  ) AS price_rank
FROM products;`,
    practicalTip:
      'Use ROW_NUMBER() when you need exactly one row per group (such as latest order per customer), and DENSE_RANK() when tied values should share the same rank.',
    activeTables: ['employees', 'departments'],
    prompt:
      'Rank employees within each department by salary descending. Return d.dept_name, e.full_name, e.salary, and dept_rank using DENSE_RANK() OVER (PARTITION BY d.dept_id ORDER BY e.salary DESC), ordered by d.dept_name ASC, dept_rank ASC, e.emp_id ASC.',
    starterQuery: `SELECT
  d.dept_name,
  e.full_name,
  e.salary,
  DENSE_RANK() OVER (
    -- Partition by department and order by salary DESC
  ) AS dept_rank
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY d.dept_name ASC, dept_rank ASC, e.emp_id ASC;`,
    hint: 'Inside OVER (...), write PARTITION BY d.dept_id ORDER BY e.salary DESC.',
    solutionQuery: `SELECT
  d.dept_name,
  e.full_name,
  e.salary,
  DENSE_RANK() OVER (
    PARTITION BY d.dept_id
    ORDER BY e.salary DESC
  ) AS dept_rank
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY d.dept_name ASC, dept_rank ASC, e.emp_id ASC;`,
  },
  {
    id: 'm3-l14',
    moduleId: 3,
    number: 14,
    title: 'Partitioned Running Totals',
    topic: 'SUM() OVER (PARTITION BY ... ORDER BY ...)',
    explanation:
      'Combining SUM(col) with OVER (PARTITION BY group ORDER BY sort_col) turns a standard sum into a cumulative running total. For each row, SQLite sums every row from the start of that partition up to the current row in sort order. Always include a unique column like order_id in the window ORDER BY so rows on the same date stay deterministic.',
    syntaxExample: `SELECT
  customer_id,
  order_id,
  order_date,
  SUM(order_total) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ) AS running_spend
FROM customer_orders;`,
    practicalTip:
      'If you omit ORDER BY inside SUM() OVER (PARTITION BY ...), SQL computes the entire partition total on every row instead of a running total.',
    activeTables: ['orders', 'order_items'],
    prompt:
      'Using a CTE for order_totals (excluding Cancelled orders), calculate each customer\'s cumulative running_spend ordered chronologically. Return customer_id, order_id, order_date, order_total, and running_spend (rounded to 2 decimals), ordered by customer_id ASC, order_date ASC, order_id ASC.',
    starterQuery: `WITH order_totals AS (
  SELECT
    o.customer_id,
    o.order_id,
    o.order_date,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS order_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY o.customer_id, o.order_id, o.order_date
)
SELECT
  customer_id,
  order_id,
  order_date,
  order_total,
  ROUND(SUM(order_total) OVER (
    -- Add PARTITION BY and ORDER BY
  ), 2) AS running_spend
FROM order_totals
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
    hint: 'Inside OVER (...), add PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC.',
    solutionQuery: `WITH order_totals AS (
  SELECT
    o.customer_id,
    o.order_id,
    o.order_date,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS order_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY o.customer_id, o.order_id, o.order_date
)
SELECT
  customer_id,
  order_id,
  order_date,
  order_total,
  ROUND(SUM(order_total) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ), 2) AS running_spend
FROM order_totals
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
  },
  {
    id: 'm3-l15',
    moduleId: 3,
    number: 15,
    title: 'Period-over-Period Analysis with LAG',
    topic: 'LAG · LEAD · Monthly Trends',
    explanation:
      'LAG(col, 1) looks backwards one row in the window partition to retrieve the previous period\'s value, while LEAD(col, 1) peeks forward to the next row. This eliminates messy self-joins when comparing month-over-month revenue or consecutive customer purchases. The first row in a partition returns NULL for LAG unless you supply a default third argument.',
    syntaxExample: `SELECT
  order_month,
  monthly_revenue,
  LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue
FROM monthly_sales;`,
    practicalTip:
      'Extract YYYY-MM months in SQLite cleanly with substr(order_date, 1, 7) or strftime(\'%Y-%m\', order_date), and format UK display dates (DD/MM/YYYY) with strftime(\'%d/%m/%Y\', order_date).',
    activeTables: ['orders', 'order_items'],
    prompt:
      'Aggregate non-cancelled order revenue by month (substr(o.order_date, 1, 7) AS order_month). Return order_month, monthly_revenue, prev_month_revenue (via LAG), and revenue_change (ROUND(monthly_revenue - LAG(...), 2)), ordered by order_month ASC.',
    starterQuery: `WITH monthly_sales AS (
  SELECT
    substr(o.order_date, 1, 7) AS order_month,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS monthly_revenue
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY substr(o.order_date, 1, 7)
)
SELECT
  order_month,
  monthly_revenue
  -- Add prev_month_revenue and revenue_change using LAG(monthly_revenue) OVER (ORDER BY order_month ASC)
FROM monthly_sales
ORDER BY order_month ASC;`,
    hint: 'Add LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue and ROUND(monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY order_month ASC), 2) AS revenue_change after monthly_revenue.',
    solutionQuery: `WITH monthly_sales AS (
  SELECT
    substr(o.order_date, 1, 7) AS order_month,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS monthly_revenue
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY substr(o.order_date, 1, 7)
)
SELECT
  order_month,
  monthly_revenue,
  LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue,
  ROUND(
    monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY order_month ASC),
    2
  ) AS revenue_change
FROM monthly_sales
ORDER BY order_month ASC;`,
  },
  {
    id: 'm3-l16',
    moduleId: 3,
    number: 16,
    title: 'Correlated Subqueries with EXISTS',
    topic: 'EXISTS · NOT EXISTS',
    explanation:
      'Unlike a standalone subquery, a correlated subquery references a column from the outer query and runs logically once per candidate row. EXISTS returns true as soon as the inner query finds at least one matching row—making it both expressive and safe against NULL traps. Use NOT EXISTS to verify that no qualifying child records exist.',
    syntaxExample: `SELECT p.product_id, p.title
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  WHERE oi.product_id = p.product_id
);`,
    practicalTip:
      'Inside EXISTS (SELECT 1 ...), the selected column is ignored—SQL only checks whether at least one row satisfies the WHERE condition.',
    activeTables: ['customers', 'orders'],
    prompt:
      'Use EXISTS to find all customers who have placed at least one Completed order. Return customer_id, full_name, and loyalty_tier ordered by customer_id ASC.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.loyalty_tier
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
)
ORDER BY c.customer_id ASC;`,
    hint: "Add AND o.status = 'Completed' inside the EXISTS subquery.",
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.loyalty_tier
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.status = 'Completed'
)
ORDER BY c.customer_id ASC;`,
  },
  {
    id: 'm3-l17',
    moduleId: 3,
    number: 17,
    title: 'Chained CTE Analytical Pipelines',
    topic: 'Multi-CTE · Top-N Per Group',
    explanation:
      'Production analytics rarely fit cleanly into a single SELECT. By chaining multiple CTEs separated by commas, you can separate data preparation (CTE 1: join and aggregate), analytical enrichment (CTE 2: rank with window functions), and final presentation (outer SELECT: filter rank = 1). This pattern solves classic "top-selling item per category" problems with total clarity.',
    syntaxExample: `WITH product_sales AS (
  SELECT p.category, p.title, SUM(oi.quantity) AS units
  FROM products p
  JOIN order_items oi ON p.product_id = oi.product_id
  GROUP BY p.category, p.title
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC) AS rn
  FROM product_sales
)
SELECT category, title, units FROM ranked WHERE rn = 1;`,
    practicalTip:
      'Because SQL does not allow window functions directly inside a WHERE clause, wrapping the window function inside a CTE and filtering rn = 1 in the next step is the standard SQL idiom.',
    activeTables: ['products', 'order_items', 'orders'],
    prompt:
      'Find the single highest-revenue book in each category (excluding Cancelled orders). Use chained CTEs to compute revenue per book, rank them with ROW_NUMBER() (tie-break by product_id ASC), and return category, title, and revenue ordered by category ASC.',
    starterQuery: `WITH book_revenue AS (
  SELECT
    p.product_id,
    p.category,
    p.title,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
  FROM products p
  INNER JOIN order_items oi ON p.product_id = oi.product_id
  INNER JOIN orders o ON oi.order_id = o.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY p.product_id, p.category, p.title
),
ranked_books AS (
  SELECT
    category,
    title,
    revenue,
    ROW_NUMBER() OVER (
      PARTITION BY category
      ORDER BY revenue DESC, product_id ASC
    ) AS rn
  FROM book_revenue
)
SELECT category, title, revenue
FROM ranked_books
-- Filter for the top ranked book per category
ORDER BY category ASC;`,
    hint: 'Add WHERE rn = 1 before ORDER BY category ASC.',
    solutionQuery: `WITH book_revenue AS (
  SELECT
    p.product_id,
    p.category,
    p.title,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
  FROM products p
  INNER JOIN order_items oi ON p.product_id = oi.product_id
  INNER JOIN orders o ON oi.order_id = o.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY p.product_id, p.category, p.title
),
ranked_books AS (
  SELECT
    category,
    title,
    revenue,
    ROW_NUMBER() OVER (
      PARTITION BY category
      ORDER BY revenue DESC, product_id ASC
    ) AS rn
  FROM book_revenue
)
SELECT category, title, revenue
FROM ranked_books
WHERE rn = 1
ORDER BY category ASC;`,
  },
  {
    id: 'm3-l18',
    moduleId: 3,
    number: 18,
    title: 'Revenue Share & Cohort Contribution',
    topic: 'SUM() OVER () · Percentage Share',
    explanation:
      'Using an empty OVER () clause lets you compute a grand total across the entire result set while keeping every group row intact. Dividing each group\'s revenue by SUM(revenue) OVER () yields exact percentage contribution without needing a separate subquery or second scan. Always multiply by 100.0 (with a decimal) in SQLite to avoid integer division.',
    syntaxExample: `SELECT
  category,
  revenue,
  ROUND(100.0 * revenue / SUM(revenue) OVER (), 2) AS pct_share
FROM category_revenue;`,
    practicalTip:
      'In SQLite, 5 / 2 evaluates to 2 (integer division), whereas 5.0 / 2 evaluates to 2.5. Multiplying by 100.0 guarantees floating-point accuracy.',
    activeTables: ['customers', 'orders', 'order_items'],
    prompt:
      'Calculate non-cancelled order revenue by customer loyalty_tier. Return loyalty_tier, order_count (COUNT(DISTINCT o.order_id)), tier_revenue, and revenue_share_pct (ROUND(100.0 * tier_revenue / SUM(tier_revenue) OVER (), 2)), ordered by tier_revenue DESC.',
    starterQuery: `WITH tier_totals AS (
  SELECT
    c.loyalty_tier,
    COUNT(DISTINCT o.order_id) AS order_count,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS tier_revenue
  FROM customers c
  INNER JOIN orders o ON c.customer_id = o.customer_id
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY c.loyalty_tier
)
SELECT
  loyalty_tier,
  order_count,
  tier_revenue
  -- Add revenue_share_pct using SUM(tier_revenue) OVER ()
FROM tier_totals
ORDER BY tier_revenue DESC;`,
    hint: 'Add ROUND(100.0 * tier_revenue / SUM(tier_revenue) OVER (), 2) AS revenue_share_pct after tier_revenue.',
    solutionQuery: `WITH tier_totals AS (
  SELECT
    c.loyalty_tier,
    COUNT(DISTINCT o.order_id) AS order_count,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS tier_revenue
  FROM customers c
  INNER JOIN orders o ON c.customer_id = o.customer_id
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY c.loyalty_tier
)
SELECT
  loyalty_tier,
  order_count,
  tier_revenue,
  ROUND(100.0 * tier_revenue / SUM(tier_revenue) OVER (), 2) AS revenue_share_pct
FROM tier_totals
ORDER BY tier_revenue DESC;`,
  },
];
