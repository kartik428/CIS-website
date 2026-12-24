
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

const COLORS = [
  "#3B82F6",
  "#16A34A",
  "#F97316",
  "#8B5CF6",
];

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

      const response = await api.get(
        "/admin/finance/overview",
        { params }
      );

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

  // Automatically fetch overview when a preset changes.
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

      const [monthlyResult, paymentResult] =
        await Promise.allSettled([
          api.get("/admin/finance/monthly-analytics"),
          api.get("/admin/finance/payment-methods"),
        ]);

      if (monthlyResult.status === "fulfilled") {
        setMonthlyData(
          monthlyResult.value.data.analytics || []
        );
      } else {
        setMonthlyData([]);
        setAnalyticsError(
          monthlyResult.reason?.response?.data?.message ||
            "Failed to load monthly analytics."
        );
      }

      if (paymentResult.status === "fulfilled") {
        setPaymentData(
          paymentResult.value.data.paymentMethods || []
        );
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
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-l-blue-500",
    },
    {
      title: "Pending Payments",
      value: overview?.pendingPayments,
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-l-orange-500",
    },
    {
      title: "Installation Revenue",
      value: overview?.installationRevenue,
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-l-green-500",
    },
    {
      title: "Installation Profit",
      value: overview?.installationProfit,
      icon: BriefcaseBusiness,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-l-purple-500",
    },
    {
      title: "Installation Expenses",
      value: overview?.installationExpenses,
      icon: TrendingDown,
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-l-red-500",
    },
    {
      title: "Business Expenses",
      value: overview?.businessExpenses,
      icon: CreditCard,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-l-indigo-500",
    },
  ];

  // -------------------- Payment Labels --------------------

  const getPaymentLabel = (method) => {
    return method
      ?.replaceAll("_", " ")
      ?.replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 md:p-6">

      {/* Header */}

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-100 p-2">
              <ChartNoAxesCombined
                size={23}
                className="text-blue-600"
              />
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Finance Dashboard
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Monitor collections, payments, expenses and
            installation profitability.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={overviewLoading || analyticsLoading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              overviewLoading || analyticsLoading
                ? "animate-spin"
                : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* Date Filter */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <CalendarDays
                size={18}
                className="text-blue-600"
              />

              <h2 className="font-semibold text-gray-800">
                Financial Period
              </h2>
            </div>

            <p className="text-sm text-gray-500">
              Select a period to filter your financial overview.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">

            <div className="w-full sm:w-48">
              <label className="mb-1 block text-xs font-medium text-gray-500">
                Select Period
              </label>

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  <label className="mb-1 block text-xs font-medium text-gray-500">
                    From Date
                  </label>

                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-500">
                    To Date
                  </label>

                  <input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={fetchOverview}
                  disabled={!from || !to || overviewLoading}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  Apply Filter
                </button>
              </>
            )}

          </div>
        </div>
      </div>

      {/* Overview Error */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Overview Cards */}

      {overviewLoading && !overview ? (
        <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
          Loading financial overview...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className={`rounded-xl border border-gray-200 border-l-4 ${card.border} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <div className={`rounded-lg p-2.5 ${card.bg}`}>
                    <Icon
                      size={21}
                      className={card.color}
                    />
                  </div>
                </div>

                <h2 className="mt-5 text-2xl font-bold tracking-tight text-gray-900">
                  {formatCurrency(card.value)}
                </h2>

                <p className="mt-2 text-xs text-gray-400">
                  {period === "all_time"
                    ? "All-time figure"
                    : period === "custom"
                      ? "Selected date range"
                      : "Selected financial period"}
                </p>
              </div>
            );
          })}

        </div>
      )}

      {/* Financial Summary */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

        <div className="mb-5 flex items-center gap-2">
          <IndianRupee
            size={20}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-gray-900">
            Financial Summary
          </h2>
        </div>

        <div className="space-y-4">

          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <span className="text-sm text-gray-500">
              Total Payable
            </span>

            <span className="font-semibold text-gray-900">
              {formatCurrency(overview?.totalPayable)}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <span className="text-sm text-gray-500">
              Total Collections
            </span>

            <span className="font-semibold text-green-600">
              {formatCurrency(overview?.totalCollections)}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <span className="text-sm text-gray-500">
              Total Expenses
            </span>

            <span className="font-semibold text-red-600">
              {formatCurrency(overview?.totalExpenses)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Outstanding Payments (All Time)
            </span>

            <span className="text-lg font-bold text-orange-600">
              {formatCurrency(overview?.pendingPayments)}
            </span>
          </div>

        </div>
      </div>

      {/* Analytics Error */}

      {analyticsError && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
          {analyticsError}
        </div>
      )}

      {/* Charts Grid */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Monthly Financial Analytics */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2">

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Revenue & Expenses
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Monthly financial performance over the last 12 months.
            </p>
          </div>

          {analyticsLoading ? (
            <div className="flex h-[350px] items-center justify-center text-sm text-gray-500">
              Loading monthly analytics...
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="flex h-[350px] items-center justify-center text-sm text-gray-400">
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
                    stroke="#E5E7EB"
                  />

                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 12, fill: "#6B7280" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `₹${(value / 1000).toFixed(0)}k`
                        : `₹${value}`
                    }
                    tick={{ fontSize: 11, fill: "#6B7280" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    labelFormatter={(label) => formatMonth(label)}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #E5E7EB",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="collections"
                    name="Collections"
                    fill="#3B82F6"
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
                    fill="#F97316"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Bar
                    dataKey="businessExpenses"
                    name="Business Expenses"
                    fill="#8B5CF6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                  <Line
                    type="monotone"
                    dataKey="installationProfit"
                    name="Installation Profit"
                    stroke="#0F766E"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />

                </ComposedChart>
              </ResponsiveContainer>

            </div>
          )}
        </div>

        {/* Payment Method Breakdown */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Payment Methods
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              All-time collection distribution.
            </p>
          </div>

          {analyticsLoading ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
              Loading payment data...
            </div>
          ) : paymentData.length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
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
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                      <span className="text-sm capitalize text-gray-600">
                        {getPaymentLabel(item.method)}
                      </span>

                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">
                        {formatCurrency(item.totalAmount)}
                      </p>

                      <p className="text-xs text-gray-400">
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

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
        <p className="text-xs leading-5 text-blue-700">
          <strong>Reporting note:</strong> Collections are grouped by
          payment date. Expenses are grouped by expense date.
          Installation revenue currently uses booking creation date.
          Pending payments represent all-time outstanding balances.
        </p>
      </div>

    </div>
  );
};

export default Finance;
