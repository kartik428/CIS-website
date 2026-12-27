
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
    ArrowLeft,
    Star,
    CheckCircle2,
    Clock,
    XCircle,
    MessageSquare,
    RefreshCw,
    CalendarDays,
    Package,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function MyReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // const fetchMyReviews = async () => {
    //     try {
    //         setLoading(true);
    //         setError("");

    //         const token = localStorage.getItem("userToken");

    //         if (!token) {
    //             setError("Please login to view your reviews.");
    //             return;
    //         }

    //         const response = await axios.get(
    //             `${API_URL}/reviews/my-reviews`,
    //             {
    //                 headers: {
    //                     Authorization: `Bearer ${token}`,
    //                 },
    //             }
    //         );

    //         setReviews(response.data.reviews || []);
    //     } catch (err) {
    //         console.error("Fetch my reviews error:", err.response?.data || err.message);

    //         setError(
    //             err.response?.data?.message ||
    //             "Unable to load your reviews. Please try again."
    //         );
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    useEffect(() => {
        fetchMyReviews();
    }, []);

    const getStatus = (status) => {
        switch (status) {
            case "approved":
                return {
                    label: "Approved",
                    icon: CheckCircle2,
                    style: "bg-emerald-50 text-emerald-700 border-emerald-200",
                };

            case "rejected":
                return {
                    label: "Rejected",
                    icon: XCircle,
                    style: "bg-red-50 text-red-700 border-red-200",
                };

            default:
                return {
                    label: "Pending Approval",
                    icon: Clock,
                    style: "bg-amber-50 text-amber-700 border-amber-200",
                };
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-[#f8f7f3] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
            <div className="mx-auto max-w-5xl">

                {/* Back */}
                <Link
                    to="/my-bookings"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-amber-700"
                >
                    <ArrowLeft size={17} />
                    Back to My Bookings
                </Link>

                {/* Header */}
                <div className="mb-8">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                        <MessageSquare size={14} />
                        Customer Feedback
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                        My Reviews<span className="text-amber-500">.</span>
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                        View your submitted reviews and check their approval status.
                    </p>
                </div>

                {/* Summary */}
                {!loading && !error && (
                    <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">
                                Total Reviews
                            </p>
                            <h2 className="mt-2 text-3xl font-black text-slate-900">
                                {reviews.length}
                            </h2>
                        </div>

                        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">
                                Approved
                            </p>
                            <h2 className="mt-2 text-3xl font-black text-emerald-600">
                                {reviews.filter((r) => r.status === "approved").length}
                            </h2>
                        </div>

                        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm col-span-2 sm:col-span-1">
                            <p className="text-xs font-semibold text-slate-500">
                                Pending
                            </p>
                            <h2 className="mt-2 text-3xl font-black text-amber-600">
                                {reviews.filter((r) => r.status === "pending").length}
                            </h2>
                        </div>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="rounded-3xl border border-white bg-white py-20 text-center">
                        <RefreshCw
                            size={30}
                            className="mx-auto animate-spin text-amber-600"
                        />
                        <p className="mt-4 text-sm font-semibold text-slate-500">
                            Loading your reviews...
                        </p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-3xl border border-white bg-white px-5 py-16 text-center">
                        <p className="font-semibold text-red-600">{error}</p>

                        <button
                            onClick={fetchMyReviews}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-amber-600"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>

                        {!localStorage.getItem("userToken") && (
                            <div>
                                <Link
                                    to="/login"
                                    className="mt-4 inline-block text-sm font-bold text-amber-700"
                                >
                                    Login
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && reviews.length === 0 && (
                    <div className="rounded-3xl border border-white bg-white px-5 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                            <Star size={30} />
                        </div>

                        <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                            No reviews yet
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Once your booking is completed, you can share your experience.
                        </p>

                        <Link
                            to="/my-bookings"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-amber-600"
                        >
                            View My Bookings
                        </Link>
                    </div>
                )}

                {/* Review List */}
                {!loading && !error && reviews.length > 0 && (
                    <div className="space-y-4">
                        {reviews.map((review) => {
                            const status = getStatus(review.status);
                            const StatusIcon = status.icon;

                            const booking =
                                typeof review.booking === "object"
                                    ? review.booking
                                    : null;

                            return (
                                <div
                                    key={review._id}
                                    className="rounded-3xl border border-white bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <h2 className="text-lg font-extrabold text-slate-900">
                                                    {review.title}
                                                </h2>

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${status.style}`}
                                                >
                                                    <StatusIcon size={13} />
                                                    {status.label}
                                                </span>
                                            </div>

                                            <div className="mt-3 flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        size={17}
                                                        className={
                                                            star <= review.rating
                                                                ? "fill-amber-400 text-amber-400"
                                                                : "text-slate-200"
                                                        }
                                                    />
                                                ))}

                                                <span className="ml-2 text-xs font-bold text-slate-500">
                                                    {review.rating}/5
                                                </span>
                                            </div>
                                        </div>

                                        <p className="shrink-0 text-xs font-medium text-slate-400">
                                            {formatDate(review.createdAt)}
                                        </p>
                                    </div>

                                    <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600">
                                        {review.comment}
                                    </p>

                                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                                        <span className="inline-flex items-center gap-2">
                                            <Package size={15} className="text-amber-600" />
                                            {booking?.bookingId || "Booking details"}
                                        </span>

                                        <span className="inline-flex items-center gap-2">
                                            <CalendarDays size={15} className="text-amber-600" />
                                            {formatDate(review.updatedAt)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyReviews;
