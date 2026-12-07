# SQL Path Assessment — Free Self-Study SQL Course & Certification

An interactive, privacy-first SQL learning platform and certification environment built with React, TypeScript, Tailwind CSS, and **SQLite compiled to WebAssembly (`sql.js`)**. Every query runs locally in the user's browser with zero backend user storage.

Created by **Emma Hicks**.

---

## Features

- **Home Level Selector**: Choose directly between **Module 1 (Beginner)**, **Module 2 (Intermediate)**, and **Module 3 (Advanced)**, or jump straight to any of the 18 lessons listed under each module.
- **Self-Study Course (3 Modules · 18 Lessons)**:
  - **Module 1 — Beginner SQL Foundations**: `SELECT` & aliases, `WHERE` & UK BS ISO 8601 (`YYYY-MM-DD`) date filtering, compound `AND`/`OR`/`IN`/`LIKE` filters, `ORDER BY` & `LIMIT`, aggregate functions (`COUNT`, `SUM`, `AVG`, `ROUND`), and `GROUP BY` / `HAVING`.
  - **Module 2 — Intermediate SQL Queries**: `INNER JOIN`, `LEFT JOIN` anti-joins (`IS NULL`), multi-table order analytics, `CASE WHEN` conditional logic, scalar/list subqueries, and Common Table Expressions (`WITH` CTEs).
  - **Module 3 — Advanced SQL Analytics**: `ROW_NUMBER()` & `DENSE_RANK()`, partitioned running totals (`SUM() OVER`), period-over-period comparisons (`LAG()` / `LEAD()`), correlated `EXISTS` subqueries, chained multi-CTE pipelines, and revenue share analytics (`SUM() OVER ()`).
  - Includes a live **Schema & Sample Data** viewer for the pre-seeded *Chapter & Verse Books* relational database (`customers`, `products`, `orders`, `order_items`, `departments`, `employees`), a `query.sql` editor (`Tab` indent, `Ctrl/Cmd + Enter` to execute), optional hints, and automated **Query Results vs. Expected Output** validation.
- **Certification Exam (15 Progressive Challenges)**:
  - Choose between individual tier exams (**Beginner**, **Intermediate**, or **Advanced** — 5 challenges each, pass 3/5) or the **Full Tiered Certification Exam** (all 15 challenges).
  - Runs without hints or expected outputs and grades deterministically by comparing columns, row order, and cell values against reference SQLite outputs.
  - Passing all three tiers in the Full Tiered Certification Exam awards the **SQL Path Assessment — Complete SQL Certificate**.
- **On-Device PDF Completion Certificate**:
  - Generates a printable (`window.print()`) and downloadable landscape A4 **PDF Certificate of Completion** directly in the browser using `jsPDF`, with UK `DD/MM/YYYY` completion dates, an on-device Certificate ID, and editable recipient name.
  - Each certificate clearly states that it is an **informal educational completion record** for self-study practice and is **not a recognised qualification or credential**.
- **Tiered SQL Cheat Sheet**:
  - Copy-ready syntax patterns organised into **Beginner**, **Intermediate**, and **Advanced** tabs alongside an 8-step **SQL Clause Execution Order** reference (`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`).

---

## Zero-Storage UK GDPR Architecture

SQL Path Assessment is designed with zero persistent tracking or backend user storage:

- **No Browser Storage or Cookies**: Does not use `localStorage`, `sessionStorage`, IndexedDB, cookies, or third-party analytics.
- **Temporary Page Memory Only**: Lesson progress, exam queries, scores, and optional learner names reside strictly in React component memory and clear automatically when the tab is refreshed or closed.
- **Deterministic Client-Side Execution**: Before each query execution, the in-memory SQLite WebAssembly database is cleanly re-seeded from scratch so every run is isolated and reproducible.
