import {
  ExamQuestion,
  ExamQuestionEvaluation,
  ExamSummary,
  ExamTrack,
  SkillLevel,
} from '../types/sql';

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // =========================================================================
  // Q1–Q5: BEGINNER BAND
  // =========================================================================
  {
    id: 'exam-q1',
    number: 1,
    band: 'Beginner',
    topic: 'SELECT & Column Filtering',
    activeTables: ['customers'],
    prompt:
      'Retrieve customer_id, full_name, and country for all customers from the customers table, ordered by customer_id ascending.',
    starterQuery: `SELECT
  -- Specify columns here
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
    topic: 'WHERE Compound Conditions (AND / OR / IN)',
    activeTables: ['products'],
    prompt:
      'Return product_id, title, category, and price from products where category is IN (\'Data & Tech\', \'Science\') AND (price <= 30.00 OR stock_qty >= 40), ordered by product_id ASC.',
    starterQuery: `SELECT product_id, title, category, price
FROM products
WHERE
ORDER BY product_id ASC;`,
    solutionQuery: `SELECT product_id, title, category, price
FROM products
WHERE category IN ('Data & Tech', 'Science')
  AND (price <= 30.00 OR stock_qty >= 40)
ORDER BY product_id ASC;`,
  },
  {
    id: 'exam-q3',
    number: 3,
    band: 'Beginner',
    topic: 'LIKE Pattern Matching',
    activeTables: ['products'],
    prompt:
      'Find all books whose title contains the word "of" (case-insensitive via LIKE \'%of%\') OR whose author starts with "Elena". Return product_id, title, and author ordered by product_id ASC.',
    starterQuery: `SELECT product_id, title, author
FROM products
WHERE
ORDER BY product_id ASC;`,
    solutionQuery: `SELECT product_id, title, author
FROM products
WHERE title LIKE '%of%'
   OR author LIKE 'Elena%'
ORDER BY product_id ASC;`,
  },
  {
    id: 'exam-q4',
    number: 4,
    band: 'Beginner',
    topic: 'ORDER BY & LIMIT',
    activeTables: ['products'],
    prompt:
      'Return the 3 cheapest books in the products table. Show title, category, and price, ordered by price ASC and product_id ASC.',
    starterQuery: `SELECT title, category, price
FROM products
`,
    solutionQuery: `SELECT title, category, price
FROM products
ORDER BY price ASC, product_id ASC
LIMIT 3;`,
  },
  {
    id: 'exam-q5',
    number: 5,
    band: 'Beginner',
    topic: 'GROUP BY with COUNT / SUM / AVG',
    activeTables: ['employees'],
    prompt:
      'Summarise the employees table by dept_id. Return dept_id, headcount (COUNT(*)), total_salary (SUM(salary)), and avg_salary (ROUND(AVG(salary), 2)), ordered by dept_id ASC.',
    starterQuery: `SELECT
  dept_id,
  COUNT(*) AS headcount
FROM employees
GROUP BY dept_id
ORDER BY dept_id ASC;`,
    solutionQuery: `SELECT
  dept_id,
  COUNT(*) AS headcount,
  SUM(salary) AS total_salary,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY dept_id
ORDER BY dept_id ASC;`,
  },

  // =========================================================================
  // Q6–Q10: INTERMEDIATE BAND
  // =========================================================================
  {
    id: 'exam-q6',
    number: 6,
    band: 'Intermediate',
    topic: 'Multi-Table INNER JOIN',
    activeTables: ['customers', 'orders', 'order_items'],
    prompt:
      'Join customers, orders, and order_items to calculate total completed spend per customer. Return c.customer_id, c.full_name, and ROUND(SUM(oi.quantity * oi.unit_price), 2) AS total_spend for orders with status = \'Completed\', ordered by total_spend DESC, c.customer_id ASC.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name
FROM customers c
`,
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS total_spend
FROM customers c
INNER JOIN orders o ON c.customer_id = o.customer_id
INNER JOIN order_items oi ON o.order_id = oi.order_id
WHERE o.status = 'Completed'
GROUP BY c.customer_id, c.full_name
ORDER BY total_spend DESC, c.customer_id ASC;`,
  },
  {
    id: 'exam-q7',
    number: 7,
    band: 'Intermediate',
    topic: 'LEFT JOIN with IS NULL',
    activeTables: ['products', 'order_items'],
    prompt:
      'Identify all products that have never appeared in any order_items record. Return p.product_id, p.title, and p.price ordered by p.product_id ASC.',
    starterQuery: `SELECT p.product_id, p.title, p.price
FROM products p
`,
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
    prompt:
      'For every order in orders, return order_id, status, shipping_cost, and a shipping_tier column: "Free" when shipping_cost = 0, "Domestic" when shipping_cost <= 4.50, and "International" otherwise. Order by order_id ASC.',
    starterQuery: `SELECT
  order_id,
  status,
  shipping_cost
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
    topic: 'Scalar & List Subqueries',
    activeTables: ['employees'],
    prompt:
      'Find all employees whose salary is strictly below the average salary of the Engineering department (dept_id = 1). Return emp_id, full_name, dept_id, and salary ordered by salary DESC, emp_id ASC.',
    starterQuery: `SELECT emp_id, full_name, dept_id, salary
FROM employees
WHERE salary < (
  -- Subquery here
)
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
    prompt:
      'Using a CTE named order_values, calculate items_total (ROUND(SUM(quantity * unit_price), 2)) for each order_id, then return order_id, order_date, items_total, and ROUND(items_total + shipping_cost, 2) AS grand_total for orders where status = \'Completed\' and (items_total + shipping_cost) >= 60.00, ordered by grand_total DESC, order_id ASC.',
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
FROM orders o
INNER JOIN order_values ov ON o.order_id = ov.order_id
`,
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
  ov.items_total,
  ROUND(ov.items_total + o.shipping_cost, 2) AS grand_total
FROM orders o
INNER JOIN order_values ov ON o.order_id = ov.order_id
WHERE o.status = 'Completed'
  AND (ov.items_total + o.shipping_cost) >= 60.00
ORDER BY grand_total DESC, o.order_id ASC;`,
  },

  // =========================================================================
  // Q11–Q15: ADVANCED BAND
  // =========================================================================
  {
    id: 'exam-q11',
    number: 11,
    band: 'Advanced',
    topic: 'Ranking Window Functions (ROW_NUMBER / DENSE_RANK)',
    activeTables: ['products'],
    prompt:
      'Rank all books within each category by price descending using DENSE_RANK() AS category_rank (and ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id ASC) AS row_num). Return category, title, price, category_rank, and row_num ordered by category ASC, row_num ASC.',
    starterQuery: `SELECT
  category,
  title,
  price
FROM products
ORDER BY category ASC, price DESC, product_id ASC;`,
    solutionQuery: `SELECT
  category,
  title,
  price,
  DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS category_rank,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id ASC) AS row_num
FROM products
ORDER BY category ASC, row_num ASC;`,
  },
  {
    id: 'exam-q12',
    number: 12,
    band: 'Advanced',
    topic: 'Partitioned Running Totals',
    activeTables: ['orders', 'order_items'],
    prompt:
      'For all Completed orders, compute each order\'s items_total and the customer\'s cumulative running_total (SUM(items_total) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)). Return customer_id, order_id, order_date, items_total, and running_total (rounded to 2 decimals), ordered by customer_id ASC, order_date ASC, order_id ASC.',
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
  ROUND(SUM(items_total) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ), 2) AS running_total
FROM completed_orders
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
  },
  {
    id: 'exam-q13',
    number: 13,
    band: 'Advanced',
    topic: 'Period-over-Period Comparison (LAG / LEAD)',
    activeTables: ['orders', 'order_items'],
    prompt:
      'Compute monthly Completed order revenue (substr(o.order_date, 1, 7) AS order_month). Return order_month, monthly_revenue, prev_month_revenue (using LAG), and next_month_revenue (using LEAD), ordered by order_month ASC.',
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
  LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue,
  LEAD(monthly_revenue) OVER (ORDER BY order_month ASC) AS next_month_revenue
FROM monthly
ORDER BY order_month ASC;`,
  },
  {
    id: 'exam-q14',
    number: 14,
    band: 'Advanced',
    topic: 'Correlated EXISTS Subquery',
    activeTables: ['customers', 'orders', 'order_items', 'products'],
    prompt:
      'Use a correlated EXISTS subquery to find all customers who have purchased at least one book in the \'Data & Tech\' category (excluding Cancelled orders). Return c.customer_id, c.full_name, and c.country ordered by c.customer_id ASC.',
    starterQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.country
FROM customers c
WHERE EXISTS (
  -- Correlated check here
)
ORDER BY c.customer_id ASC;`,
    solutionQuery: `SELECT
  c.customer_id,
  c.full_name,
  c.country
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  INNER JOIN products p ON oi.product_id = p.product_id
  WHERE o.customer_id = c.customer_id
    AND o.status != 'Cancelled'
    AND p.category = 'Data & Tech'
)
ORDER BY c.customer_id ASC;`,
  },
  {
    id: 'exam-q15',
    number: 15,
    band: 'Advanced',
    topic: 'Multi-CTE Analytical Report',
    activeTables: ['customers', 'orders', 'order_items'],
    prompt:
      'Build a multi-CTE analytical report of repeat customers (customers with at least 2 non-cancelled orders). First compute valid_orders (excluding Cancelled orders), then summarise repeat customers in customer_summary (HAVING COUNT(vo.order_id) >= 2), and finally return customer_id, full_name, loyalty_tier, order_count, total_spend (ROUND to 2 decimals), and spend_pct (ROUND(100.0 * total_spend / SUM(total_spend) OVER (), 2)) ordered by total_spend DESC, customer_id ASC.',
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
  ROUND(100.0 * total_spend / SUM(total_spend) OVER (), 2) AS spend_pct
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
    beginnerPassed = beginnerScore >= 4;
    intermediatePassed = beginnerPassed && intermediateScore >= 4;
    advancedPassed = intermediatePassed && advancedScore >= 4;

    if (advancedPassed) {
      awardedLevel = 'Advanced';
    } else if (intermediatePassed) {
      awardedLevel = 'Intermediate';
    } else if (beginnerPassed) {
      awardedLevel = 'Beginner';
    }
  } else if (examTrack === 'Beginner') {
    beginnerPassed = beginnerScore >= 4;
    awardedLevel = beginnerPassed ? 'Beginner' : null;
  } else if (examTrack === 'Intermediate') {
    intermediatePassed = intermediateScore >= 4;
    awardedLevel = intermediatePassed ? 'Intermediate' : null;
  } else if (examTrack === 'Advanced') {
    advancedPassed = advancedScore >= 4;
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
