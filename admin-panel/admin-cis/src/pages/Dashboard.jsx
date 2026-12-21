
import { useEffect, useState } from "react";
import axios from "axios";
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
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import api from "@/lib/api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    new: "bg-blue-100 text-blue-700",
    contacted: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-purple-100 text-purple-700",
    converted: "bg-green-100 text-green-700",
    closed: "bg-gray-100 text-gray-600",
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    styles[status?.toLowerCase()] ||
    "bg-gray-100 text-gray-600"
  );
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const Dashboard = () => {
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // Dashboard statistics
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

  const stats = [
    {
      title: "Total Enquiries",
      value: totalEnquiries,
      description: "All customer enquiries",
      icon: MessageSquare,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "New Enquiries",
      value: newEnquiries,
      description: "Awaiting follow-up",
      icon: Bell,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      title: "Total Bookings",
      value: totalBookings,
      description: "All customer bookings",
      icon: CalendarCheck,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Upcoming Bookings",
      value: upcomingBookings,
      description: "Today and future dates",
      icon: CalendarClock,
      color: "bg-purple-50 text-purple-600",
    },
  ];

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

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's what's happening with your business.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
   
{/* Statistics */}
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
  {stats.map((item) => {
    const Icon = item.icon;

    return (
      <Card
        key={item.title}
        className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
      >
        <CardContent className="p-6">

          {/* Card Header */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              {item.title}
            </p>

            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color} transition-transform duration-300 group-hover:scale-110`}
            >
              <Icon size={21} strokeWidth={2} />
            </div>
          </div>

          {/* Card Value */}
          <div className="mt-5">
            <h2 className="text-4xl font-bold tracking-tight text-slate-900">
              {loading ? "—" : item.value}
            </h2>

            <p className="mt-2 text-xs font-medium text-slate-400">
              {item.description}
            </p>
          </div>

          {/* Bottom Accent */}
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-blue-500 transition-all duration-300 group-hover:w-full" />

        </CardContent>
      </Card>
    );
  })}
</div>


      {/* Recent Enquiries */}
      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Enquiries</CardTitle>

            <p className="mt-1 text-sm text-slate-500">
              Latest customer requests
            </p>
          </div>

          <button
            onClick={() => navigate("/dashboard/enquiries")}
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all <ArrowUpRight size={16} />
          </button>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="pb-3 font-medium">Enquiry ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Service</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : recentEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  recentEnquiries.map((enquiry) => (
                    <tr
                      key={enquiry._id}
                      className="border-b last:border-0"
                    >
                      <td className="py-4 font-medium text-blue-600">
                        {enquiry.enquiryId || "—"}
                      </td>

                      <td className="py-4 font-medium text-slate-800">
                        {enquiry.name}
                      </td>

                      <td className="py-4 text-slate-600">
                        {enquiry.service}
                      </td>

                      <td className="py-4 text-slate-500">
                        {formatDate(enquiry.createdAt)}
                      </td>

                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(enquiry.status)}`}>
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
      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Bookings</CardTitle>

            <p className="mt-1 text-sm text-slate-500">
              Latest customer bookings
            </p>
          </div>

          <button
            onClick={() => navigate("/dashboard/bookings")}
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all <ArrowUpRight size={16} />
          </button>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="pb-3 font-medium">Booking ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Phone</th>
                  <th className="pb-3 font-medium">Booking Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      Loading bookings...
                    </td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="border-b last:border-0"
                    >
                      <td className="py-4 font-medium text-blue-600">
                        {booking.bookingId || "—"}
                      </td>

                      <td className="py-4 font-medium text-slate-800">
                        {booking.customerName}
                      </td>

                      <td className="py-4 text-slate-600">
                        {booking.customerPhone}
                      </td>

                      <td className="py-4 text-slate-500">
                        {formatDate(booking.preferredDate)}
                      </td>

                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(booking.status)}`}>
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
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Clock size={14} />
        Dashboard data is fetched from your database.
      </div>

    </div>
  );
};

export default Dashboard;
