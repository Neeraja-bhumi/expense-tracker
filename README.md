# Mintly — Expense Tracker

A responsive personal finance dashboard built with React and Vite. Track income and expenses, set budgets, explore charts, and export or back up your data. Designed as a portfolio-ready college project with no backend, paid service, bank integration, or external finance API required.

> **Privacy note:** This is a local, single-user demo. Data is stored in the current browser profile using LocalStorage. It is not encrypted, does not sync across devices, and can be lost if browser data is cleared. Do not use shared devices for sensitive financial records.

## Features

- Dashboard with dynamically calculated balance, income, expenses, savings rate, recent activity, cash-flow chart, expense donut chart, and monthly budget progress.
- Create, edit, search, filter, sort, and delete income/expense transactions.
- Income and expense categories, dates, payment method, and notes.
- Overall monthly budget and per-category limits, utilization bars, and 80%/over-budget warnings.
- Analytics with category totals, average daily spending, savings rate, monthly cash flow, and month-over-month spending comparison.
- LocalStorage persistence for transactions, budgets, currency, and theme.
- CSV export/import with validation and practical duplicate skipping; JSON backup and restore.
- INR by default, with currency display options; light and dark themes.
- Fictional demo data, responsive navigation, empty states, confirmation dialogs, accessible labels, unit tests, ESLint, and GitHub Actions CI.

## Technology stack

- React, JavaScript (ES modules), Vite
- React Router DOM
- Recharts
- Lucide React
- Plain CSS with responsive layouts and CSS custom properties
- LocalStorage for persistence
- Vitest for unit tests; ESLint for linting
- GitHub Actions for continuous integration

## Screenshots

Add screenshots of your running application to `public/screenshots/` and embed them here. Example:

```md
![Dashboard](public/screenshots/dashboard.png)
![Transactions](public/screenshots/transactions.png)
```

## Requirements

- Node.js 20.19+ or 22.12+ recommended (use a current LTS release).
- npm.

## Installation and local development

```bash
git clone <YOUR_REPOSITORY_URL>
cd expense-tracker
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Usage guide

1. Choose a month in the top bar to view that month's dashboard totals and budget status.
2. Use **Add transaction** to record income or an expense. Amounts must be positive.
3. Open **Transactions** to search, filter by type/category/date range, sort, edit, or delete entries.
4. Open **Budgets** to set an overall monthly limit and individual category limits.
5. Use **Analytics** to review cash flow and spending categories.
6. Open **Settings** to change currency/theme, load fictional sample transactions, export CSV/JSON, import CSV, restore a JSON backup, or clear data.

The demo data is fictional. Loading it replaces the current transaction list after confirmation. Restoring a JSON backup replaces transactions, budgets, and preferences after confirmation. Export a backup before clearing data if you may need it later.

## Scripts

```bash
npm run dev       # Start the development server
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build locally
npm run test      # Run unit tests once
npm run lint      # Run ESLint
```

## Project structure

```text
expense-tracker/
├── .github/workflows/ci.yml
├── public/favicon.svg
├── src/
│   ├── components/TransactionForm.jsx
│   ├── context/ExpenseContext.jsx
│   ├── data/sampleTransactions.js
│   ├── styles/global.css
│   ├── utils/                 # calculations, dates, currency, CSV, storage
│   ├── App.jsx
│   └── main.jsx
├── tests/calculations.test.js
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── LICENSE
└── README.md
```

## Testing and quality checks

Run `npm run test` for unit tests covering income/expense totals, balance, category totals, month/date filtering, budget utilization, savings rate, empty data, zero income, and amount validation. Run `npm run lint` and `npm run build` before pushing changes. GitHub Actions runs install, lint, tests, and build on pushes and pull requests.

## Deployment

### Vercel

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Set the framework preset to **Vite**, build command to `npm run build`, and output directory to `dist`.
4. Deploy. Vercel supports Vite SPA routing; if needed, add a rewrite from `/(.*)` to `/`.

### Netlify

1. Import the GitHub repository in Netlify.
2. Set build command to `npm run build` and publish directory to `dist`.
3. The included `public/_redirects` file sends nested paths to the SPA entry point.

No deployment is configured by this repository until you connect it to a hosting provider and deploy it yourself.

## Known limitations

- Single-user, browser-local storage only; no account system, cloud backup, multi-device sync, or bank connection.
- Currency selection changes display formatting; it does not convert values between currencies.
- CSV import supports the documented `title,amount,type,category,date` columns, with optional `paymentMethod` and `notes` columns.
- Browser storage is not encrypted. Backups are plain JSON files and should be stored carefully.
- Some advanced financial planning features (recurring transactions, goals, tax reports) are outside this version's scope.

## Future improvements

- Recurring transactions, savings goals, and configurable notification rules.
- More robust schema/version migrations and larger-dataset pagination.
- Optional authenticated backend and encrypted cloud sync.
- End-to-end and accessibility automation tests.
- Add real project screenshots and a hosted live demo link.

## License

MIT. Replace `[Your Name]` in `LICENSE` with your name or GitHub profile name before publishing.
