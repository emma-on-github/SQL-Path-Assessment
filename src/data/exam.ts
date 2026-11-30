import {
  ExamQuestion,
  ExamQuestionEvaluation,
  ExamSummary,
  ExamTrack,
  SkillLevel,
} from '../types/sql';

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // =========================================================================
  // BEGINNER BAND
  // =========================================================================
  {
    id: 'exam-q1',
    number: 1,
    band: 'Beginner',
    topic: 'SELECT & Column Filtering',
    activeTables: ['customers'],
    expectedColumns: ['customer_id', 'full_name', 'country'],
    prompt:
      'Retrieve customer_id, full_name, and country for all customers from the customers table, ordered by customer_id ascending.',
    starterQuery: `SELECT
  customer_id
  -- Also add full_name and country
FROM customers
ORDER BY customer_id ASC;`,
    solutionQuery: `SELECT
  customer_id,
  full_name,
  country
FROM customers
ORDER BY customer_id ASC;`,
  },
  {
    id: 'exam-q2',
    number: 2,
    band: 'Beginner',
    topic: 'WHERE Compound Conditions (IN & AND)',
    activeTables: ['products'],
    expectedColumns: ['product_id', 'title', 'category', 'price'],
    prompt:
      'Return product_id, title, category, and price from products where category is IN (\'Fiction\', \'Science\') AND price <= 25.00, ordered by product_id ASC.',
    starterQuery: `SELECT product_id, title, category, price
FROM products
-- Add WHERE condition for category and price
ORDER BY product_id ASC;`,
    solutionQuery: `SELECT product_id, title, category, price
FROM products
WHERE category IN ('Fiction', 'Science')
  AND price <= 25.00
ORDER BY product_id ASC;`,
  },
  {
    id: 'exam-q3',
    number: 3,
    band: 'Beginner',
    topic: 'LIKE Pattern Matching',
    activeTables: ['products'],
    expectedColumns: ['product_id', 'title', 'author'],
    prompt:
      'Find all books whose author starts with \'Elena\' OR whose title contains \'Maps\' (using LIKE). Return product_id, title, and author ordered by product_id ASC.',
    starterQuery: `SELECT product_id, title, author
FROM products
-- Add WHERE condition with LIKE and OR
ORDER BY product_id ASC;`,
    solutionQuery: `SELECT product_id, title, author
FROM products
WHERE author LIKE 'Elena%'
   OR title LIKE '%Maps%'
ORDER BY product_id ASC;`,
  },
  {
    id: 'exam-q4',
    number: 4,
    band: 'Beginner',
    topic: 'ORDER BY & LIMIT',
    activeTables: ['products'],
    expectedColumns: ['title', 'category', 'price'],
    prompt:
      'Return the 3 cheapest books in the products table. Show title, category, and price, ordered by price ASC, product_id ASC.',
    starterQuery: `SELECT title, category, price
FROM products
-- Add ORDER BY and LIMIT 3;`,
    solutionQuery: `SELECT title, category, price
FROM products
ORDER BY price ASC, product_id ASC
LIMIT 3;`,
  },
  {
    id: 'exam-q5',
    number: 5,
    band: 'Beginner',
    topic: 'GROUP BY with COUNT & SUM',
    activeTables: ['employees'],
    expectedColumns: ['dept_id', 'headcount', 'total_salary'],
    prompt:
      'Summarise the employees table by dept_id. Return dept_id, COUNT(*) AS headcount, and SUM(salary) AS total_salary, ordered by dept_id ASC.',
    starterQuery: `SELECT
  dept_id,
  COUNT(*) AS headcount
  -- Add SUM(salary) AS total_salary
FROM employees
GROUP BY dept_id
ORDER BY dept_id ASC;`,
    solutionQuery: `SELECT
  dept_id,
  COUNT(*) AS headcount,
  SUM(salary) AS total_salary
FROM employees
GROUP BY dept_id
ORDER BY dept_id ASC;`,
  },

  // =========================================================================
  // INTERMEDIATE BAND
  // =========================================================================
  {
    id: 'exam-q6',
    number: 6,
    band: 'Intermediate',
    topic: 'INNER JOIN & GROUP BY',
    activeTables: ['customers', 'orders'],
    expectedColumns: ['customer_id', 'full_name', 'completed_orders'],
    prompt:
      'Join customers (c) and orders (o) to count Completed orders per customer. Return c.customer_id, c.full_name, and COUNT(o.order_id) AS completed_orders where o.status = \'Completed\', ordered by completed_orders DESC, c.customer_id ASC.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name
  -- Add COUNT(o.order_id) AS completed_orders
FROM customers c
-- Join orders o, filter o.status = 'Completed', GROUP BY, and ORDER BY;`,
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  COUNT(o.order_id) AS completed_orders
FROM customers c
INNER JOIN orders o ON c.customer_id = o.customer_id
WHERE o.status = 'Completed'
GROUP BY c.customer_id, c.full_name
ORDER BY completed_orders DESC, c.customer_id ASC;`,
  },
  {
    id: 'exam-q7',
    number: 7,
    band: 'Intermediate',
    topic: 'LEFT JOIN with IS NULL',
    activeTables: ['products', 'order_items'],
    expectedColumns: ['product_id', 'title', 'price'],
    prompt:
      'Identify all products that have never appeared in any order_items record. Return p.product_id, p.title, and p.price ordered by p.product_id ASC.',
    starterQuery: `SELECT p.product_id, p.title, p.price
FROM products p
-- LEFT JOIN order_items oi and filter WHERE oi.item_id IS NULL
ORDER BY p.product_id ASC;`,
    solutionQuery: `SELECT p.product_id, p.title, p.price
FROM products p
LEFT JOIN order_items oi ON p.product_id = oi.product_id
WHERE oi.item_id IS NULL
ORDER BY p.product_id ASC;`,
  },
  {
    id: 'exam-q8',
    number: 8,
    band: 'Intermediate',
    topic: 'Conditional Logic with CASE WHEN',
    activeTables: ['orders'],
    expectedColumns: ['order_id', 'status', 'shipping_cost', 'shipping_tier'],
    prompt:
      'For every order in orders, return order_id, status, shipping_cost, and a shipping_tier column: \'Free\' when shipping_cost = 0, \'Domestic\' when shipping_cost <= 4.50, and \'International\' otherwise. Order by order_id ASC.',
    starterQuery: `SELECT
  order_id,
  status,
  shipping_cost
  -- Add CASE ... END AS shipping_tier
FROM orders
ORDER BY order_id ASC;`,
    solutionQuery: `SELECT
  order_id,
  status,
  shipping_cost,
  CASE
    WHEN shipping_cost = 0 THEN 'Free'
    WHEN shipping_cost <= 4.50 THEN 'Domestic'
    ELSE 'International'
  END AS shipping_tier
FROM orders
ORDER BY order_id ASC;`,
  },
  {
    id: 'exam-q9',
    number: 9,
    band: 'Intermediate',
    topic: 'Scalar Subquery',
    activeTables: ['employees'],
    expectedColumns: ['emp_id', 'full_name', 'dept_id', 'salary'],
    prompt:
      'Find all employees whose salary is strictly below (<) the average salary of Engineering (dept_id = 1). Return emp_id, full_name, dept_id, and salary ordered by salary DESC, emp_id ASC.',
    starterQuery: `SELECT emp_id, full_name, dept_id, salary
FROM employees
-- Add WHERE salary < (subquery for AVG(salary) in dept_id = 1)
ORDER BY salary DESC, emp_id ASC;`,
    solutionQuery: `SELECT emp_id, full_name, dept_id, salary
FROM employees
WHERE salary < (
  SELECT AVG(salary)
  FROM employees
  WHERE dept_id = 1
)
ORDER BY salary DESC, emp_id ASC;`,
  },
  {
    id: 'exam-q10',
    number: 10,
    band: 'Intermediate',
    topic: 'Common Table Expression (WITH / CTE)',
    activeTables: ['orders', 'order_items'],
    expectedColumns: ['order_id', 'order_date', 'items_total'],
    prompt:
      'Using the order_values CTE provided, return o.order_id, o.order_date, and ov.items_total for orders where o.status = \'Completed\' AND ov.items_total >= 50.00, ordered by ov.items_total DESC, o.order_id ASC.',
    starterQuery: `WITH order_values AS (
  SELECT
    order_id,
    ROUND(SUM(quantity * unit_price), 2) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT
  o.order_id,
  o.order_date
  -- Also include ov.items_total
FROM orders o
INNER JOIN order_values ov ON o.order_id = ov.order_id
-- Filter for Completed orders with items_total >= 50.00 and ORDER BY;`,
    solutionQuery: `WITH order_values AS (
  SELECT
    order_id,
    ROUND(SUM(quantity * unit_price), 2) AS items_total
  FROM order_items
  GROUP BY order_id
)
SELECT
  o.order_id,
  o.order_date,
  ov.items_total
FROM orders o
INNER JOIN order_values ov ON o.order_id = ov.order_id
WHERE o.status = 'Completed'
  AND ov.items_total >= 50.00
ORDER BY ov.items_total DESC, o.order_id ASC;`,
  },

  // =========================================================================
  // ADVANCED BAND
  // =========================================================================
  {
    id: 'exam-q11',
    number: 11,
    band: 'Advanced',
    topic: 'Ranking Window Function (ROW_NUMBER)',
    activeTables: ['products'],
    expectedColumns: ['category', 'title', 'price', 'category_rank'],
    prompt:
      'Rank all books within each category by price descending using ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id ASC) AS category_rank. Return category, title, price, and category_rank ordered by category ASC, category_rank ASC.',
    starterQuery: `SELECT
  category,
  title,
  price
  -- Add ROW_NUMBER() OVER (...) AS category_rank
FROM products
ORDER BY category ASC, price DESC, product_id ASC;`,
    solutionQuery: `SELECT
  category,
  title,
  price,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id ASC) AS category_rank
FROM products
ORDER BY category ASC, category_rank ASC;`,
  },
  {
    id: 'exam-q12',
    number: 12,
    band: 'Advanced',
    topic: 'Partitioned Running Totals',
    activeTables: ['orders', 'order_items'],
    expectedColumns: ['customer_id', 'order_id', 'order_date', 'items_total', 'running_total'],
    prompt:
      'Using the completed_orders CTE provided, add each customer\'s cumulative running_total using SUM(items_total) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC). Return customer_id, order_id, order_date, items_total, and running_total ordered by customer_id ASC, order_date ASC, order_id ASC.',
    starterQuery: `WITH completed_orders AS (
  SELECT
    o.customer_id,
    o.order_id,
    o.order_date,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS items_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status = 'Completed'
  GROUP BY o.customer_id, o.order_id, o.order_date
)
SELECT
  customer_id,
  order_id,
  order_date,
  items_total
  -- Add SUM(items_total) OVER (...) AS running_total
FROM completed_orders
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
    solutionQuery: `WITH completed_orders AS (
  SELECT
    o.customer_id,
    o.order_id,
    o.order_date,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS items_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status = 'Completed'
  GROUP BY o.customer_id, o.order_id, o.order_date
)
SELECT
  customer_id,
  order_id,
  order_date,
  items_total,
  SUM(items_total) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ) AS running_total
FROM completed_orders
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
  },
  {
    id: 'exam-q13',
    number: 13,
    band: 'Advanced',
    topic: 'Period-over-Period Comparison (LAG)',
    activeTables: ['orders', 'order_items'],
    expectedColumns: ['order_month', 'monthly_revenue', 'prev_month_revenue'],
    prompt:
      'Using the monthly CTE provided, return order_month, monthly_revenue, and prev_month_revenue using LAG(monthly_revenue) OVER (ORDER BY order_month ASC), ordered by order_month ASC.',
    starterQuery: `WITH monthly AS (
  SELECT
    substr(o.order_date, 1, 7) AS order_month,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS monthly_revenue
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status = 'Completed'
  GROUP BY substr(o.order_date, 1, 7)
)
SELECT
  order_month,
  monthly_revenue
  -- Add LAG(monthly_revenue) OVER (...) AS prev_month_revenue
FROM monthly
ORDER BY order_month ASC;`,
    solutionQuery: `WITH monthly AS (
  SELECT
    substr(o.order_date, 1, 7) AS order_month,
    ROUND(SUM(oi.quantity * oi.unit_price), 2) AS monthly_revenue
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status = 'Completed'
  GROUP BY substr(o.order_date, 1, 7)
)
SELECT
  order_month,
  monthly_revenue,
  LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue
FROM monthly
ORDER BY order_month ASC;`,
  },
  {
    id: 'exam-q14',
    number: 14,
    band: 'Advanced',
    topic: 'Correlated EXISTS Subquery',
    activeTables: ['customers', 'orders'],
    expectedColumns: ['customer_id', 'full_name', 'country'],
    prompt:
      'Use a correlated EXISTS subquery to find all customers who have placed at least one \'Completed\' order in orders. Return c.customer_id, c.full_name, and c.country ordered by c.customer_id ASC.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.country
FROM customers c
-- Add WHERE EXISTS (...) checking orders for o.customer_id = c.customer_id and o.status = 'Completed'
ORDER BY c.customer_id ASC;`,
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.country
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
    id: 'exam-q15',
    number: 15,
    band: 'Advanced',
    topic: 'Multi-CTE Analytical Report',
    activeTables: ['customers', 'orders', 'order_items'],
    expectedColumns: [
      'customer_id',
      'full_name',
      'loyalty_tier',
      'order_count',
      'total_spend',
      'combined_repeat_spend',
    ],
    prompt:
      'Using the valid_orders and customer_summary CTEs provided, return customer_id, full_name, loyalty_tier, order_count, total_spend, and SUM(total_spend) OVER () AS combined_repeat_spend, ordered by total_spend DESC, customer_id ASC.',
    starterQuery: `WITH valid_orders AS (
  SELECT
    o.customer_id,
    o.order_id,
    SUM(oi.quantity * oi.unit_price) AS order_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY o.customer_id, o.order_id
),
customer_summary AS (
  SELECT
    c.customer_id,
    c.full_name,
    c.loyalty_tier,
    COUNT(vo.order_id) AS order_count,
    ROUND(SUM(vo.order_total), 2) AS total_spend
  FROM customers c
  INNER JOIN valid_orders vo ON c.customer_id = vo.customer_id
  GROUP BY c.customer_id, c.full_name, c.loyalty_tier
  HAVING COUNT(vo.order_id) >= 2
)
SELECT
  customer_id,
  full_name,
  loyalty_tier,
  order_count,
  total_spend
  -- Add SUM(total_spend) OVER () AS combined_repeat_spend
FROM customer_summary
ORDER BY total_spend DESC, customer_id ASC;`,
    solutionQuery: `WITH valid_orders AS (
  SELECT
    o.customer_id,
    o.order_id,
    SUM(oi.quantity * oi.unit_price) AS order_total
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status != 'Cancelled'
  GROUP BY o.customer_id, o.order_id
),
customer_summary AS (
  SELECT
    c.customer_id,
    c.full_name,
    c.loyalty_tier,
    COUNT(vo.order_id) AS order_count,
    ROUND(SUM(vo.order_total), 2) AS total_spend
  FROM customers c
  INNER JOIN valid_orders vo ON c.customer_id = vo.customer_id
  GROUP BY c.customer_id, c.full_name, c.loyalty_tier
  HAVING COUNT(vo.order_id) >= 2
)
SELECT
  customer_id,
  full_name,
  loyalty_tier,
  order_count,
  total_spend,
  SUM(total_spend) OVER () AS combined_repeat_spend
FROM customer_summary
ORDER BY total_spend DESC, customer_id ASC;`,
  },
];

export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i += 1) {
    part1 += alphabet[Math.floor(Math.random() * alphabet.length)];
    part2 += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `SQLP-${year}-${part1}-${part2}`;
}

export function gradeExamEvaluations(
  evaluations: ExamQuestionEvaluation[],
  learnerName: string,
  examTrack: ExamTrack = 'full'
): ExamSummary {
  const beginnerScore = evaluations.filter(
    (e) => e.band === 'Beginner' && e.passed
  ).length;
  const intermediateScore = evaluations.filter(
    (e) => e.band === 'Intermediate' && e.passed
  ).length;
  const advancedScore = evaluations.filter(
    (e) => e.band === 'Advanced' && e.passed
  ).length;

  let beginnerPassed = false;
  let intermediatePassed = false;
  let advancedPassed = false;
  let awardedLevel: SkillLevel | null = null;

  if (examTrack === 'full') {
    beginnerPassed = beginnerScore >= 3;
    intermediatePassed = beginnerPassed && intermediateScore >= 3;
    advancedPassed = intermediatePassed && advancedScore >= 3;

    if (advancedPassed) {
      awardedLevel = 'Advanced';
    } else if (intermediatePassed) {
      awardedLevel = 'Intermediate';
    } else if (beginnerPassed) {
      awardedLevel = 'Beginner';
    }
  } else if (examTrack === 'Beginner') {
    beginnerPassed = beginnerScore >= 3;
    awardedLevel = beginnerPassed ? 'Beginner' : null;
  } else if (examTrack === 'Intermediate') {
    intermediatePassed = intermediateScore >= 3;
    awardedLevel = intermediatePassed ? 'Intermediate' : null;
  } else if (examTrack === 'Advanced') {
    advancedPassed = advancedScore >= 3;
    awardedLevel = advancedPassed ? 'Advanced' : null;
  }

  return {
    completedAt: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
    certificateId: generateCertificateId(),
    learnerName: learnerName.trim(),
    examTrack,
    beginnerScore,
    intermediateScore,
    advancedScore,
    beginnerPassed,
    intermediatePassed,
    advancedPassed,
    awardedLevel,
    evaluations,
  };
}
