
import { useCallback, useEffect, useState } from "react";
import {
    ReceiptText,
    IndianRupee,
    CheckCircle2,
    Clock,
    XCircle,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    CalendarDays,
} from "lucide-react";

import api from "@/lib/api";

// -------------------- Helpers --------------------

const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const statusStyles = {
    completed: "bg-green-50 text-green-700 border-green-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    failed: "bg-red-50 text-red-700 border-red-200",
    refunded: "bg-slate-100 text-slate-700 border-slate-200",
};

// Get date range according to selected period
const getPeriodDates = (period) => {
    const now = new Date();

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    let start;
    let end;

    switch (period) {
        case "this_month":
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            end = now;
            break;

        case "previous_month":
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            end = new Date(now.getFullYear(), now.getMonth(), 0);
            break;

        case "this_year":
            start = new Date(now.getFullYear(), 0, 1);
            end = now;
            break;

        case "previous_year":
            start = new Date(now.getFullYear() - 1, 0, 1);
            end = new Date(now.getFullYear() - 1, 11, 31);
            break;

        default:
            return {};
    }

    return {
        startDate: formatDate(start),
        endDate: formatDate(end),
    };
};

// -------------------- Main Component --------------------

const PaymentHistory = () => {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({});

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalTransactions: 0,
        limit: 10,
    });

    // Filters
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");

    const [period, setPeriod] = useState("all_time");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // UI states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // -------------------- Fetch Payments --------------------

    const fetchPayments = useCallback(
        async (page = 1) => {
            // Validate custom date range
            if (period === "custom") {
                if (!startDate || !endDate) {
                    setTransactions([]);
                    setSummary({});
                    setPagination({
                        currentPage: 1,
                        totalPages: 1,
                        totalTransactions: 0,
                        limit: 10,
                    });
                    setLoading(false);
                    setError("Please select both start and end dates.");
                    return;
                }

                if (startDate > endDate) {
                    setLoading(false);
                    setError("Start date cannot be after end date.");
                    return;
                }
            }

            try {
                setLoading(true);
                setError("");


                const params = {
                    page,
                    limit: 10,
                    search: search.trim(),
                    period,
                    status: status || "all",
                    paymentMethod: paymentMethod || "all",
                };

                if (period === "custom") {
                    params.from = startDate;
                    params.to = endDate;
                }

                const response = await api.get("/admin/finance/payments", {
                    params,
                });

                setTransactions(response.data.transactions || []);
                setSummary(response.data.summary || {});

                setPagination(
                    response.data.pagination || {
                        currentPage: 1,
                        totalPages: 1,
                        totalTransactions: 0,
                        limit: 10,
                    }
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load payment history."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, status, paymentMethod, period, startDate, endDate]
    );

    // Automatically fetch when filters change
    useEffect(() => {
        if (period === "custom" && (!startDate || !endDate)) {
            setLoading(false);
            return;
        }

        const timer = setTimeout(() => {
            fetchPayments(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [fetchPayments, period, startDate, endDate]);

    // -------------------- Reset Filters --------------------

    const handleReset = () => {
        setSearch("");
        setStatus("");
        setPaymentMethod("");
        setPeriod("all_time");
        setStartDate("");
        setEndDate("");
    };

    // -------------------- Payment Labels --------------------

    const getMethodLabel = (method) => {
        if (!method) return "—";

        return method
            .replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    // -------------------- Summary Cards --------------------

    const cards = [
        {
            title: "Total Transactions",
            value: summary.totalTransactions || 0,
            icon: ReceiptText,
            color: "text-slate-700",
            bg: "bg-slate-100",
        },
        {
            title: "Completed",
            value: summary.completed || 0,
            icon: CheckCircle2,
            color: "text-green-700",
            bg: "bg-green-50",
        },
        {
            title: "Pending",
            value: summary.pending || 0,
            icon: Clock,
            color: "text-amber-700",
            bg: "bg-amber-50",
        },
        {
            title: "Failed",
            value: summary.failed || 0,
            icon: XCircle,
            color: "text-red-700",
            bg: "bg-red-50",
        },
    ];

    // -------------------- UI --------------------

    return (
        <div className="min-h-screen space-y-6 bg-gray-50 p-4 md:p-6">

            {/* Header */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-amber-100 p-2.5">
                            <ReceiptText size={23} className="text-amber-700" />
                        </div>

                        <h1 className="text-2xl font-bold text-gray-900">
                            Payment History
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                        View and track all customer payment transactions.
                    </p>
                </div>

                <button
                    onClick={() => fetchPayments(pagination.currentPage || 1)}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Summary Cards */}
            {/* Transaction Summary Cards */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-500">
                                    {card.title}
                                </p>

                                <div className={`rounded-lg p-2.5 ${card.bg}`}>
                                    <Icon size={20} className={card.color} />
                                </div>
                            </div>

                            <h2 className="mt-4 text-2xl font-bold text-gray-900">
                                {card.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Payment Method Summary Cards */}

            <div>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Payment Method Breakdown
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Completed collections by payment method.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {[
                        {
                            title: "Cash Payments",
                            key: "cash",
                            icon: IndianRupee,
                            color: "text-green-700",
                            bg: "bg-green-50",
                            border: "border-green-200",
                        },
                        {
                            title: "UPI Payments",
                            key: "upi",
                            icon: IndianRupee,
                            color: "text-purple-700",
                            bg: "bg-purple-50",
                            border: "border-purple-200",
                        },
                        {
                            title: "Bank Transfers",
                            key: "bank_transfer",
                            icon: IndianRupee,
                            color: "text-orange-700",
                            bg: "bg-orange-50",
                            border: "border-orange-200",
                        },
                        {
                            title: "Online / Razorpay",
                            key: "online",
                            icon: IndianRupee,
                            color: "text-amber-700",
                            bg: "bg-amber-50",
                            border: "border-amber-200",
                        },
                    ].map((method) => {
                        const Icon = method.icon;
                        const payment = summary.paymentMethods?.[method.key] || {};

                        return (
                            <div
                                key={method.key}
                                className={`rounded-xl border ${method.border} bg-white p-5 shadow-sm`}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-gray-500">
                                        {method.title}
                                    </p>

                                    <div className={`rounded-lg p-2.5 ${method.bg}`}>
                                        <Icon size={20} className={method.color} />
                                    </div>
                                </div>

                                <h3 className="mt-4 text-2xl font-bold text-gray-900">
                                    {formatCurrency(payment.amount)}
                                </h3>

                                <p className="mt-2 text-xs text-gray-500">
                                    {payment.count || 0} transactions
                                </p>
                            </div>
                        );
                    })}

                </div>
            </div>

            {/* Collection Summary */}

            <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-white p-2.5">
                        <IndianRupee size={21} className="text-amber-700" />
                    </div>

                    <div>
                        <p className="text-sm text-amber-800">
                            Completed Payment Amount
                        </p>

                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(summary.totalAmount)}
                        </p>
                    </div>
                </div>

                <p className="text-xs text-amber-800">
                    Based on the selected filters
                </p>
            </div>

            {/* Search and Filters */}

            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <div className="flex items-center gap-2">
                    <Search size={18} className="text-gray-500" />

                    <h2 className="font-semibold text-gray-900">
                        Search & Filters
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">

                    {/* Search */}

                    <div className="relative xl:col-span-2">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search booking ID or payment ID"
                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                        />
                    </div>

                    {/* Period */}

                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                    >
                        <option value="all_time">All Time</option>
                        <option value="this_month">This Month</option>
                        <option value="previous_month">Previous Month</option>
                        <option value="this_year">This Year</option>
                        <option value="previous_year">Previous Year</option>
                        <option value="custom">Custom Range</option>
                    </select>

                    {/* Status */}

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                    >
                        <option value="">All Statuses</option>
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                    </select>

                    {/* Payment Method */}

                    <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                    >
                        <option value="">All Methods</option>
                        <option value="online">Online / Razorpay</option>
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="bank_transfer">Bank Transfer</option>
                    </select>

                </div>

                {/* Custom Date Range */}

                {period === "custom" && (
                    <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">

                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-500">
                                <CalendarDays size={14} />
                                Start Date
                            </label>

                            <input
                                type="date"
                                value={startDate}
                                max={endDate || undefined}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-500">
                                <CalendarDays size={14} />
                                End Date
                            </label>

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                            />
                        </div>

                    </div>
                )}

                {/* Reset */}

                <div className="flex justify-end border-t border-gray-100 pt-3">
                    <button
                        onClick={handleReset}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                    >
                        Reset Filters
                    </button>
                </div>

                {period === "custom" && (!startDate || !endDate) && (
                    <p className="text-xs text-amber-700">
                        Select both dates to apply the custom date range.
                    </p>
                )}

            </div>

            {/* Error */}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Transactions Table */}

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex flex-col gap-1 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-gray-900">
                            Transactions
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            {summary?.totalTransactions || 0} records found
                        </p>
                    </div>

                    <span className="text-xs text-gray-500">
                        Page {pagination.currentPage || 1} of{" "}
                        {pagination.totalPages || 1}
                    </span>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-sm text-gray-500">
                        Loading payment history...
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="p-12 text-center">
                        <ReceiptText
                            size={35}
                            className="mx-auto mb-3 text-gray-300"
                        />

                        <p className="font-medium text-gray-700">
                            No transactions found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left">

                            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Booking ID</th>
                                    <th className="px-5 py-4">Customer</th>
                                    <th className="px-5 py-4">Amount</th>
                                    <th className="px-5 py-4">Method</th>
                                    <th className="px-5 py-4">Type</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Payment Reference</th>
                                    <th className="px-5 py-4">Date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {transactions.map((transaction) => {
                                    const customer = transaction.booking?.customer;

                                    return (
                                        <tr
                                            key={transaction._id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-900">
                                                {transaction.bookingId || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-gray-800">
                                                    {transaction?.booking?.customerName || "N/A"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    {transaction?.booking?.customerEmail || "-"}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-900">
                                                {formatCurrency(transaction.amount)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm capitalize text-gray-600">
                                                {getMethodLabel(transaction.paymentMethod)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm capitalize text-gray-600">
                                                {getMethodLabel(transaction?.paymentType)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[transaction.status] ||
                                                        "border-gray-200 bg-gray-50 text-gray-600"
                                                        }`}
                                                >
                                                    {transaction.status}
                                                </span>
                                            </td>

                                            <td className="max-w-[190px] truncate px-5 py-4 text-xs text-gray-500">
                                                {transaction.transactionReference || "—"}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                                                {formatDate(transaction.createdAt)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

                {/* Pagination */}

                <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-xs text-gray-500">
                        Showing {transactions.length} of{" "}
                        {summary?.totalTransactions || 0} transactions
                    </p>

                    <div className="flex items-center gap-2">

                        <button
                            onClick={() =>
                                fetchPayments(pagination.currentPage - 1)
                            }
                            disabled={
                                loading || (pagination.currentPage || 1) <= 1
                            }
                            className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <span className="px-2 text-sm font-medium text-gray-700">
                            {pagination.currentPage || 1}
                        </span>

                        <button
                            onClick={() =>
                                fetchPayments(pagination.currentPage + 1)
                            }
                            disabled={
                                loading ||
                                (pagination.currentPage || 1) >=
                                (pagination.totalPages || 1)
                            }
                            className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentHistory;
