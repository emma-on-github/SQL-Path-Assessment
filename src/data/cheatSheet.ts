import { CheatSheetEntry } from '../types/sql';

export interface ExecutionOrderStep {
  step: number;
  clause: string;
  purpose: string;
}

export const SQL_EXECUTION_ORDER: ExecutionOrderStep[] = [
  {
    step: 1,
    clause: 'FROM',
    purpose: 'Selects the primary base table for the query.',
  },
  {
    step: 2,
    clause: 'JOIN',
    purpose: 'Combines rows from related tables using ON conditions.',
  },
  {
    step: 3,
    clause: 'WHERE',
    purpose: 'Filters individual rows before any grouping occurs.',
  },
  {
    step: 4,
    clause: 'GROUP BY',
    purpose: 'Buckets remaining rows into groups sharing key columns.',
  },
  {
    step: 5,
    clause: 'HAVING',
    purpose: 'Filters aggregated groups after GROUP BY has run.',
  },
  {
    step: 6,
    clause: 'SELECT',
    purpose: 'Computes expressions, window functions, and column aliases.',
  },
  {
    step: 7,
    clause: 'ORDER BY',
    purpose: 'Sorts the final result rows using columns or aliases.',
  },
  {
    step: 8,
    clause: 'LIMIT',
    purpose: 'Caps the output to the top N rows after sorting.',
  },
];

export const CHEAT_SHEET_ENTRIES: CheatSheetEntry[] = [
  // =========================================================================
  // BEGINNER
  // =========================================================================
  {
    id: 'cs-b1',
    level: 'Beginner',
    title: 'SELECT & Column Aliases',
    summary: 'Choose specific columns and rename them cleanly in the output.',
    syntax: `SELECT col_a AS alias_a, col_b
FROM table_name;`,
    example: `SELECT title AS book_title, price
FROM products;`,
  },
  {
    id: 'cs-b2',
    level: 'Beginner',
    title: 'WHERE with AND, OR, IN & LIKE',
    summary: 'Filter rows with compound logic, membership lists, and wildcard patterns.',
    syntax: `SELECT *
FROM table_name
WHERE col_a IN ('val1', 'val2')
  AND col_b LIKE '%pattern%';`,
    example: `SELECT full_name, email
FROM customers
WHERE loyalty_tier IN ('Gold', 'Silver')
  AND email LIKE '%.co.uk';`,
  },
  {
    id: 'cs-b3',
    level: 'Beginner',
    title: 'ORDER BY & LIMIT',
    summary: 'Sort rows deterministically across one or more columns and keep top N rows.',
    syntax: `SELECT col_a, col_b
FROM table_name
ORDER BY col_a DESC, col_b ASC
LIMIT 5;`,
    example: `SELECT full_name, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
LIMIT 4;`,
  },
  {
    id: 'cs-b4',
    level: 'Beginner',
    title: 'Aggregates & GROUP BY / HAVING',
    summary: 'Summarise buckets of rows and filter groups using HAVING.',
    syntax: `SELECT group_col, COUNT(*) AS row_count, ROUND(AVG(num_col), 2) AS avg_val
FROM table_name
GROUP BY group_col
HAVING COUNT(*) >= 2;`,
    example: `SELECT category, COUNT(*) AS book_count, ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2;`,
  },

  // =========================================================================
  // INTERMEDIATE
  // =========================================================================
  {
    id: 'cs-i1',
    level: 'Intermediate',
    title: 'INNER JOIN Across Related Tables',
    summary: 'Keep only rows with matching foreign/primary keys across tables.',
    syntax: `SELECT a.col, b.col
FROM table_a a
INNER JOIN table_b b ON a.key_id = b.key_id;`,
    example: `SELECT e.full_name, d.dept_name
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id;`,
  },
  {
    id: 'cs-i2',
    level: 'Intermediate',
    title: 'LEFT JOIN Anti-Join (IS NULL)',
    summary: 'Preserve all left-table rows and isolate records with zero matches.',
    syntax: `SELECT a.id, a.name
FROM table_a a
LEFT JOIN table_b b ON a.id = b.a_id
WHERE b.id IS NULL;`,
    example: `SELECT c.customer_id, c.full_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
  },
  {
    id: 'cs-i3',
    level: 'Intermediate',
    title: 'Conditional Branching with CASE WHEN',
    summary: 'Categorise rows or calculate conditional metrics inline.',
    syntax: `SELECT
  col,
  CASE
    WHEN condition_1 THEN 'Label A'
    WHEN condition_2 THEN 'Label B'
    ELSE 'Other'
  END AS category_label
FROM table_name;`,
    example: `SELECT
  title,
  CASE
    WHEN price >= 30 THEN 'Premium'
    ELSE 'Standard'
  END AS price_tier
FROM products;`,
  },
  {
    id: 'cs-i4',
    level: 'Intermediate',
    title: 'Scalar Subqueries & CTEs (WITH)',
    summary: 'Compare rows against dynamic benchmarks or build readable named steps.',
    syntax: `WITH step_one AS (
  SELECT key_id, SUM(amount) AS total_amt
  FROM child_table
  GROUP BY key_id
)
SELECT p.name, s.total_amt
FROM parent_table p
INNER JOIN step_one s ON p.id = s.key_id;`,
    example: `WITH order_totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT o.order_id, ot.items_total
FROM orders o
INNER JOIN order_totals ot ON o.order_id = ot.order_id;`,
  },

  // =========================================================================
  // ADVANCED
  // =========================================================================
  {
    id: 'cs-a1',
    level: 'Advanced',
    title: 'Ranking Windows (ROW_NUMBER & DENSE_RANK)',
    summary: 'Rank rows inside partitions without collapsing detail rows.',
    syntax: `SELECT
  group_col,
  metric,
  ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY metric DESC) AS rn,
  DENSE_RANK() OVER (PARTITION BY group_col ORDER BY metric DESC) AS dr
FROM table_name;`,
    example: `SELECT
  category,
  title,
  price,
  DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank
FROM products;`,
  },
  {
    id: 'cs-a2',
    level: 'Advanced',
    title: 'Partitioned Running Totals',
    summary: 'Accumulate sums over ordered rows within each partition.',
    syntax: `SELECT
  entity_id,
  event_date,
  amount,
  SUM(amount) OVER (
    PARTITION BY entity_id
    ORDER BY event_date ASC, id ASC
  ) AS running_total
FROM transactions;`,
    example: `SELECT
  customer_id,
  order_date,
  SUM(order_total) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ) AS running_spend
FROM completed_orders;`,
  },
  {
    id: 'cs-a3',
    level: 'Advanced',
    title: 'Period-over-Period with LAG & LEAD',
    summary: 'Access prior or subsequent row values in the same result set.',
    syntax: `SELECT
  period,
  revenue,
  LAG(revenue) OVER (ORDER BY period ASC) AS prev_revenue,
  LEAD(revenue) OVER (ORDER BY period ASC) AS next_revenue
FROM monthly_summary;`,
    example: `SELECT
  order_month,
  monthly_revenue,
  LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month
FROM monthly_sales;`,
  },
  {
    id: 'cs-a4',
    level: 'Advanced',
    title: 'Correlated EXISTS & Share of Total OVER ()',
    summary: 'Test existence per outer row or divide by a window grand total.',
    syntax: `SELECT p.id, p.name
FROM parent p
WHERE EXISTS (
  SELECT 1 FROM child c WHERE c.parent_id = p.id
);

-- Share of grand total:
ROUND(100.0 * group_val / SUM(group_val) OVER (), 2)`,
    example: `SELECT c.customer_id, c.full_name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.customer_id AND o.status = 'Completed'
);`,
  },
];
