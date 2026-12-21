
import { useEffect, useState } from "react";
import axios from "axios";
import {
    CalendarDays,
    Phone,
    Mail,
    MapPin,
    Package,
    RefreshCw,
    Search,
    ChevronDown,
    ClipboardList,
    Clock,
    Eye,
    X
} from "lucide-react";
import api from "@/lib/api";


const API_URL = import.meta.env.VITE_API_URL;

const STATUSES = [
    "new",
    "contact_pending",
    "contacted",
    "confirmed",
    "assigned",
    "in_progress",
    "completed",
    "cancelled"
];

const statusColors = {
    new: "bg-blue-100 text-blue-700",
    contact_pending: "bg-yellow-100 text-yellow-700",
    contacted: "bg-purple-100 text-purple-700",
    confirmed: "bg-green-100 text-green-700",
    assigned: "bg-indigo-100 text-indigo-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700"
};

const formatStatus = (status) =>
    status?.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
    if (!date) return "Not specified";
    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);
    const [selectedQuotation, setSelectedQuotation] = useState(null);

    const getHeaders = () => {
        const token = localStorage.getItem("adminToken");

        return {
            Authorization: `Bearer ${token}`,
        };
    };


    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/bookings",
                { headers: getHeaders() }
            );

            setBookings(response.data.bookings || []);
            console.log("Fetched bookings:", response.data.bookings);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const updateStatus = async (bookingId, status) => {
        try {
            setUpdatingId(bookingId);

            const response = await axios.patch(
                `${API_URL}/bookings/${bookingId}/status`,
                { status },
                { headers: getHeaders() }
            );

            setBookings((previous) =>
                previous.map((booking) =>
                    booking._id === bookingId
                        ? { ...booking, ...response.data.booking }
                        : booking
                )
            );

        } catch (err) {
            console.error("Status update error:", err.response?.data || err);

            alert(
                err.response?.data?.message ||
                "Could not update booking status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredBookings = bookings.filter((booking) => {
        const customer = booking.customer || {};

        const searchText = [
            booking.bookingId,
            customer.name || booking.customerName,
            customer.phone || booking.customerPhone,
            customer.email || booking.customerEmail
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchText.includes(search.toLowerCase());

        const matchesStatus =
            filterStatus === "all" || booking.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const counts = {
        total: bookings.length,
        new: bookings.filter((b) => b.status === "new").length,
        confirmed: bookings.filter((b) => b.status === "confirmed").length,
        completed: bookings.filter((b) => b.status === "completed").length
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <RefreshCw className="animate-spin text-blue-600" size={28} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Bookings
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage customer booking requests and installation details.
                        </p>
                    </div>

                    <button
                        onClick={fetchBookings}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* Statistics */}
                <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                        { label: "Total Bookings", value: counts.total },
                        { label: "New Requests", value: counts.new },
                        { label: "Confirmed", value: counts.confirmed },
                        { label: "Completed", value: counts.completed }
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <p className="text-sm text-slate-500">{item.label}</p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Search and filter */}
                <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            placeholder="Search booking ID, customer, phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="all">All Statuses</option>
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {formatStatus(status)}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Booking list */}
                {filteredBookings.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
                        <ClipboardList
                            size={42}
                            className="mx-auto mb-3 text-slate-300"
                        />
                        <h3 className="font-semibold text-slate-800">
                            No bookings found
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Customer booking requests will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {filteredBookings.map((booking) => {
                            const customer = booking.customer || {};
                            const quotation = booking.quotation || {};

                            return (
                                <div
                                    key={booking._id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                >
                                    {/* Booking heading */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                                        <div>
                                            <p className="text-xs font-medium uppercase text-slate-400">
                                                Booking ID
                                            </p>
                                            <h3 className="mt-1 font-bold text-slate-900">
                                                {booking.bookingId || booking._id}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Created: {formatDate(booking.createdAt)}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusColors[booking.status] ||
                                                "bg-slate-100 text-slate-700"
                                                }`}
                                        >
                                            {formatStatus(booking.status)}
                                        </span>
                                    </div>

                                    {/* Details */}
                                    <div className="grid gap-6 p-5 lg:grid-cols-3">


                                        {/* Customer Details */}
                                        <div>
                                            <h4 className="mb-4 text-sm font-semibold text-slate-900">
                                                Customer Details
                                            </h4>

                                            <p className="font-medium text-slate-800">
                                                {booking.customerName || "Customer"}
                                            </p>

                                            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                                                <Phone size={15} />
                                                {booking.customerPhone || "Not available"}
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 break-all text-sm text-slate-500">
                                                <Mail size={15} />
                                                {booking.customerEmail || "Not available"}
                                            </p>
                                        </div>


                                        {/* Booking information */}
                                        <div>
                                            <h4 className="mb-4 text-sm font-semibold text-slate-900">
                                                Booking Details
                                            </h4>

                                            <p className="flex items-start gap-2 text-sm text-slate-600">
                                                <MapPin size={16} className="mt-0.5 shrink-0" />
                                                {booking.serviceAddress || "Address not available"}
                                            </p>

                                            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                                                <CalendarDays size={16} />
                                                {formatDate(booking.preferredDate)}
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                                                <Clock size={16} />
                                                {booking.preferredSlot || "Not specified"}
                                            </p>
                                        </div>

                                        {/* Quotation */}
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                                                    <Package size={16} />
                                                    Quotation Details
                                                </h4>

                                                {quotation.items?.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedQuotation(quotation)}
                                                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                                                    >
                                                        <Eye size={16} />
                                                        View
                                                    </button>
                                                )}
                                            </div>

                                            <p className="mt-2 text-sm text-slate-500">
                                                {quotation.items?.length
                                                    ? `${quotation.items.length} products selected`
                                                    : "No quotation details available."}
                                            </p>
                                        </div>



                                        {/* Quotation Dialog */}
                                        {selectedQuotation && (
                                            <div
                                                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/12 p-4"
                                                onClick={() => setSelectedQuotation(null)}
                                            >
                                                <div
                                                    className="w-full max-w-4/12 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {/* Header */}
                                                    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                                                        <div>
                                                            <h3 className="text-lg font-semibold text-slate-900">
                                                                Quotation Details
                                                            </h3>
                                                            <p className="mt-1 text-sm text-slate-500">
                                                                {selectedQuotation.items.length} products selected
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedQuotation(null)}
                                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                                                        >
                                                            <X size={20} />
                                                        </button>
                                                    </div>

                                                    {/* Products */}
                                                    <div className="max-h-[60vh] overflow-y-auto px-6 py-2">
                                                        {selectedQuotation.items.map((item, index) => (
                                                            <div
                                                                key={item.productId || index}
                                                                className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0"
                                                            >
                                                                <div className="flex min-w-0 items-start gap-3">
                                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-sm font-medium text-slate-600">
                                                                        {index + 1}
                                                                    </div>

                                                                    <div className="min-w-0">
                                                                        <p className="text-sm font-medium text-slate-800">
                                                                            {item.name}
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-slate-500">
                                                                            Quantity: {item.quantity}
                                                                            {item.unit ? ` ${item.unit}` : ""}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <div className="shrink-0 text-right">
                                                                    <p className="text-sm font-semibold text-slate-900">
                                                                        ₹{Number(item.subtotal || 0).toLocaleString("en-IN")}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-slate-500">
                                                                        ₹{Number(item.price || 0).toLocaleString("en-IN")} / unit
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* Footer */}
                                                    <div className="border-t border-slate-200 bg-white px-6 py-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">
                                                                    Estimated Total
                                                                </p>
                                                                <p className="mt-1 text-xs text-slate-500">
                                                                    Final price subject to confirmation
                                                                </p>
                                                            </div>

                                                            <p className="text-xl font-bold text-green-500">
                                                                ₹{Number(selectedQuotation.estimatedTotal || 0).toLocaleString("en-IN")}
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedQuotation(null)}
                                                            className="mt-4 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                                        >
                                                            Close
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}


                                    </div>

                                    {/* Status update */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 p-4">
                                        <span className="text-sm font-medium text-slate-600">
                                            Update Booking Status
                                        </span>

                                        <div className="relative">
                                            <select
                                                value={booking.status}
                                                disabled={updatingId === booking._id}
                                                onChange={(e) =>
                                                    updateStatus(booking._id, e.target.value)
                                                }
                                                className="min-w-48 appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                                            >
                                                {STATUSES.map((status) => (
                                                    <option key={status} value={status}>
                                                        {formatStatus(status)}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                size={16}
                                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Bookings;
