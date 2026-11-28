# SQL Path — Free Self-Study SQL Course & Certification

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
  - Choose between individual tier exams (**Beginner**, **Intermediate**, or **Advanced** — 5 challenges each, pass 4/5) or the **Full Tiered Certification Exam** (all 15 challenges).
  - Runs without hints or expected outputs and grades deterministically by comparing columns, row order, and cell values against reference SQLite outputs.
  - Passing all three tiers in the Full Tiered Certification Exam awards the **SQL Path — Complete SQL Certificate**.
- **On-Device PDF Certificate**:
  - Generates a printable (`window.print()`) and downloadable landscape A4 **PDF Certificate of Completion** directly in the browser using `jsPDF`, with UK `DD/MM/YYYY` completion dates, an on-device Certificate ID, and editable recipient name.
- **Tiered SQL Cheat Sheet**:
  - Copy-ready syntax patterns organised into **Beginner**, **Intermediate**, and **Advanced** tabs alongside an 8-step **SQL Clause Execution Order** reference (`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`).

---

## Zero-Storage UK GDPR Architecture

SQL Path is designed with zero persistent tracking or backend user storage:

- **No Browser Storage or Cookies**: Does not use `localStorage`, `sessionStorage`, IndexedDB, cookies, or third-party analytics.
- **Temporary Page Memory Only**: Lesson progress, exam queries, scores, and optional learner names reside strictly in React component memory and clear automatically when the tab is refreshed or closed.
- **Deterministic Client-Side Execution**: Before each query execution, the in-memory SQLite WebAssembly database is cleanly re-seeded from scratch so every run is isolated and reproducible.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **In-Browser SQL Engine**: `sql.js` (SQLite compiled to WebAssembly, loaded via CDN)
- **On-Device PDF Generation**: `jspdf`

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

---

## Deploying to Vercel

This application is a standalone static Vite React SPA and deploys cleanly to Vercel with zero environment variables required:

- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

---

## Project Structure

```text
src/
├── App.tsx                     # Navigation, WebAssembly status, temporary session state, footer
├── index.css                   # Tailwind CSS v4 setup and certificate print styles
├── types/sql.ts                # TypeScript types for lessons, exams, results, and cheat sheet
├── lib/sqlEngine.ts            # sql.js WebAssembly loader, deterministic DB reset, result verifier
├── data/
│   ├── database.ts             # Bookshop DDL, seed records, and schema metadata
│   ├── lessons.ts              # 3 modules and 18 progressive SQL lessons
│   ├── exam.ts                 # 15 certification exam challenges and tiered grading logic
│   └── cheatSheet.ts           # Tiered SQL syntax snippets and clause execution order
└── components/
    ├── HomeView.tsx            # Course level picker and full lesson directory
    ├── CourseView.tsx          # Module workbench (lessons + schema on left, sandbox on right)
    ├── ExamView.tsx            # Exam track selector, no-hint workspace, and results breakdown
    ├── CertificateCard.tsx     # On-device Certificate renderer, Print, and PDF export
    ├── CheatSheetView.tsx      # Tiered syntax reference and execution order guide
    ├── PrivacyView.tsx         # Zero-Storage UK GDPR architecture overview
    ├── SchemaViewer.tsx        # Interactive table schema and live sample rows viewer
    ├── SqlSandbox.tsx          # query.sql editor with shortcuts and validation feedback
    └── ResultTable.tsx         # Tabular SQL output formatter
```

---

`SQL Path · Created by Emma Hicks · Client-Side Execution · Zero Backend User Storage`
