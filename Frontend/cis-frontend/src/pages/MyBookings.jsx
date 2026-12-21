
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  CalendarDays,
  Clock,
  CheckCircle2,
  MapPin,
  Package,
  ArrowRight,
  Eye,
  ArrowLeft,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

// Backend status to frontend display labels
const statusLabels = {
  new: "Pending",
  contact_pending: "Pending",
  contacted: "Contacted",
  confirmed: "Confirmed",
  assigned: "Assigned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

// Status badge styles
const statusStyle = {
  Pending: "bg-amber-50 text-amber-700",
  Contacted: "bg-blue-50 text-blue-700",
  Confirmed: "bg-purple-50 text-purple-700",
  Assigned: "bg-indigo-50 text-indigo-700",
  "In Progress": "bg-orange-50 text-orange-700",
  Completed: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

// Extract information stored in customerNote
const extractNoteValue = (note, label) => {
  if (!note) return "";

  const lines = note.split("\n");

  const line = lines.find((item) =>
    item.trim().startsWith(`${label}:`)
  );

  return line ? line.substring(`${label}:`.length).trim() : "";
};

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Fetch customer's bookings from MongoDB
  const fetchMyBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("userToken");

      if (!token) {
        setError("Please login to view your bookings.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const fetchedBookings = response.data.bookings || [];

      const formattedBookings = fetchedBookings.map((item) => {
        const note = item.customerNote || "";

        const installationType =
          item.installationType ||
          extractNoteValue(note, "Installation Type") ||
          "Not specified";

        const packageName =
          item.packageName ||
          item.selectedPackageName ||
          extractNoteValue(note, "Selected Package") ||
          "Custom CCTV Setup";

        return {
          id: item.bookingId || item._id,

          package: packageName,

          date: item.createdAt || item.preferredDate,

          installationType,

          address: [
            item.serviceAddress,
            item.city,
            item.state,
            item.pincode,
          ]
            .filter(Boolean)
            .join(", ") || "Not provided",

          amount: item.estimatedAmount || 0,

          status: item.status || "new",

          cameras:
            item.cameras ||
            item.cameraCount ||
            "As per requirements",

          details: item,
        };
      });

      setBookings(formattedBookings);

    } catch (err) {
      console.error(
        "Fetch bookings error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to fetch your bookings. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    if (filter === "All") return true;

    return statusLabels[booking.status] === filter;
  });

  // Booking statistics
  const counts = {
    total: bookings.length,

    pending: bookings.filter((booking) =>
      ["new", "contact_pending"].includes(booking.status)
    ).length,

    completed: bookings.filter(
      (booking) => booking.status === "completed"
    ).length,
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Package size={42} className="mx-auto text-slate-300" />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Unable to load bookings
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={fetchMyBookings}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <div>
            <Link
              to="/"
              className="mt-4 inline-block text-sm font-semibold text-blue-600"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Back to Home */}
        <div className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600">
          <Link to="/" className="flex items-center gap-2">
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>

        {/* Page Heading */}
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
            Customer Account
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            My Bookings
          </h1>

          <p className="mt-3 text-slate-500">
            Track your CCTV installation requests and booking updates.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-9 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Total Bookings",
              value: counts.total,
              icon: Package,
            },
            {
              title: "Pending Requests",
              value: counts.pending,
              icon: Clock,
            },
            {
              title: "Completed",
              value: counts.completed,
              icon: CheckCircle2,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {item.title}
                    </p>

                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {item.value}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            "All",
            "Pending",
            "Contacted",
            "Confirmed",
            "Assigned",
            "In Progress",
            "Completed",
            "Cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Booking List */}
        <div className="space-y-5">
          {filteredBookings.map((booking) => {
            const displayStatus =
              statusLabels[booking.status] || booking.status;

            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-900">
                        {booking.package}
                      </h2>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          statusStyle[displayStatus] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {displayStatus}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Booking ID: {booking.id}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye size={17} />
                    View Details
                  </button>
                </div>

                {/* Booking Information */}
                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">

                  <Info
                    icon={CalendarDays}
                    label="Request Date"
                    value={formatDate(booking.date)}
                  />

                  <Info
                    icon={Package}
                    label="Equipment"
                    value={booking.cameras}
                  />

                  <Info
                    icon={MapPin}
                    label="Location"
                    value={booking.address}
                  />

                  <Info
                    icon={Clock}
                    label="Estimated Amount"
                    value={
                      booking.amount
                        ? `₹${booking.amount.toLocaleString("en-IN")}`
                        : "To be quoted"
                    }
                  />

                </div>
              </div>
            );
          })}

          {/* Empty State */}
          {filteredBookings.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
              <Package
                size={42}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                {bookings.length === 0
                  ? "No bookings yet"
                  : "No bookings found"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {bookings.length === 0
                  ? "Your booking requests will appear here once you submit one."
                  : "You don't have any bookings in this category yet."}
              </p>
            </div>
          )}
        </div>

        {/* New Booking CTA */}
        <div className="mt-10 rounded-2xl bg-slate-950 p-8 text-white sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Need another CCTV setup?
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Explore our packages and request a new installation.
            </p>
          </div>

          <a
            href="/#packages"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-500 sm:mt-0"
          >
            Explore Packages
            <ArrowRight size={17} />
          </a>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">
                Booking Details
              </h2>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">

              <Info
                label="Booking ID"
                value={selectedBooking.id}
              />

              <Info
                label="Package"
                value={selectedBooking.package}
              />

              <Info
                label="Status"
                value={
                  statusLabels[selectedBooking.status] ||
                  selectedBooking.status
                }
              />

              <Info
                label="Installation Type"
                value={selectedBooking.installationType}
              />

              <Info
                label="Address"
                value={selectedBooking.address}
              />

              <Info
                label="Request Date"
                value={formatDate(selectedBooking.date)}
              />

              <Info
                label="Preferred Date"
                value={formatDate(selectedBooking.details?.preferredDate)}
              />

              <Info
                label="Preferred Time Slot"
                value={selectedBooking.details?.preferredSlot}
              />

              <Info
                label="Your Requirements"
                value={
                  extractNoteValue(
                    selectedBooking.details?.customerNote,
                    "Additional Requirements"
                  ) || "No additional requirements"
                }
              />

            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-7 w-full rounded-xl bg-slate-900 py-3 font-bold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable Information Component
function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <Icon
          size={17}
          className="mt-0.5 shrink-0 text-blue-600"
        />
      )}

      <div className="min-w-0">
        <p className="text-xs text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default MyBookings;
