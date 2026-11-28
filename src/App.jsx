import { useMemo, useState } from "react";
import {
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  CreditCard,
  Download,
  FileUp,
  Filter,
  LayoutDashboard,
  ListFilter,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Trash2,
  Pencil,
  Upload,
  PieChart as PieIcon,
  Menu,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { useExpenses } from "./context/ExpenseContext";
import TransactionForm, {
  expenseCategories,
} from "./components/TransactionForm";
import {
  totalIncome,
  totalExpenses,
  categoryTotals,
  monthlyTransactions,
  budgetUtilization,
  savingsRate,
  filterByDateRange,
} from "./utils/calculations";
import { formatCurrency } from "./utils/currencyUtils";
import {
  currentMonth,
  formatDate,
  monthLabel,
  isValidDate,
} from "./utils/dateUtils";
import { downloadFile, parseCSV, transactionsToCSV } from "./utils/csvUtils";
import "./styles/global.css";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: CreditCard },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/analytics", label: "Analytics", icon: Activity },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];
const COLORS = [
  "#7167e8",
  "#36b37e",
  "#f5a524",
  "#4d9de0",
  "#ec6a79",
  "#8b70d6",
  "#4db6ac",
  "#f08a4b",
  "#7b8794",
  "#b4a0e5",
  "#c3a36a",
];
const money = (n, currency) => formatCurrency(n, currency);
function AppShell() {
  const {
    preferences,
    setPreferences,
    transactions,
    budgets,
    setBudgets,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    loadSamples,
    clearData,
    setTransactions,
  } = useExpenses();
  const [month, setMonth] = useState(currentMonth());
  const [modal, setModal] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const currency = preferences.currency || "INR";
  const page =
    navItems.find((n) => n.to === location.pathname)?.label || "Dashboard";
  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2800);
  };
  const monthTx = useMemo(
    () => monthlyTransactions(transactions, month),
    [transactions, month],
  );
  const income = totalIncome(monthTx),
    expenses = totalExpenses(monthTx),
    balance = income - expenses;
  const add = (tx) => {
    addTransaction(tx);
    setModal(null);
    notify("Transaction added successfully");
  };
  const save = (tx) => {
    updateTransaction(tx);
    setModal(null);
    notify("Transaction updated");
  };
  const remove = (id) => {
    if (
      window.confirm("Delete this transaction? This action cannot be undone.")
    ) {
      deleteTransaction(id);
      notify("Transaction deleted");
    }
  };
  const toggleTheme = () =>
    setPreferences((p) => ({
      ...p,
      theme: p.theme === "dark" ? "light" : "dark",
    }));
  const exportCSV = () => {
    downloadFile(
      "mintly-transactions.csv",
      transactionsToCSV(transactions),
      "text/csv;charset=utf-8",
    );
    notify("CSV export downloaded");
  };
  const exportJSON = () => {
    downloadFile(
      "mintly-backup.json",
      JSON.stringify(
        { version: 1, transactions, budgets, preferences },
        null,
        2,
      ),
      "application/json",
    );
    notify("JSON backup downloaded");
  };
  const importCSV = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = parseCSV(await file.text());
      const existing = new Set(
        transactions.map((t) => `${t.title}|${t.amount}|${t.date}|${t.type}`),
      );
      const fresh = parsed.filter(
        (t) => !existing.has(`${t.title}|${t.amount}|${t.date}|${t.type}`),
      );
      setTransactions((prev) => [...fresh, ...prev]);
      notify(
        `Imported ${fresh.length} transaction${fresh.length === 1 ? "" : "s"}${parsed.length !== fresh.length ? `; skipped ${parsed.length - fresh.length} duplicate(s)` : ""}`,
      );
    } catch (err) {
      notify(err.message || "Could not import this CSV file");
    }
  };
  const importJSON = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (
        !data ||
        !Array.isArray(data.transactions) ||
        !data.budgets ||
        !data.preferences
      )
        throw new Error("This file is not a valid Mintly backup.");
      const ok = data.transactions.every(
        (t) =>
          t &&
          typeof t.title === "string" &&
          Number.isFinite(Number(t.amount)) &&
          Number(t.amount) > 0 &&
          ["income", "expense"].includes(t.type) &&
          typeof t.category === "string" &&
          isValidDate(t.date),
      );
      if (!ok) throw new Error("Backup contains invalid transaction data.");
      if (
        window.confirm(
          "Restore this backup? Current transactions and settings will be replaced.",
        )
      ) {
        setTransactions(data.transactions);
        setBudgets(data.budgets);
        setPreferences(data.preferences);
        notify("Backup restored");
      }
    } catch (err) {
      notify(err.message || "Could not restore backup");
    }
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Wallet size={21} />
          </div>
          <span>
            mintly<span className="brand-dot">.</span>
          </span>
          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Budgets" && (
                <span className="nav-count">
                  {Object.keys(budgets.categories || {}).length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Target size={18} />
            </div>
            <strong>Small steps add up.</strong>
            <p>Build better money habits, one day at a time.</p>
            <button
              onClick={() => navigate("/analytics")}
              className="upgrade-link"
            >
              View insights <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="profile-row">
            <div className="avatar">M</div>
            <div className="profile-copy">
              <strong>My finances</strong>
              <span>Personal workspace</span>
            </div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="breadcrumb">
                Workspace <span>/</span> <strong>{page}</strong>
              </div>
              <h1>{page === "Dashboard" ? "Your money, in focus." : page}</h1>
            </div>
          </div>
          <div className="topbar-actions">
            <label className="month-picker">
              <CalendarDays size={16} />
              <input
                aria-label="Select month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
              <ChevronDown size={14} />
            </label>
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {preferences.theme === "dark" ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>
            <button
              className="btn btn-primary add-top"
              onClick={() => setModal({ kind: "add" })}
            >
              <Plus size={17} />
              <span>Add transaction</span>
            </button>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  month={month}
                  monthTx={monthTx}
                  transactions={transactions}
                  income={income}
                  expenses={expenses}
                  balance={balance}
                  budgets={budgets}
                  currency={currency}
                  openAdd={() => setModal({ kind: "add" })}
                  edit={(tx) => setModal({ kind: "edit", tx })}
                  remove={remove}
                  navigate={navigate}
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <Transactions
                  transactions={transactions}
                  currency={currency}
                  edit={(tx) => setModal({ kind: "edit", tx })}
                  remove={remove}
                />
              }
            />
            <Route
              path="/budgets"
              element={
                <Budgets
                  month={month}
                  monthTx={monthTx}
                  budgets={budgets}
                  setBudgets={setBudgets}
                  currency={currency}
                  notify={notify}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <Analytics
                  transactions={transactions}
                  monthTx={monthTx}
                  month={month}
                  currency={currency}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <Settings
                  preferences={preferences}
                  setPreferences={setPreferences}
                  loadSamples={loadSamples}
                  clearData={clearData}
                  exportCSV={exportCSV}
                  exportJSON={exportJSON}
                  importCSV={importCSV}
                  importJSON={importJSON}
                  notify={notify}
                  transactionsCount={transactions.length}
                />
              }
            />
          </Routes>
          <footer className="app-footer">
            <span>© 2026 Mintly</span>
            <span>
              <span className="privacy-dot" /> Your data stays in this browser
            </span>
            <button onClick={() => navigate("/settings")}>
              <CircleHelp size={14} /> Help & privacy
            </button>
          </footer>
        </div>
      </main>
      {modal && (
        <TransactionForm
          initial={modal.kind === "edit" ? modal.tx : null}
          onSave={modal.kind === "edit" ? save : add}
          onClose={() => setModal(null)}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
function SummaryCard({ title, value, tone, hint, trend, icon: IconComponent }) {
  return (
    <article className="summary-card">
      <div className="summary-top">
        <span>{title}</span>
        <span className={`summary-icon ${tone}`}>
          <IconComponent size={18} />
        </span>
      </div>
      <div className="summary-value">{value}</div>
      <div className="summary-hint">
        {trend && (
          <span className={`trend ${trend === "up" ? "positive" : "negative"}`}>
            {trend === "up" ? (
              <TrendingUp size={13} />
            ) : (
              <TrendingDown size={13} />
            )}
          </span>
        )}
        {hint}
      </div>
    </article>
  );
}
function Dashboard({
  month,
  monthTx,
  transactions,
  income,
  expenses,
  balance,
  budgets,
  currency,
  openAdd,
  edit,
  remove,
  navigate,
}) {
  const expenseMap = categoryTotals(monthTx);
  const pieData = Object.entries(expenseMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(
      Number(month.slice(0, 4)),
      Number(month.slice(5, 7)) - 1 - (5 - i),
      1,
    );
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const tx = monthlyTransactions(transactions, key);
    return {
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      Income: totalIncome(tx),
      Expenses: totalExpenses(tx),
    };
  });
  const spent = expenses;
  const budget = Number(budgets.monthly) || 0;
  const recent = [...monthTx]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="subtle-intro">A clear picture of your finances</p>
          <h2>
            {monthLabel(month)} overview <span className="wave">✦</span>
          </h2>
          <p className="muted-text">
            Here's how your money is moving this month.
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/analytics")}
        >
          View reports <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="summary-grid">
        <SummaryCard
          title="Total balance"
          value={money(balance, currency)}
          icon={Wallet}
          tone="purple"
          hint="Income minus expenses"
        />
        <SummaryCard
          title="Total income"
          value={money(income, currency)}
          icon={ArrowDownLeft}
          tone="green"
          hint={`${monthTx.filter((t) => t.type === "income").length} income entries`}
          trend="up"
        />
        <SummaryCard
          title="Total expenses"
          value={money(expenses, currency)}
          icon={ArrowUpRight}
          tone="red"
          hint={`${monthTx.filter((t) => t.type === "expense").length} expense entries`}
          trend="down"
        />
        <SummaryCard
          title="Savings rate"
          value={`${savingsRate(monthTx)}%`}
          icon={PieIcon}
          tone="blue"
          hint="Of this month's income"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel spending-panel">
          <SectionHeading
            title="Income vs. expenses"
            subtitle="A six-month snapshot"
            action={
              <button
                className="text-action"
                onClick={() => navigate("/analytics")}
              >
                Details <ArrowUpRight size={14} />
              </button>
            }
          />
          <div className="chart-legend">
            <span>
              <i className="legend-dot income-dot" />
              Income
            </span>
            <span>
              <i className="legend-dot expense-dot" />
              Expenses
            </span>
          </div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} barGap={7}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 11 }}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : v
                  }
                  width={38}
                />
                <Tooltip
                  formatter={(v) => money(v, currency)}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--text)",
                  }}
                />
                <Bar
                  dataKey="Income"
                  fill="#38b982"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={25}
                />
                <Bar
                  dataKey="Expenses"
                  fill="#f07882"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={25}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel category-panel">
          <SectionHeading
            title="Where it goes"
            subtitle="Expense breakdown"
            action={
              <button
                className="icon-button small"
                onClick={() => navigate("/analytics")}
                aria-label="View analytics"
              >
                <ArrowUpRight size={16} />
              </button>
            }
          />
          {pieData.length ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="88%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {pieData.map((entry, i) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => money(v, currency)}
                      contentStyle={{
                        background: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: 10,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{money(expenses, currency)}</strong>
                  <span>spent total</span>
                </div>
              </div>
              <div className="category-legend">
                {pieData.slice(0, 4).map((item, i) => (
                  <div className="category-line" key={item.name}>
                    <span>
                      <i
                        className="legend-dot"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <strong>{money(item.value, currency)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={PieIcon}
              title="No expenses yet"
              text="Add an expense to see your spending breakdown."
            />
          )}
        </section>
      </div>
      <div className="dashboard-grid lower-grid">
        <section className="panel recent-panel">
          <SectionHeading
            title="Recent transactions"
            subtitle="Your latest activity"
            action={
              <button
                className="text-action"
                onClick={() => navigate("/transactions")}
              >
                View all <ArrowUpRight size={14} />
              </button>
            }
          />
          {recent.length ? (
            <TransactionTable
              transactions={recent}
              currency={currency}
              edit={edit}
              remove={remove}
            />
          ) : (
            <EmptyState
              icon={CreditCard}
              title="Nothing to show yet"
              text="Your recent transactions will appear here."
              action={
                <button className="btn btn-primary btn-sm" onClick={openAdd}>
                  <Plus size={14} />
                  Add transaction
                </button>
              }
            />
          )}
        </section>
        <section className="panel budget-panel">
          <SectionHeading
            title="Monthly budget"
            subtitle="Keep your spending on track"
            action={
              <button
                className="icon-button small"
                onClick={() => navigate("/budgets")}
                aria-label="Manage budgets"
              >
                <ArrowUpRight size={16} />
              </button>
            }
          />
          <div className="budget-total">
            <div>
              <span className="muted-text">Spent this month</span>
              <strong>
                {money(spent, currency)}{" "}
                <small>of {money(budget, currency)}</small>
              </strong>
            </div>
            <span
              className={`budget-percent ${budget && spent / budget >= 1 ? "over" : budget && spent / budget >= 0.8 ? "warning" : ""}`}
            >
              {budgetUtilization(spent, budget)}%
            </span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${budget && spent / budget >= 1 ? "over" : budget && spent / budget >= 0.8 ? "warning" : ""}`}
              style={{ width: `${budgetUtilization(spent, budget)}%` }}
            />
          </div>
          <div className="budget-foot">
            <span>
              {budget > spent
                ? `${money(budget - spent, currency)} remaining`
                : budget < spent
                  ? `${money(spent - budget, currency)} over budget`
                  : "Budget fully used"}
            </span>
            <button
              className="text-action"
              onClick={() => navigate("/budgets")}
            >
              Manage
            </button>
          </div>
          {budget && spent / budget >= 0.8 && (
            <div
              className={`budget-alert ${spent >= budget ? "alert-red" : ""}`}
            >
              <Bell size={15} />
              {spent >= budget
                ? "You have exceeded your monthly budget."
                : "You have used 80% or more of your monthly budget."}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={21} />
      </div>
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}
function TransactionTable({ transactions, currency, edit, remove }) {
  return (
    <div className="table-wrap">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Date</th>
            <th>Category</th>
            <th className="amount-head">Amount</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id}>
              <td>
                <div className="transaction-name">
                  <span className={`transaction-symbol ${t.type}`}>
                    {t.type === "income" ? (
                      <ArrowDownLeft size={16} />
                    ) : (
                      <ArrowUpRight size={16} />
                    )}
                  </span>
                  <span>
                    <strong>{t.title}</strong>
                    <small>{t.paymentMethod || t.type}</small>
                  </span>
                </div>
              </td>
              <td className="date-cell">{formatDate(t.date)}</td>
              <td>
                <span className="category-pill">{t.category}</span>
              </td>
              <td className={`amount-cell ${t.type}`}>
                {t.type === "income" ? "+" : "−"}
                {money(t.amount, currency)}
              </td>
              <td>
                <div className="row-actions">
                  <button
                    className="icon-button tiny"
                    onClick={() => edit(t)}
                    aria-label={`Edit ${t.title}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className="icon-button tiny danger-hover"
                    onClick={() => remove(t.id)}
                    aria-label={`Delete ${t.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Transactions({ transactions, currency, edit, remove }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const filtered = useMemo(() => {
    let list = transactions.filter(
      (t) =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.notes || "").toLowerCase().includes(search.toLowerCase()),
    );
    if (type !== "all") list = list.filter((t) => t.type === type);
    if (category !== "all") list = list.filter((t) => t.category === category);
    list = filterByDateRange(list, start, end);
    return list.sort((a, b) =>
      sort === "oldest"
        ? a.date.localeCompare(b.date)
        : sort === "highest"
          ? b.amount - a.amount
          : sort === "lowest"
            ? a.amount - b.amount
            : b.date.localeCompare(a.date),
    );
  }, [transactions, search, type, category, start, end, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);
  const clear = () => {
    setSearch("");
    setType("all");
    setCategory("all");
    setStart("");
    setEnd("");
    setSort("newest");
    setPage(1);
  };
  return (
    <>
      <div className="page-intro">
        <div>
          <p>Keep every rupee accounted for.</p>
          <h2>All transactions</h2>
        </div>
        <div className="intro-stat">
          <span>Total records</span>
          <strong>{transactions.length}</strong>
        </div>
      </div>
      <section className="panel transactions-page-panel">
        <div className="filter-toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search transactions..."
              aria-label="Search transactions"
            />
          </label>
          <label className="select-filter">
            <Filter size={15} />
            <select
              aria-label="Filter by type"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </label>
          <label className="select-filter">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {[
                ...new Set([
                  ...expenseCategories,
                  "Salary",
                  "Freelance",
                  "Business",
                  "Investments",
                  "Gifts",
                ]),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="date-filter">
            <span>From</span>
            <input
              type="date"
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                setPage(1);
              }}
              aria-label="Start date"
            />
          </label>
          <label className="date-filter">
            <span>To</span>
            <input
              type="date"
              value={end}
              onChange={(e) => {
                setEnd(e.target.value);
                setPage(1);
              }}
              aria-label="End date"
            />
          </label>
          <label className="select-filter sort-filter">
            <ListFilter size={15} />
            <select
              aria-label="Sort transactions"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest amount</option>
              <option value="lowest">Lowest amount</option>
            </select>
          </label>
          <button className="text-action clear-filter" onClick={clear}>
            Clear filters
          </button>
        </div>
        {shown.length ? (
          <TransactionTable
            transactions={shown}
            currency={currency}
            edit={edit}
            remove={remove}
          />
        ) : (
          <EmptyState
            icon={Search}
            title="No matching transactions"
            text="Try changing your search or filters."
            action={
              <button className="btn btn-secondary btn-sm" onClick={clear}>
                Clear filters
              </button>
            }
          />
        )}
        <div className="table-pagination">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div>
            <button
              className="btn btn-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="page-number">
              {page} / {pages}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
function Budgets({ month, monthTx, budgets, setBudgets, currency, notify }) {
  const [monthly, setMonthly] = useState(String(budgets.monthly || ""));
  const [category, setCategory] = useState("Food & Dining");
  const [limit, setLimit] = useState("");
  const spent = totalExpenses(monthTx);
  const totals = categoryTotals(monthTx);
  const allCategories = [
    ...new Set([
      ...expenseCategories,
      ...Object.keys(budgets.categories || {}),
    ]),
  ];
  const saveMonthly = (e) => {
    e.preventDefault();
    if (!Number.isFinite(Number(monthly)) || Number(monthly) <= 0)
      return notify("Monthly budget must be greater than zero");
    setBudgets((b) => ({
      ...b,
      monthly: Math.round(Number(monthly) * 100) / 100,
    }));
    notify("Monthly budget saved");
  };
  const saveCategory = (e) => {
    e.preventDefault();
    if (!Number.isFinite(Number(limit)) || Number(limit) <= 0)
      return notify("Category limit must be greater than zero");
    setBudgets((b) => ({
      ...b,
      categories: {
        ...b.categories,
        [category]: Math.round(Number(limit) * 100) / 100,
      },
    }));
    setLimit("");
    notify(`${category} budget saved`);
  };
  const removeCategory = (c) => {
    setBudgets((b) => ({
      ...b,
      categories: Object.fromEntries(
        Object.entries(b.categories || {}).filter(([key]) => key !== c),
      ),
    }));
    notify(`${c} budget removed`);
  };
  return (
    <>
      <div className="page-intro">
        <div>
          <p>Give every rupee a purpose.</p>
          <h2>Budgets & limits</h2>
        </div>
        <div className="intro-stat">
          <span>Tracking month</span>
          <strong>{monthLabel(month)}</strong>
        </div>
      </div>
      <div className="budget-page-grid">
        <section className="panel budget-config-panel">
          <div className="panel-heading-icon">
            <span className="large-panel-icon purple">
              <Target size={20} />
            </span>
            <div>
              <h3>Monthly spending limit</h3>
              <p>Set a cap for your total monthly expenses.</p>
            </div>
          </div>
          <form className="inline-budget-form" onSubmit={saveMonthly}>
            <label>
              Monthly budget ({currency})
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                required
                placeholder="30000"
              />
            </label>
            <button className="btn btn-primary" type="submit">
              Save budget
            </button>
          </form>
          <div className="budget-overview-card">
            <div className="budget-total">
              <div>
                <span className="muted-text">Spent in {monthLabel(month)}</span>
                <strong>
                  {money(spent, currency)}{" "}
                  <small>
                    of {money(Number(budgets.monthly) || 0, currency)}
                  </small>
                </strong>
              </div>
              <span
                className={`budget-percent ${spent > Number(budgets.monthly) ? "over" : spent >= Number(budgets.monthly) * 0.8 ? "warning" : ""}`}
              >
                {budgetUtilization(spent, budgets.monthly)}%
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${spent > Number(budgets.monthly) ? "over" : spent >= Number(budgets.monthly) * 0.8 ? "warning" : ""}`}
                style={{
                  width: `${budgetUtilization(spent, budgets.monthly)}%`,
                }}
              />
            </div>
            <p className="budget-note">
              {spent > Number(budgets.monthly)
                ? `Over by ${money(spent - Number(budgets.monthly), currency)}`
                : `${money(Math.max(0, Number(budgets.monthly) - spent), currency)} left to spend`}
            </p>
          </div>
        </section>
        <section className="panel budget-config-panel">
          <div className="panel-heading-icon">
            <span className="large-panel-icon green">
              <PieIcon size={20} />
            </span>
            <div>
              <h3>Category budgets</h3>
              <p>Set limits for the areas that matter to you.</p>
            </div>
          </div>
          <form className="category-budget-form" onSubmit={saveCategory}>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {allCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Monthly limit ({currency})
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                placeholder="5000"
                required
              />
            </label>
            <button className="btn btn-primary" type="submit">
              <Plus size={16} /> Add limit
            </button>
          </form>
        </section>
      </div>
      <section className="panel category-budgets-list">
        <SectionHeading
          title="Your category limits"
          subtitle={`Spending status for ${monthLabel(month)}`}
        />
        {Object.entries(budgets.categories || {}).length ? (
          <div className="budget-list">
            {Object.entries(budgets.categories).map(([name, amount], i) => {
              const value = totals[name] || 0;
              const pct = budgetUtilization(value, amount);
              const status =
                value > amount
                  ? "over"
                  : value >= amount * 0.8
                    ? "warning"
                    : "";
              return (
                <div className="budget-list-item" key={name}>
                  <div className="budget-list-top">
                    <span className="budget-category">
                      <i
                        className="legend-dot"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      {name}
                    </span>
                    <button
                      className="icon-button tiny danger-hover"
                      aria-label={`Remove ${name} budget`}
                      onClick={() => removeCategory(name)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="budget-list-amounts">
                    <strong>
                      {money(value, currency)} <small>spent</small>
                    </strong>
                    <span>Limit {money(amount, currency)}</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${status}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="budget-list-foot">
                    <span className={status ? "warning-text" : ""}>
                      {status === "over"
                        ? "Limit exceeded"
                        : status === "warning"
                          ? "Approaching limit"
                          : `${money(Math.max(0, amount - value), currency)} remaining`}
                    </span>
                    <span>{pct}% used</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Target}
            title="No category budgets yet"
            text="Add a category limit above to start tracking spending."
          />
        )}
      </section>
    </>
  );
}
function Analytics({ transactions, monthTx, month, currency }) {
  const totals = categoryTotals(monthTx);
  const cats = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(
      Number(month.slice(0, 4)),
      Number(month.slice(5, 7)) - 1 - (5 - i),
      1,
    );
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const tx = monthlyTransactions(transactions, key);
    return {
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      Income: totalIncome(tx),
      Expenses: totalExpenses(tx),
      Savings: totalIncome(tx) - totalExpenses(tx),
    };
  });
  const avg = monthTx.filter((t) => t.type === "expense").length
    ? totalExpenses(monthTx) /
      Math.max(
        1,
        new Set(monthTx.filter((t) => t.type === "expense").map((t) => t.date))
          .size,
      )
    : 0;
  const highest = cats[0];
  const previous = monthly[monthly.length - 2]?.Expenses || 0;
  const current = totalExpenses(monthTx);
  const change = previous > 0 ? ((current - previous) / previous) * 100 : null;
  return (
    <>
      <div className="page-intro">
        <div>
          <p>Patterns that make your money clearer.</p>
          <h2>Financial insights</h2>
        </div>
        <div className="intro-stat">
          <span>Month analysed</span>
          <strong>{monthLabel(month)}</strong>
        </div>
      </div>
      <div className="insight-grid">
        <article className="insight-card">
          <span className="insight-icon purple">
            <PieIcon size={18} />
          </span>
          <span className="insight-label">Top spending category</span>
          <strong>{highest?.[0] || "—"}</strong>
          <small>
            {highest ? money(highest[1], currency) : "No expenses recorded"}
          </small>
        </article>
        <article className="insight-card">
          <span className="insight-icon red">
            <TrendingDown size={18} />
          </span>
          <span className="insight-label">Average daily spend</span>
          <strong>{money(avg, currency)}</strong>
          <small>Based on days with expenses</small>
        </article>
        <article className="insight-card">
          <span className="insight-icon green">
            <Wallet size={18} />
          </span>
          <span className="insight-label">Savings rate</span>
          <strong>{savingsRate(monthTx)}%</strong>
          <small>Income retained this month</small>
        </article>
        <article className="insight-card">
          <span className="insight-icon blue">
            <Activity size={18} />
          </span>
          <span className="insight-label">Spend vs. last month</span>
          <strong>
            {change === null
              ? "—"
              : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`}
          </strong>
          <small>
            {change === null
              ? "Not enough previous data"
              : change > 0
                ? "Spending increased"
                : "Spending decreased"}
          </small>
        </article>
      </div>
      <section className="panel analytics-chart-panel">
        <SectionHeading
          title="Cash flow over time"
          subtitle="Monthly income, expenses and savings"
        />
        <div className="large-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38b982" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#38b982" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f07882" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#f07882" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                tickFormatter={(v) =>
                  v >= 1000 ? `${Math.round(v / 1000)}k` : v
                }
              />
              <Tooltip
                formatter={(v) => money(v, currency)}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="Income"
                stroke="#38b982"
                fill="url(#incomeFill)"
                strokeWidth={2.5}
              />
              <Area
                type="monotone"
                dataKey="Expenses"
                stroke="#f07882"
                fill="url(#expenseFill)"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <div className="dashboard-grid analytics-bottom">
        <section className="panel">
          <SectionHeading
            title="Category breakdown"
            subtitle="Where this month's expenses went"
          />
          {cats.length ? (
            cats.map(([name, value], i) => (
              <div className="analytics-category" key={name}>
                <div>
                  <span>
                    <i
                      className="legend-dot"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    {name}
                  </span>
                  <strong>{money(value, currency)}</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${current ? (value / current) * 100 : 0}%`,
                      background: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={PieIcon}
              title="No data yet"
              text="Add expenses to generate category insights."
            />
          )}
        </section>
        <section className="panel">
          <SectionHeading
            title="Monthly summary"
            subtitle="Current month at a glance"
          />
          <div className="analytics-summary-row">
            <span>Total income</span>
            <strong className="positive-text">
              {money(totalIncome(monthTx), currency)}
            </strong>
          </div>
          <div className="analytics-summary-row">
            <span>Total expenses</span>
            <strong className="negative-text">
              {money(totalExpenses(monthTx), currency)}
            </strong>
          </div>
          <div className="analytics-summary-row">
            <span>Net savings</span>
            <strong>
              {money(totalIncome(monthTx) - totalExpenses(monthTx), currency)}
            </strong>
          </div>
          <div className="analytics-summary-row">
            <span>Transactions</span>
            <strong>{monthTx.length}</strong>
          </div>
          <div className="analytics-summary-row">
            <span>Average transaction</span>
            <strong>
              {money(
                monthTx.length
                  ? monthTx.reduce((s, t) => s + t.amount, 0) / monthTx.length
                  : 0,
                currency,
              )}
            </strong>
          </div>
        </section>
      </div>
    </>
  );
}
function Settings({
  preferences,
  setPreferences,
  loadSamples,
  clearData,
  exportCSV,
  exportJSON,
  importCSV,
  importJSON,
  notify,
  transactionsCount,
}) {
  const [currency, setCurrency] = useState(preferences.currency || "INR");
  const saveCurrency = (e) => {
    e.preventDefault();
    setPreferences((p) => ({ ...p, currency }));
    notify("Currency preference saved");
  };
  return (
    <>
      <div className="page-intro">
        <div>
          <p>Make Mintly work for you.</p>
          <h2>Settings & data</h2>
        </div>
      </div>
      <div className="settings-layout">
        <div className="settings-main">
          <section className="panel settings-panel">
            <div className="settings-section-heading">
              <span className="settings-icon">
                <SettingsIcon size={18} />
              </span>
              <div>
                <h3>Preferences</h3>
                <p>Customize how your finances are displayed.</p>
              </div>
            </div>
            <form className="settings-row" onSubmit={saveCurrency}>
              <div>
                <strong>Display currency</strong>
                <p>Choose the currency used across the app.</p>
              </div>
              <div className="settings-control">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Display currency"
                >
                  <option value="INR">INR — Indian Rupee (₹)</option>
                  <option value="USD">USD — US Dollar ($)</option>
                  <option value="EUR">EUR — Euro (€)</option>
                  <option value="GBP">GBP — British Pound (£)</option>
                  <option value="CAD">CAD — Canadian Dollar</option>
                  <option value="AUD">AUD — Australian Dollar</option>
                </select>
                <button className="btn btn-secondary btn-sm" type="submit">
                  Save
                </button>
              </div>
            </form>
            <div className="settings-row">
              <div>
                <strong>Appearance</strong>
                <p>Switch between light and dark theme.</p>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setPreferences((p) => ({
                    ...p,
                    theme: p.theme === "dark" ? "light" : "dark",
                  }))
                }
              >
                {preferences.theme === "dark" ? (
                  <Sun size={15} />
                ) : (
                  <Moon size={15} />
                )}{" "}
                {preferences.theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            </div>
          </section>
          <section className="panel settings-panel">
            <div className="settings-section-heading">
              <span className="settings-icon">
                <Download size={18} />
              </span>
              <div>
                <h3>Import & export</h3>
                <p>Keep a backup or move your transactions between tools.</p>
              </div>
            </div>
            <div className="settings-row">
              <div>
                <strong>Export transactions as CSV</strong>
                <p>
                  Spreadsheet-friendly format with your transaction records.
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={exportCSV}>
                <Download size={15} /> Export CSV
              </button>
            </div>
            <div className="settings-row">
              <div>
                <strong>Full JSON backup</strong>
                <p>Includes transactions, budgets and preferences.</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={exportJSON}>
                <Download size={15} /> Backup JSON
              </button>
            </div>
            <div className="settings-row">
              <div>
                <strong>Import CSV transactions</strong>
                <p>
                  Validate and add transactions. Duplicate rows are skipped
                  where possible.
                </p>
              </div>
              <label className="btn btn-secondary btn-sm file-button">
                <Upload size={15} /> Choose CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={importCSV}
                />
              </label>
            </div>
            <div className="settings-row">
              <div>
                <strong>Restore JSON backup</strong>
                <p>Restoring replaces current data after confirmation.</p>
              </div>
              <label className="btn btn-secondary btn-sm file-button">
                <FileUp size={15} /> Restore backup
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={importJSON}
                />
              </label>
            </div>
          </section>
          <section className="panel settings-panel">
            <div className="settings-section-heading">
              <span className="settings-icon">
                <BriefcaseBusiness size={18} />
              </span>
              <div>
                <h3>Demo data</h3>
                <p>Use fictional transactions to explore the dashboard.</p>
              </div>
            </div>
            <div className="settings-row">
              <div>
                <strong>Load sample transactions</strong>
                <p>
                  Add fictional entries across multiple months for
                  demonstration.
                </p>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  if (
                    window.confirm(
                      "Load demo transactions? This replaces the current transaction list.",
                    )
                  ) {
                    loadSamples();
                    notify("Fictional sample data loaded");
                  }
                }}
              >
                Load demo data
              </button>
            </div>
            <div className="settings-row danger-row">
              <div>
                <strong>Clear all data</strong>
                <p>
                  Delete transactions and reset budget settings in this browser.
                </p>
              </div>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (
                    window.confirm(
                      "Clear all transactions and reset budgets? This cannot be undone. Export a backup first if you need one.",
                    )
                  ) {
                    clearData();
                    notify("Local data cleared");
                  }
                }}
              >
                <Trash2 size={15} /> Clear data
              </button>
            </div>
          </section>
        </div>
        <aside className="settings-aside">
          <div className="panel privacy-card">
            <span className="privacy-shield">
              <Check size={20} />
            </span>
            <h3>Your data, your device.</h3>
            <p>
              Mintly stores information in this browser's LocalStorage. It is
              not sent to a server or synced across devices.
            </p>
            <div className="privacy-divider" />
            <div className="privacy-point">
              <Check size={14} />
              <span>No bank login required</span>
            </div>
            <div className="privacy-point">
              <Check size={14} />
              <span>No external finance API</span>
            </div>
            <div className="privacy-point">
              <Check size={14} />
              <span>Export or delete any time</span>
            </div>
            <p className="privacy-warning">
              LocalStorage is not encrypted. Avoid using shared devices for
              sensitive financial records.
            </p>
          </div>
          <div className="panel app-info">
            <span className="brand-mark">
              <Wallet size={19} />
            </span>
            <h3>Mintly Expense Tracker</h3>
            <span className="version-tag">VERSION 1.0.0</span>
            <p>
              A lightweight personal finance project built with React, Vite and
              Recharts.
            </p>
            <div className="app-info-bottom">
              <span>Transactions saved</span>
              <strong>{transactionsCount}</strong>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
export default function App() {
  return <AppShell />;
}
