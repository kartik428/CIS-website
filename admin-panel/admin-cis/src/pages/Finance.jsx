import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  Clock,
  TrendingUp,
  TrendingDown,
  BriefcaseBusiness,
  CreditCard,
  RefreshCw,
  IndianRupee,
  CalendarDays,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import api from "@/lib/api";

// -------------------- Helpers --------------------

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatMonth = (value) => {
  if (!value) return "";

  return new Date(`${value}-01T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      month: "short",
      year: "2-digit",
    }
  );
};

const COLORS = ["#D97706", "#16A34A", "#64748B", "#A1A1AA"];

// -------------------- Main Component --------------------

const Finance = () => {
  const [period, setPeriod] = useState("this_month");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [overview, setOverview] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [paymentData, setPaymentData] = useState([]);

  const [overviewLoading, setOverviewLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [error, setError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  // -------------------- Fetch Overview --------------------

  const fetchOverview = useCallback(async () => {
    try {
      if (period === "custom" && (!from || !to)) {
        setError("Please select both start and end dates.");
        return;
      }

      if (period === "custom" && from > to) {
        setError("Start date cannot be after end date.");
        return;
      }

      setOverviewLoading(true);
      setError("");

      const params = { period };

      if (period === "custom") {
        params.from = from;
        params.to = to;
      }

      const response = await api.get("/admin/finance/overview", {
        params,
      });

      setOverview(response.data.overview);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load finance overview."
      );
    } finally {
      setOverviewLoading(false);
    }
  }, [period, from, to]);

  useEffect(() => {
    if (period !== "custom") {
      fetchOverview();
    }
  }, [period, fetchOverview]);

  // -------------------- Fetch Analytics --------------------

  const fetchAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      const [monthlyResult, paymentResult] = await Promise.allSettled([
        api.get("/admin/finance/monthly-analytics"),
        api.get("/admin/finance/payment-methods"),
      ]);

      if (monthlyResult.status === "fulfilled") {
        setMonthlyData(monthlyResult.value.data.analytics || []);
      } else {
        setMonthlyData([]);
        setAnalyticsError(
          monthlyResult.reason?.response?.data?.message ||
            "Failed to load monthly analytics."
        );
      }

      if (paymentResult.status === "fulfilled") {
        setPaymentData(paymentResult.value.data.paymentMethods || []);
      } else {
        setPaymentData([]);
        setAnalyticsError((previous) =>
          previous
            ? `${previous} Payment methods could not be loaded.`
            : "Failed to load payment methods."
        );
      }
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // -------------------- Refresh --------------------

  const handleRefresh = () => {
    fetchOverview();
    fetchAnalytics();
  };

  // -------------------- Overview Cards --------------------

  const cards = [
    {
      title: "Total Collections",
      value: overview?.totalCollections,
      icon: Wallet,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      description: "Payments received",
    },
    {
      title: "Pending Payments",
      value: overview?.pendingPayments,
      icon: Clock,
      color: "text-amber-700",
      bg: "bg-amber-50",
      description: "Outstanding balances",
    },
    {
      title: "Installation Revenue",
      value: overview?.installationRevenue,
      icon: TrendingUp,
      color: "text-green-700",
      bg: "bg-green-50",
      description: "Installation earnings",
    },
    {
      title: "Installation Profit",
      value: overview?.installationProfit,
      icon: BriefcaseBusiness,
      color: "text-violet-700",
      bg: "bg-violet-50",
      description: "Installation profit",
    },
    {
      title: "Installation Expenses",
      value: overview?.installationExpenses,
      icon: TrendingDown,
      color: "text-red-700",
      bg: "bg-red-50",
      description: "Installation costs",
    },
    {
      title: "Business Expenses",
      value: overview?.businessExpenses,
      icon: CreditCard,
      color: "text-slate-700",
      bg: "bg-slate-100",
      description: "Other business costs",
    },
  ];

  // -------------------- Payment Labels --------------------

  const getPaymentLabel = (method) =>
    method
      ?.replaceAll("_", " ")
      ?.replace(/\b\w/g, (char) => char.toUpperCase());

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-slate-600">Finance</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-2.5">
              <ChartNoAxesCombined
                size={23}
                className="text-amber-700"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Finance Dashboard
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Monitor collections, payments, expenses and profitability.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={overviewLoading || analyticsLoading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              overviewLoading || analyticsLoading ? "animate-spin" : ""
            }
          />
          Refresh Data
        </button>
      </div>

      {/* Date Filter */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <CalendarDays size={18} className="text-amber-700" />
              <h2 className="font-semibold text-slate-900">
                Financial Period
              </h2>
            </div>

            <p className="text-sm text-slate-500">
              Choose a date range to view your financial overview.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:w-48">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Select Period
              </label>

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              >
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_year">This Year</option>
                <option value="all_time">All Time</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {period === "custom" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    From Date
                  </label>

                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    To Date
                  </label>

                  <input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                  />
                </div>

                <button
                  onClick={fetchOverview}
                  disabled={!from || !to || overviewLoading}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {overviewLoading ? "Applying..." : "Apply Filter"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Overview Error */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-semibold">Error:</span>
          <span>{error}</span>
        </div>
      )}

      {/* Overview Cards */}

      {overviewLoading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading financial overview...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                      {formatCurrency(card.value)}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon size={21} className={card.color} />
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-400">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Financial Summary */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-50 p-2">
                <IndianRupee size={18} className="text-amber-700" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Financial Summary
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Overview of payable amounts, collections and expenses.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Payable
            </p>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {formatCurrency(overview?.totalPayable)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
              Total Collections
            </p>
            <p className="mt-2 text-xl font-bold text-emerald-700">
              {formatCurrency(overview?.totalCollections)}
            </p>
          </div>

          <div className="rounded-xl bg-red-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-red-700">
              Total Expenses
            </p>
            <p className="mt-2 text-xl font-bold text-red-700">
              {formatCurrency(overview?.totalExpenses)}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-amber-700">
              Outstanding Payments
            </p>
            <p className="mt-2 text-xl font-bold text-amber-700">
              {formatCurrency(overview?.pendingPayments)}
            </p>
            <p className="mt-1 text-xs text-amber-600">
              All-time outstanding balance
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Error */}

      {analyticsError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {analyticsError}
        </div>
      )}

      {/* Charts Grid */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Monthly Financial Analytics */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-50 p-2">
                <TrendingUp size={18} className="text-amber-700" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Revenue & Expenses
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Monthly financial performance over the last 12 months.
            </p>
          </div>

          {analyticsLoading ? (
            <div className="flex h-[350px] items-center justify-center text-sm text-slate-400">
              Loading monthly analytics...
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="flex h-[350px] items-center justify-center text-sm text-slate-400">
              No monthly analytics available.
            </div>
          ) : (
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />

                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `₹${(value / 1000).toFixed(0)}k`
                        : `₹${value}`
                    }
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    labelFormatter={(label) => formatMonth(label)}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="collections"
                    name="Collections"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Bar
                    dataKey="installationRevenue"
                    name="Installation Revenue"
                    fill="#16A34A"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Bar
                    dataKey="installationExpenses"
                    name="Installation Expenses"
                    fill="#EA580C"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Bar
                    dataKey="businessExpenses"
                    name="Business Expenses"
                    fill="#64748B"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Line
                    type="monotone"
                    dataKey="installationProfit"
                    name="Installation Profit"
                    stroke="#0F766E"
                    strokeWidth={3}
                    dot={{ r: 3, fill: "#0F766E" }}
                    activeDot={{ r: 6 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Payment Method Breakdown */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-50 p-2">
                <CreditCard size={18} className="text-amber-700" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Payment Methods
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              All-time collection distribution.
            </p>
          </div>

          {analyticsLoading ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
              Loading payment data...
            </div>
          ) : paymentData.length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
              No payment data available.
            </div>
          ) : (
            <>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentData}
                      dataKey="totalAmount"
                      nameKey="method"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {paymentData.map((item, index) => (
                        <Cell
                          key={item.method}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 space-y-4">
                {paymentData.map((item, index) => (
                  <div
                    key={item.method}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />

                      <span className="text-sm font-medium text-slate-600">
                        {getPaymentLabel(item.method)}
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(item.totalAmount)}
                      </p>

                      <p className="text-xs text-slate-400">
                        {item.percentage}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer Information */}

      <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-4">
        <p className="text-xs leading-6 text-slate-600">
          <strong className="text-slate-800">Reporting note:</strong>{" "}
          Collections are grouped by payment date. Expenses are grouped by
          expense date. Installation revenue currently uses booking creation
          date. Pending payments represent all-time outstanding balances.
        </p>
      </div>
    </div>
  );
};

export default Finance;