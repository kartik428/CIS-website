
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  CalendarCheck,
  Bell,
  CalendarClock,
  ArrowUpRight,
  Clock,
  RefreshCw,
  AlertCircle,
  Activity,
  CheckCircle2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ResponsiveContainer,
  LineChart,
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

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusStyle = (status) => {
  const styles = {
    new: "bg-amber-50 text-amber-700 ring-amber-200",
    contacted: "bg-orange-50 text-orange-700 ring-orange-200",
    contact_pending: "bg-amber-50 text-amber-700 ring-amber-200",
    in_progress: "bg-violet-50 text-violet-700 ring-violet-200",
    converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    closed: "bg-slate-100 text-slate-600 ring-slate-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    assigned: "bg-violet-50 text-violet-700 ring-violet-200",
    completed: "bg-green-50 text-green-700 ring-green-200",
    cancelled: "bg-red-50 text-red-700 ring-red-200",
  };

  return (
    styles[status?.toLowerCase()] ||
    "bg-slate-100 text-slate-600 ring-slate-200"
  );
};


// -------------------- Chart Data --------------------


const getMonthlyTrend = (enquiries, bookings, range) => {
  const now = new Date();
  const records = [
    ...enquiries.map((item) => ({
      ...item,
      type: "enquiries",
    })),
    ...bookings.map((item) => ({
      ...item,
      type: "bookings",
    })),
  ];

  let startDate = new Date(now);
  let endDate = new Date(now);
  let interval = "month";

  if (range === "1d") {
    startDate.setHours(0, 0, 0, 0);
    interval = "hour";
  } else if (range === "30d") {
    startDate.setDate(now.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);
    interval = "day";
  } else if (range === "90d") {
    startDate.setDate(now.getDate() - 89);
    startDate.setHours(0, 0, 0, 0);
    interval = "day";
  } else if (range === "6m") {
    startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  } else if (range === "12m") {
    startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  } else if (range === "all") {
    const validDates = records
      .map((item) => new Date(item.createdAt))
      .filter((date) => !Number.isNaN(date.getTime()));

    if (validDates.length) {
      const earliest = new Date(
        Math.min(...validDates.map((date) => date.getTime()))
      );

      startDate = new Date(
        earliest.getFullYear(),
        earliest.getMonth(),
        1
      );
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
  }

  const buckets = new Map();

  const addBucket = (date) => {
    let key;
    let label;

    if (interval === "hour") {
      key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
      label = date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (interval === "day") {
      key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      label = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
    } else {
      key = `${date.getFullYear()}-${date.getMonth()}`;
      label = date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });
    }

    return { key, label };
  };

  const cursor = new Date(startDate);

  while (cursor <= endDate) {
    const { key, label } = addBucket(cursor);

    buckets.set(key, {
      key,
      month: label,
      enquiries: 0,
      bookings: 0,
    });

    if (interval === "hour") {
      cursor.setHours(cursor.getHours() + 1);
    } else if (interval === "day") {
      cursor.setDate(cursor.getDate() + 1);
    } else {
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  records.forEach((item) => {
    if (!item.createdAt) return;

    const date = new Date(item.createdAt);

    if (
      Number.isNaN(date.getTime()) ||
      date < startDate ||
      date > endDate
    ) {
      return;
    }

    const { key } = addBucket(date);
    const bucket = buckets.get(key);

    if (bucket) {
      bucket[item.type]++;
    }
  });

  return Array.from(buckets.values());
};


const ENQUIRY_STATUSES = [
  { key: "new", label: "New", color: "#d97706" },
  { key: "contacted", label: "Contacted", color: "#ea580c" },
  { key: "in_progress", label: "In Progress", color: "#8b5cf6" },
  { key: "converted", label: "Converted", color: "#059669" },
  { key: "closed", label: "Closed", color: "#94a3b8" },
];

const BOOKING_STATUSES = [
  { key: "new", label: "New", color: "#d97706" },
  { key: "contact_pending", label: "Contact Pending", color: "#f59e0b" },
  { key: "contacted", label: "Contacted", color: "#ea580c" },
  { key: "pending", label: "Pending", color: "#f59e0b" },
  { key: "confirmed", label: "Confirmed", color: "#059669" },
  { key: "assigned", label: "Assigned", color: "#8b5cf6" },
  { key: "in_progress", label: "In Progress", color: "#6366f1" },
  { key: "completed", label: "Completed", color: "#16a34a" },
  { key: "cancelled", label: "Cancelled", color: "#dc2626" },
];

const getPieData = (records, statuses) => {
  return statuses.map((status) => ({
    name: status.label,
    value: records.filter(
      (item) => item.status?.toLowerCase() === status.key
    ).length,
    color: status.color,
  }));
};

// -------------------- Reusable Components --------------------

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
  loading,
}) => (
  <Card className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
    <CardContent className="p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {loading ? "—" : value}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${iconStyle}`}
        >
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 h-1 w-0 bg-amber-500 transition-all duration-300 group-hover:w-full" />
    </CardContent>
  </Card>
);

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
      <ClipboardList size={22} className="text-slate-400" />
    </div>
    <p className="mt-3 text-sm font-medium text-slate-600">
      {message}
    </p>
    <p className="mt-1 text-xs text-slate-400">
      New records will appear here.
    </p>
  </div>
);

// -------------------- Pie Chart Component --------------------

const StatusPieChart = ({
  title,
  description,
  records,
  statuses,
  loading,
}) => {
  const chartData = getPieData(records, statuses);
  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <CardHeader className="pb-1">
        <CardTitle className="text-base font-bold text-slate-900">
          {title}
        </CardTitle>
        <p className="text-sm text-slate-500">
          {description}
        </p>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
            Loading chart...
          </div>
        ) : total === 0 ? (
          <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
            No status data available.
          </div>
        ) : (
          <>
            <div className="relative h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      value,
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900">
                  {total}
                </span>
                <span className="text-xs text-slate-400">
                  Total
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {chartData
                .filter((item) => item.value > 0)
                .map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-600">
                        {item.name}
                      </span>
                    </div>

                    <span className="font-semibold tabular-nums text-slate-800">
                      {item.value}
                    </span>
                  </div>
                ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

// -------------------- Stock-style Trend Chart --------------------


const TrendChart = ({ data, loading, range, setRange }) => {
  const ranges = [
    { label: "1D", value: "1d" },
    { label: "30D", value: "30d" },
    { label: "90D", value: "90d" },
    { label: "6M", value: "6m" },
    { label: "1Y", value: "12m" },
    { label: "All", value: "all" },
  ];

  return (
    <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Activity size={18} />
            </div>

            <CardTitle className="text-base font-bold text-slate-900">
              Business Performance
            </CardTitle>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Enquiry and booking activity over time
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {ranges.map((option) => (
            <button
              key={option.value}
              onClick={() => setRange(option.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                range === option.value
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex h-[330px] items-center justify-center text-sm text-slate-400">
            Loading performance data...
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-[330px] items-center justify-center text-sm text-slate-400">
            No historical data available.
          </div>
        ) : (
          <div className="h-[330px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{
                  top: 15,
                  right: 15,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  dy={12}
                  minTickGap={20}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  width={35}
                />

                <Tooltip
                  cursor={{
                    stroke: "#cbd5e1",
                    strokeDasharray: "4 4",
                  }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 8px 25px rgba(15,23,42,0.08)",
                    fontSize: "12px",
                  }}
                  labelStyle={{
                    color: "#0f172a",
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{
                    fontSize: "12px",
                    paddingBottom: "20px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="enquiries"
                  name="Enquiries"
                  stroke="#d97706"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 7,
                    stroke: "#d97706",
                    strokeWidth: 3,
                    fill: "#fff",
                  }}
                  animationDuration={800}
                />

                <Line
                  type="monotone"
                  dataKey="bookings"
                  name="Bookings"
                  stroke="#059669"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 7,
                    stroke: "#059669",
                    strokeWidth: 3,
                    fill: "#fff",
                  }}
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
          <Clock size={14} />
          {range === "1d"
            ? "Today's activity, grouped hourly."
            : range === "0d"
              ? "Previous 24 hours, grouped hourly."
              : range === "30d"
                ? "Previous 30 days, grouped daily."
                : range === "90d"
                  ? "Previous 90 days, grouped daily."
                  : "Historical records grouped monthly."}
        </div>
      </CardContent>
    </Card>
  );
};

// -------------------- Dashboard --------------------

const Dashboard = () => {
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trendRange, setTrendRange] = useState("30d");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Admin authentication token not found.");
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [enquiryResult, bookingResult] =
        await Promise.allSettled([
          api.get("/enquiries", config),
          api.get("/bookings", config),
        ]);

      const errors = [];

      if (enquiryResult.status === "fulfilled") {
        setEnquiries(
          enquiryResult.value.data.enquiries || []
        );
      } else {
        setEnquiries([]);
        errors.push("Enquiries could not be loaded.");
      }

      if (bookingResult.status === "fulfilled") {
        setBookings(
          bookingResult.value.data.bookings || []
        );
      } else {
        setBookings([]);
        errors.push("Bookings could not be loaded.");
      }

      if (errors.length) {
        setError(errors.join(" "));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // -------------------- Statistics --------------------

  const totalEnquiries = enquiries.length;

  const newEnquiries = enquiries.filter(
    (item) => item.status === "new"
  ).length;

  const totalBookings = bookings.length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingBookings = bookings.filter((item) => {
    if (!item.preferredDate) return false;

    const bookingDate = new Date(item.preferredDate);

    return (
      !Number.isNaN(bookingDate.getTime()) &&
      bookingDate >= today
    );
  }).length;

  const confirmedBookings = bookings.filter(
    (item) => item.status === "confirmed"
  ).length;

  const completedBookings = bookings.filter(
    (item) => item.status === "completed"
  ).length;

  const stats = [
    {
      title: "Total Enquiries",
      value: totalEnquiries,
      description: "All customer enquiries",
      icon: MessageSquare,
      iconStyle: "bg-amber-50 text-amber-700",
    },
    {
      title: "New Enquiries",
      value: newEnquiries,
      description: "Awaiting follow-up",
      icon: Bell,
      iconStyle: "bg-orange-50 text-orange-700",
    },
    {
      title: "Total Bookings",
      value: totalBookings,
      description: "All customer bookings",
      icon: CalendarCheck,
      iconStyle: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Upcoming Bookings",
      value: upcomingBookings,
      description: "Today and future dates",
      icon: CalendarClock,
      iconStyle: "bg-violet-50 text-violet-700",
    },
  ];

  // -------------------- Historical Chart Data --------------------

  const monthlyTrend = useMemo(
    () => getMonthlyTrend(enquiries, bookings, trendRange),
    [enquiries, bookings, trendRange]
  );

  // -------------------- Recent Records --------------------

  const recentEnquiries = [...enquiries]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen space-y-7 bg-[#f8f8f7] p-4 md:p-7">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <ChevronRight size={13} />
            <span className="text-slate-600">Overview</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor your business activity, enquiries and bookings.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            onClick={() => setError("")}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Welcome Card */}
      <Card className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Activity size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Business at a glance
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                Keep track of customer requests and installation bookings from one place.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate("/dashboard/enquiries")}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <MessageSquare size={16} />
              Enquiries
            </button>

            <button
              onClick={() => navigate("/dashboard/bookings")}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <CalendarCheck size={16} />
              Bookings
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Business Summary
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Key numbers from your database
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <StatCard
              key={item.title}
              {...item}
              loading={loading}
            />
          ))}
        </div>
      </section>

      {/* Historical Trend Chart */}
      <TrendChart
        data={monthlyTrend}
        loading={loading}
        range={trendRange}
        setRange={setTrendRange}
      />

      {/* Pie Charts */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Status Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Breakdown of customer enquiries and bookings
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <StatusPieChart
            title="Enquiry Status"
            description="Customer enquiry distribution"
            records={enquiries}
            statuses={ENQUIRY_STATUSES}
            loading={loading}
          />

          <StatusPieChart
            title="Booking Status"
            description="Installation booking distribution"
            records={bookings}
            statuses={BOOKING_STATUSES}
            loading={loading}
          />
        </div>
      </section>

      {/* Booking Overview */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900">
            Booking Overview
          </CardTitle>
          <p className="text-sm text-slate-500">
            Important booking numbers
          </p>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Confirmed
                </span>
                <CheckCircle2 size={18} className="text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loading ? "—" : confirmedBookings}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Completed
                </span>
                <CalendarCheck size={18} className="text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loading ? "—" : completedBookings}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-amber-800">
                  Upcoming
                </span>
                <CalendarDays size={18} className="text-amber-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-amber-900">
                {loading ? "—" : upcomingBookings}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Enquiries */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Enquiries
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest customer requests
              </p>
            </div>

            <button
              onClick={() => navigate("/dashboard/enquiries")}
              className="flex items-center gap-1 text-sm font-semibold text-amber-700 transition hover:text-amber-800"
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Enquiry ID</th>
                  <th className="px-6 py-3.5 font-semibold">Customer</th>
                  <th className="px-6 py-3.5 font-semibold">Service</th>
                  <th className="px-6 py-3.5 font-semibold">Date</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-400">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : recentEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <EmptyState message="No enquiries found" />
                    </td>
                  </tr>
                ) : (
                  recentEnquiries.map((enquiry) => (
                    <tr
                      key={enquiry._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-800">
                        {enquiry.enquiryId || "—"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {enquiry.name || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {enquiry.service || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatDate(enquiry.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(enquiry.status)}`}
                        >
                          {formatStatus(enquiry.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recent Bookings */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Bookings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest customer installation bookings
              </p>
            </div>

            <button
              onClick={() => navigate("/dashboard/bookings")}
              className="flex items-center gap-1 text-sm font-semibold text-amber-700 transition hover:text-amber-800"
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Booking ID</th>
                  <th className="px-6 py-3.5 font-semibold">Customer</th>
                  <th className="px-6 py-3.5 font-semibold">Phone</th>
                  <th className="px-6 py-3.5 font-semibold">Booking Date</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-400">
                      Loading bookings...
                    </td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <EmptyState message="No bookings found" />
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-800">
                        {booking.bookingId || "—"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {booking.customerName || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {booking.customerPhone || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatDate(booking.preferredDate)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(booking.status)}`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Clock size={14} />
          Dashboard data is fetched from your database.
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Dashboard overview
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
