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
  X,
  CheckCircle2,
  XCircle,
  IndianRupee,
  FileText,
  UserRound,
  Hash,
  ChevronRight,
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
  "cancelled",
];

const statusColors = {
  new: "bg-slate-100 text-slate-700",
  contact_pending: "bg-amber-50 text-amber-700",
  contacted: "bg-purple-50 text-purple-700",
  confirmed: "bg-green-50 text-green-700",
  assigned: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-orange-50 text-orange-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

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

      const response = await api.get("/bookings", {
        headers: getHeaders(),
      });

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
      customer.email || booking.customerEmail,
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
    completed: bookings.filter((b) => b.status === "completed").length,
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );

  const DetailRow = ({ icon: Icon, children }) => (
    <p className="flex items-start gap-2.5 text-sm text-slate-500">
      <Icon size={15} className="mt-0.5 shrink-0 text-slate-400" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#f8f8f7]">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-amber-600"
            size={28}
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading bookings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Operations</span>
            <ChevronRight size={12} />
            <span className="text-slate-600">Bookings</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Bookings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage customer booking requests and installation details.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <XCircle size={17} />
            {error}
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="rounded-md p-1 transition hover:bg-red-100"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total Bookings"
          value={counts.total}
          color="bg-slate-100 text-slate-700"
        />

        <StatCard
          icon={FileText}
          label="New Requests"
          value={counts.new}
          color="bg-amber-50 text-amber-700"
        />

        <StatCard
          icon={CheckCircle2}
          label="Confirmed"
          value={counts.confirmed}
          color="bg-green-50 text-green-700"
        />

        <StatCard
          icon={Package}
          label="Completed"
          value={counts.completed}
          color="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search booking ID, customer, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="relative md:w-56">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-9 text-sm text-slate-700 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            >
              <option value="all">All Statuses</option>

              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredBookings.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {bookings.length}
            </span>{" "}
            bookings
          </p>

          {(search || filterStatus !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterStatus("all");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Booking List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ClipboardList size={25} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-slate-800">
            No bookings found
          </h3>

          <p className="mt-1 text-xs text-slate-400">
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
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Booking Header */}
                <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                      <ClipboardList size={19} />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Booking ID
                      </p>

                      <h3 className="mt-1 text-sm font-bold text-slate-900">
                        {booking.bookingId || booking._id}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays size={12} />
                        Created: {formatDate(booking.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                      statusColors[booking.status] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {formatStatus(booking.status)}
                  </span>
                </div>

                {/* Booking Details */}
                <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-3">

                  {/* Customer */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                        <UserRound size={15} />
                      </div>

                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Customer Details
                      </h4>
                    </div>

                    <p className="text-sm font-bold text-slate-800">
                      {customer.name || booking.customerName || "Customer"}
                    </p>

                    <div className="mt-3 space-y-3">
                      <DetailRow icon={Phone}>
                        {customer.phone ||
                          booking.customerPhone ||
                          "Not available"}
                      </DetailRow>

                      <DetailRow icon={Mail}>
                        {customer.email ||
                          booking.customerEmail ||
                          "Not available"}
                      </DetailRow>
                    </div>
                  </div>

                  {/* Booking Information */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                        <CalendarDays size={15} />
                      </div>

                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Booking Details
                      </h4>
                    </div>

                    <div className="space-y-3">
                      <DetailRow icon={MapPin}>
                        {booking.serviceAddress || "Address not available"}
                      </DetailRow>

                      <DetailRow icon={CalendarDays}>
                        {formatDate(booking.preferredDate)}
                      </DetailRow>

                      <DetailRow icon={Clock}>
                        {booking.preferredSlot || "Not specified"}
                      </DetailRow>
                    </div>
                  </div>

                  {/* Quotation */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                        <Package size={15} />
                      </div>

                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Quotation Details
                      </h4>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                          Products selected
                        </p>

                        <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700">
                          {quotation.items?.length || 0}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                        <p className="text-xs font-medium text-slate-500">
                          Estimated Total
                        </p>

                        <p className="text-base font-bold text-slate-900">
                          {formatCurrency(quotation.estimatedTotal)}
                        </p>
                      </div>

                      {quotation.items?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedQuotation(quotation)}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                        >
                          <Eye size={14} />
                          View Quotation
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Update */}
                <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700">
                      Update Booking Status
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Change the current booking progress.
                    </p>
                  </div>

                  <div className="relative sm:w-56">
                    <select
                      value={booking.status}
                      disabled={updatingId === booking._id}
                      onChange={(e) =>
                        updateStatus(booking._id, e.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-xs font-semibold text-slate-700 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100 disabled:opacity-50"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    {updatingId === booking._id ? (
                      <RefreshCw
                        size={14}
                        className="absolute right-3 top-1/2 animate-spin -translate-y-1/2 text-amber-600"
                      />
                    ) : (
                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quotation Modal */}
      {selectedQuotation && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedQuotation(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                  <FileText size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Quotation Details
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-400">
                    {selectedQuotation.items.length} products selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedQuotation(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            {/* Products */}
            <div className="max-h-[55vh] overflow-y-auto px-5">
              {selectedQuotation.items.map((item, index) => (
                <div
                  key={item.productId || index}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Quantity: {item.quantity}
                        {item.unit ? ` ${item.unit}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-slate-800">
                      {formatCurrency(item.subtotal)}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatCurrency(item.price)} / unit
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Estimated Total
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Final price subject to confirmation
                  </p>
                </div>

                <p className="text-xl font-bold text-slate-900">
                  {formatCurrency(selectedQuotation.estimatedTotal)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedQuotation(null)}
                className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;