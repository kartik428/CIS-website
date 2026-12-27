
import { useCallback, useEffect, useState } from "react";
import {
  Star,
  Search,
  RefreshCw,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
  User,
  CalendarDays,
  Package,
  X,
  Filter,
} from "lucide-react";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

const LIMIT = 10;

const statusTabs = [
  { label: "All Reviews", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalReviews: 0,
    limit: LIMIT,
  });

  const [error, setError] = useState("");
  const [selectedReview, setSelectedReview] = useState(null);

  // RBAC permissions
  const { isSuperAdmin, permissions = [] } = useAuth();

  const canUpdateReviews =
    isSuperAdmin || permissions.includes("reviews.update");

  const canDeleteReviews =
    isSuperAdmin || permissions.includes("reviews.delete");

  // Fetch reviews
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/admin/reviews", {
        params: {
          page,
          limit: LIMIT,
          status: activeStatus,
          search: search.trim() || undefined,
        },
      });

      setReviews(data.reviews || []);

      setPagination(
        data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalReviews: 0,
          limit: LIMIT,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch reviews"
      );
    } finally {
      setLoading(false);
    }
  }, [page, activeStatus, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReviews();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchReviews]);

  // Approve / Reject review
  const handleStatusChange = async (review, status) => {
    if (!canUpdateReviews) return;

    try {
      setActionLoading(review._id);
      setError("");

      await api.patch(`/admin/reviews/${review._id}/status`, {
        status,
      });

      if (selectedReview?._id === review._id) {
        setSelectedReview(null);
      }

      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${status} review`
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delete review
  const handleDelete = async (review) => {
    if (!canDeleteReviews) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(review._id);
      setError("");

      await api.delete(`/admin/reviews/${review._id}`);

      if (selectedReview?._id === review._id) {
        setSelectedReview(null);
      }

      // If the last item on a page was deleted, go to previous page.
      if (reviews.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchReviews();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete review"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Render rating stars
  const renderStars = (rating) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-slate-200"
          }
        />
      ))}

      <span className="ml-1 text-xs font-semibold text-slate-600">
        {rating}/5
      </span>
    </div>
  );

  const totalReviews = pagination.totalReviews;

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-600">Reviews</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Customer Reviews
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage, review and moderate customer feedback.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Reviews
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5">
              <MessageSquare size={20} className="text-blue-600" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalReviews}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Reviews matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Current Page
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5">
              <Filter size={20} className="text-amber-600" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {pagination.currentPage} / {pagination.totalPages}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {LIMIT} reviews per page
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => {
                    setActiveStatus(tab.value);
                    setPage(1);
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    activeStatus === tab.value
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search customer, email, booking..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-5">
            <span>{error}</span>

            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Reviews */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={27}
                className="mx-auto animate-spin text-slate-500"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading reviews...
              </p>
            </div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <MessageSquare size={29} className="text-slate-400" />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              No reviews found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No reviews match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((review) => {
              const customer = review.customer || {};
              const booking = review.booking || {};
              const isProcessing = actionLoading === review._id;

              return (
                <div
                  key={review._id}
                  className="p-4 transition hover:bg-slate-50/50 sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    {/* Review Information */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {review.title}
                        </h3>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                            statusStyles[review.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {review.status}
                        </span>
                      </div>

                      <div className="mt-2">
                        {renderStars(review.rating)}
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {review.comment}
                      </p>

                      {/* Customer Details */}
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <User size={14} />
                          {customer.name || "Unknown customer"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <MessageSquare size={14} />
                          {customer.email || "No email"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Package size={14} />
                          {booking.bookingId || "Booking unavailable"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {/* View - reviews.view */}
                      <button
                        onClick={() => setSelectedReview(review)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        View
                      </button>

                      {/* Approve / Reject - reviews.update */}
                      {canUpdateReviews && (
                        <>
                          {review.status !== "approved" && (
                            <button
                              onClick={() =>
                                handleStatusChange(review, "approved")
                              }
                              disabled={isProcessing}
                              className="flex items-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                            >
                              <CheckCircle2 size={15} />
                              Approve
                            </button>
                          )}

                          {review.status !== "rejected" && (
                            <button
                              onClick={() =>
                                handleStatusChange(review, "rejected")
                              }
                              disabled={isProcessing}
                              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50"
                            >
                              <XCircle size={15} />
                              Reject
                            </button>
                          )}
                        </>
                      )}

                      {/* Delete - reviews.delete */}
                      {canDeleteReviews && (
                        <button
                          onClick={() => handleDelete(review)}
                          disabled={isProcessing}
                          title="Delete review"
                          className="rounded-xl border border-red-200 bg-white p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && reviews.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <strong className="text-slate-800">
                {(page - 1) * LIMIT + 1}
              </strong>
              {" "}to{" "}
              <strong className="text-slate-800">
                {Math.min(page * LIMIT, totalReviews)}
              </strong>
              {" "}of{" "}
              <strong className="text-slate-800">
                {totalReviews}
              </strong>
              {" "}reviews
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setPage((prev) => Math.max(1, prev - 1))
                }
                disabled={page <= 1}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-sm font-semibold text-slate-700">
                {page} / {pagination.totalPages}
              </span>

              <button
                onClick={() =>
                  setPage((prev) =>
                    Math.min(pagination.totalPages, prev + 1)
                  )
                }
                disabled={page >= pagination.totalPages}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Review Details Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-900">
                  Review Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Customer feedback information
                </p>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">
                    {selectedReview.title}
                  </h3>

                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                      statusStyles[selectedReview.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {selectedReview.status}
                  </span>
                </div>

                <div className="mt-2">
                  {renderStars(selectedReview.rating)}
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedReview.comment}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                  Customer Information
                </p>

                <p className="text-sm font-semibold text-slate-800">
                  {selectedReview.customer?.name || "Unknown customer"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedReview.customer?.email || "No email"}
                </p>

                <p className="mt-3 text-xs text-slate-500">
                  Booking ID:{" "}
                  <strong className="text-slate-700">
                    {selectedReview.booking?.bookingId || "N/A"}
                  </strong>
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Submitted: {formatDate(selectedReview.createdAt)}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4">
              {canUpdateReviews && (
                <>
                  {selectedReview.status !== "approved" && (
                    <button
                      onClick={() =>
                        handleStatusChange(selectedReview, "approved")
                      }
                      disabled={actionLoading === selectedReview._id}
                      className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}

                  {selectedReview.status !== "rejected" && (
                    <button
                      onClick={() =>
                        handleStatusChange(selectedReview, "rejected")
                      }
                      disabled={actionLoading === selectedReview._id}
                      className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}
                </>
              )}

              {canDeleteReviews && (
                <button
                  onClick={() => handleDelete(selectedReview)}
                  disabled={actionLoading === selectedReview._id}
                  className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              )}

              <button
                onClick={() => setSelectedReview(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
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

export default Reviews;
