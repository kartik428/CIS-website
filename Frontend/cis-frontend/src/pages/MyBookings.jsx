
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
  X,
  ShieldCheck,
  RefreshCw,
  IndianRupee,
  Star,
  Send,
  XCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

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

const statusStyle = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Contacted: "bg-sky-50 text-sky-700 border-sky-200",
  Confirmed: "bg-violet-50 text-violet-700 border-violet-200",
  Assigned: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "In Progress": "bg-orange-50 text-orange-700 border-orange-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Review states
  const [reviews, setReviews] = useState({});
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [customReviewTitle, setCustomReviewTitle] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState([]);

  // Fetch customer reviews
  const fetchMyReviews = async (token) => {
    try {
      const response = await axios.get(
        `${API_URL}/reviews/my-reviews`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const fetchedReviews = response.data.reviews || [];
      const reviewMap = {};

      fetchedReviews.forEach((review) => {
        const bookingId =
          typeof review.booking === "object"
            ? review.booking?._id
            : review.booking;

        if (bookingId) {
          reviewMap[bookingId] = review;
        }
      });

      setReviews(reviewMap);
    } catch (err) {
      console.error(
        "Fetch reviews error:",
        err.response?.data || err.message
      );
    }
  };

  // Fetch customer bookings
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
        const packageName =
          item.package?.name?.trim() || "Custom CCTV Setup";

        const totalAmount =
          Number(item.quotation?.estimatedTotal || 0) +
          Number(item.installation?.charges || 0);

        return {
          mongoId: item._id,
          id: item.bookingId || item._id,
          package: packageName,
          date: item.createdAt || item.preferredDate,
          installationType: item.installationType || "Not specified",

          address: [
            item.serviceAddress,
            item.city,
            item.state,
            item.pincode,
          ]
            .filter(Boolean)
            .join(", ") || "Not provided",

          amount: totalAmount,
          status: item.status || "new",
          cameras: Number(item.installation?.cameraCount || 0),
          details: item,
        };
      });

      setBookings(formattedBookings);

      // Fetch reviews after fetching bookings
      await fetchMyReviews(token);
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


  const resetReviewForm = () => {
    setReviewRating(5);
    setReviewTitle("");
    setCustomReviewTitle(false);
    setReviewComment("");
    setSelectedSuggestions([]);
    setReviewError("");
    setReviewSuccess("");
  };

  const closeReviewModal = () => {
    if (reviewSubmitting) return;

    setReviewBooking(null);
    resetReviewForm();
  };

  const handleCommentSuggestion = (suggestion) => {
    setSelectedSuggestions((prev) => {
      const updated = prev.includes(suggestion)
        ? prev.filter((item) => item !== suggestion)
        : [...prev, suggestion];

      setReviewComment(
        updated.map((item) => `${item}.`).join(" ")
      );

      return updated;
    });
  };
  // Submit customer review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewBooking?.mongoId) {
      setReviewError("Booking information is missing.");
      return;
    }

    if (!reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError("Please enter a title and your review.");
      return;
    }

    if (reviewComment.trim().length < 10) {
      setReviewError(
        "Your review must contain at least 10 characters."
      );
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");
      setReviewSuccess("");

      const token = localStorage.getItem("userToken");

      if (!token) {
        setReviewError("Please login to submit your review.");
        return;
      }

      const response = await axios.post(
        `${API_URL}/reviews`,
        {
          bookingId: reviewBooking.mongoId,
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const submittedReview = response.data.review || {
        booking: reviewBooking.mongoId,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
        status: "pending",
      };

      setReviews((prev) => ({
        ...prev,
        [reviewBooking.mongoId]: submittedReview,
      }));

      setReviewSuccess(
        "Your review has been submitted successfully!"
      );

      setTimeout(() => {
        setReviewBooking(null);
        setReviewRating(5);
        setReviewTitle("");
        setReviewComment("");
        setReviewSuccess("");
      }, 1500);
    } catch (err) {
      console.error(
        "Submit review error:",
        err.response?.data || err.message
      );

      setReviewError(
        err.response?.data?.message ||
        "Unable to submit your review. Please try again."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    if (filter === "All") return true;
    return statusLabels[booking.status] === filter;
  });

  // Statistics
  const counts = {
    total: bookings.length,

    pending: bookings.filter((booking) =>
      ["new", "contact_pending"].includes(booking.status)
    ).length,

    completed: bookings.filter(
      (booking) => booking.status === "completed"
    ).length,

    totalAmount: bookings.reduce(
      (total, booking) => total + Number(booking.amount || 0),
      0
    ),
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
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f7f3]">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />
        <div className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />

        <div className="relative text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-white shadow-lg shadow-amber-900/5">
            <RefreshCw
              size={25}
              className="animate-spin text-amber-600"
            />
          </div>

          <p className="mt-5 text-sm font-semibold text-slate-500">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f7f3] px-4">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />
        <div className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />

        <div className="relative w-full max-w-md rounded-[2rem] border border-white bg-white/90 p-8 text-center shadow-xl shadow-slate-900/5 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Package size={30} />
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-slate-900">
            Unable to load bookings
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error}
          </p>

          <button
            onClick={fetchMyBookings}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-amber-600"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <div>
            <Link
              to="/"
              className="mt-5 inline-block text-sm font-bold text-amber-700 transition hover:text-amber-800"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f7f3] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-amber-200/25 blur-[110px]" />
      <div className="pointer-events-none absolute -right-40 top-[35%] h-[450px] w-[450px] rounded-full bg-orange-200/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-yellow-100/40 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Back navigation */}
        <div className="mb-8">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-amber-700"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-amber-200 group-hover:bg-amber-50">
              <ArrowLeft size={17} />
            </span>
            Back to Home
          </Link>
        </div>

        {/* Heading */}
        <div className="mb-9">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-amber-50/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
            <ShieldCheck size={14} />
            Customer Account
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                My Bookings<span className="text-amber-500">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                Track your CCTV installation requests and stay updated on
                every step of your service.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Your requests at a glance
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Total Bookings",
              value: counts.total,
              icon: Package,
              iconStyle: "bg-amber-50 text-amber-700",
            },
            {
              title: "Pending Requests",
              value: counts.pending,
              icon: Clock,
              iconStyle: "bg-orange-50 text-orange-700",
            },
            {
              title: "Completed",
              value: counts.completed,
              icon: CheckCircle2,
              iconStyle: "bg-emerald-50 text-emerald-700",
            },
            {
              title: "Total Booking Value",
              value: `₹${counts.totalAmount.toLocaleString("en-IN")}`,
              icon: IndianRupee,
              iconStyle: "bg-violet-50 text-violet-700",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-[1.5rem] border border-white/90 bg-white/85 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(15,23,42,0.08)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">
                      {item.title}
                    </p>

                    <h2 className="mt-2 break-words text-2xl font-black tracking-tight text-slate-900">
                      {item.value}
                    </h2>
                  </div>

                  <div
                    className={`shrink-0 rounded-2xl p-3.5 ${item.iconStyle}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-white/90 bg-white/75 p-3 shadow-sm backdrop-blur-xl">
          <div className="flex flex-wrap gap-2">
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
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition duration-200 ${filter === status
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                  : "text-slate-500 hover:bg-amber-50 hover:text-amber-800"
                  }`}
              >
                {status}

                {status === "All" && (
                  <span
                    className={`ml-2 text-xs ${filter === status
                      ? "text-amber-300"
                      : "text-slate-400"
                      }`}
                  >
                    {bookings.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Booking list */}
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const displayStatus =
              statusLabels[booking.status] || booking.status;

            const existingReview = reviews[booking.mongoId];

            return (
              <div
                key={booking.id}
                className="group overflow-hidden rounded-[1.6rem] border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition duration-300 hover:border-amber-200 hover:shadow-[0_15px_40px_rgba(15,23,42,0.07)] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {booking.package}
                      </h2>

                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${statusStyle[displayStatus] ||
                          "border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                      >
                        {displayStatus}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-medium text-slate-400">
                      Booking ID:{" "}
                      <span className="font-bold text-slate-500">
                        {booking.id}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {booking.status === "completed" && (
                      <>
                        {!existingReview ? (
                          <button
                            onClick={() => {
                              setReviewBooking(booking);
                              setReviewError("");
                              setReviewSuccess("");
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600"
                          >
                            <Star size={16} />
                            Give Review
                          </button>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${existingReview.status === "approved"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : existingReview.status === "rejected"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                              }`}
                          >
                            {existingReview.status === "approved" ? (
                              <CheckCircle2 size={15} />
                            ) : existingReview.status === "rejected" ? (
                              <XCircle size={15} />
                            ) : (
                              <Clock size={15} />
                            )}

                            {existingReview.status === "approved"
                              ? "Review Published"
                              : existingReview.status === "rejected"
                                ? "Review Rejected"
                                : "Review Pending"}
                          </span>
                        )}
                      </>
                    )}

                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </div>

                {/* Booking information */}
                <div className="mt-6 grid gap-x-6 gap-y-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  <Info
                    icon={CalendarDays}
                    label="Request Date"
                    value={formatDate(booking.date)}
                  />

                  <Info
                    icon={Package}
                    label="Equipment"
                    value={`${booking.cameras} Cameras`}
                  />

                  <Info
                    icon={MapPin}
                    label="Location"
                    value={booking.address}
                  />

                  <Info
                    icon={IndianRupee}
                    label="Estimated Amount"
                    value={
                      booking.amount
                        ? booking.amount.toLocaleString("en-IN", {
                          style: "currency",
                          currency: "INR",
                          maximumFractionDigits: 0,
                        })
                        : "To be quoted"
                    }
                  />
                </div>
              </div>
            );
          })}

          {/* Empty state */}
          {filteredBookings.length === 0 && (
            <div className="rounded-[1.75rem] border border-white bg-white/85 px-5 py-16 text-center shadow-sm backdrop-blur-xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Package size={30} />
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                {bookings.length === 0
                  ? "No bookings yet"
                  : "No bookings found"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {bookings.length === 0
                  ? "Your booking requests will appear here once you submit one."
                  : "You don't have any bookings in this category yet."}
              </p>

              {bookings.length === 0 && (
                <Link
                  to="/custom-booking"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-amber-600"
                >
                  Create a Booking
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* New booking CTA */}
        <div className="relative mt-10 overflow-hidden rounded-[1.8rem] bg-[#191d1e] p-7 text-white shadow-xl shadow-slate-900/10 sm:p-9">
          <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full bg-amber-500/20 blur-[75px]" />
          <div className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-orange-500/10 blur-[80px]" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <ShieldCheck size={15} />
                SecureCam Services
              </div>

              <h2 className="text-xl font-extrabold sm:text-2xl">
                Need another CCTV setup?
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                Explore our packages and request a new installation for
                your home or business.
              </p>
            </div>

            <a
              href="/#packages"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/10 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300"
            >
              Explore Packages
              <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </div>

      {/* Booking details modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] border border-white/70 bg-[#fffefa] p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-amber-200/30 blur-[65px]" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  <ShieldCheck size={13} />
                  Booking Information
                </div>

                <h2 className="text-2xl font-black text-slate-900">
                  Booking Details
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  ID: {selectedBooking.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white/80 px-4">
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
                value={formatDate(
                  selectedBooking.details?.preferredDate
                )}
              />

              <Info
                label="Preferred Time Slot"
                value={selectedBooking.details?.preferredSlot}
              />

              <Info
                label="Your Requirements"
                value={
                  selectedBooking.details?.message ||
                  "No additional requirements"
                }
              />

              <Info
                label="Equipment"
                value={`${selectedBooking.cameras} Cameras`}
              />

              <Info
                label="Estimated Amount"
                value={selectedBooking.amount.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                })}
              />

              <Info
                label="Payment Status"
                value={
                  selectedBooking.details?.paymentStatus || "Not available"
                }
              />
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="relative mt-6 w-full rounded-xl bg-slate-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-amber-600"
            >
              Close Details
            </button>
          </div>
        </div>
      )}


      {/* Give Review Modal */}
      {reviewBooking && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={closeReviewModal}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-white/70 bg-[#fffefa] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-amber-200/30 blur-[65px]" />

            <div className="relative">

              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                    <Star size={13} />
                    Customer Feedback
                  </div>

                  <h2 className="text-2xl font-black text-slate-900">
                    Share Your Experience
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    How was your CCTV installation experience?
                  </p>
                </div>

                <button
                  type="button"
                  disabled={reviewSubmitting}
                  onClick={closeReviewModal}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Booking Details */}
              <div className="mt-5 rounded-xl border border-slate-100 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Your Booking
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {reviewBooking.package}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Booking ID: {reviewBooking.id}
                </p>
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="relative mt-6 space-y-5"
              >

                {/* Rating */}
                <div>
                  <label className="text-sm font-bold text-slate-800">
                    Your Rating
                  </label>

                  <div className="mt-3 flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          size={32}
                          className={
                            star <= reviewRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    ))}

                    <span className="ml-2 text-sm font-bold text-slate-600">
                      {reviewRating}/5
                    </span>
                  </div>
                </div>

                {/* Review Title */}
                <div>
                  <label className="text-sm font-bold text-slate-800">
                    Review Title
                  </label>

                  <p className="mt-1 text-xs text-slate-500">
                    Choose a suggestion or write your own title.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      "Excellent Installation Service",
                      "Professional Team",
                      "Good Product Quality",
                      "Completed on Time",
                      "Great Overall Experience",
                      "Needs Improvement",
                    ].map((title) => {
                      const isSelected =
                        !customReviewTitle && reviewTitle === title;

                      return (
                        <button
                          key={title}
                          type="button"
                          onClick={() => {
                            setReviewTitle(title);
                            setCustomReviewTitle(false);
                          }}
                          className={`rounded-full border px-3 py-2 text-xs font-medium transition ${isSelected
                              ? "border-amber-400 bg-amber-50 text-amber-800"
                              : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50"
                            }`}
                        >
                          {isSelected ? "✓" : "+"} {title}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setReviewTitle("");
                        setCustomReviewTitle(true);
                      }}
                      className={`rounded-full border px-3 py-2 text-xs font-medium transition ${customReviewTitle
                          ? "border-amber-400 bg-amber-50 text-amber-800"
                          : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50"
                        }`}
                    >
                      {customReviewTitle ? "✓" : "+"} Other
                    </button>
                  </div>

                  {customReviewTitle && (
                    <input
                      type="text"
                      maxLength={100}
                      required
                      autoFocus
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Write your own review title..."
                      className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                    />
                  )}
                </div>

                {/* Comment */}
                <div>
                  <label className="text-sm font-bold text-slate-800">
                    Your Experience
                  </label>

                  <p className="mt-1 text-xs text-slate-500">
                    Select suggestions to help describe your experience.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      "Installation was smooth",
                      "Technician was professional",
                      "Good camera quality",
                      "Excellent service",
                      "Completed on time",
                      "Good overall experience",
                    ].map((suggestion) => {
                      const isSelected =
                        selectedSuggestions.includes(suggestion);

                      return (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() =>
                            handleCommentSuggestion(suggestion)
                          }
                          className={`rounded-full border px-3 py-2 text-xs font-medium transition ${isSelected
                              ? "border-amber-400 bg-amber-50 text-amber-800"
                              : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                            }`}
                        >
                          {isSelected ? "✓" : "+"} {suggestion}
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    required
                    rows={4}
                    maxLength={1000}
                    value={reviewComment}
                    onChange={(e) => {
                      setReviewComment(e.target.value);
                      setSelectedSuggestions([]);
                    }}
                    placeholder="Tell us about your installation quality, technician behaviour and overall experience..."
                    className="mt-3 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {reviewComment.length}/1000
                  </p>
                </div>

                {/* Error */}
                {reviewError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {reviewError}
                  </p>
                )}

                {/* Success */}
                {reviewSuccess && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {reviewSuccess}
                  </p>
                )}

                {/* Approval Notice */}
                <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Your review will be submitted for approval before it appears publicly on SecureCam.
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={reviewSubmitting || Boolean(reviewSuccess)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {reviewSubmitting ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Review
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 py-3">
      {Icon && (
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Icon size={16} />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-bold leading-5 text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default MyBookings;
