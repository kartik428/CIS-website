
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Bell,
    ArrowLeft,
    CheckCheck,
    Trash2,
    CalendarDays,
    CreditCard,
    Star,
    Settings,
    ChevronLeft,
    ChevronRight,
    Inbox,
    MessageSquare,
    LoaderCircle,
    X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const filters = [
    { label: "All", value: "all" },
    { label: "Unread", value: "unread" },
    { label: "Bookings", value: "booking" },
    { label: "Payments", value: "payment" },
    { label: "Reviews", value: "review" },
    { label: "Enquiries", value: "enquiry" },
];

const getNotificationIcon = (type) => {
    switch (type) {
        case "booking":
            return CalendarDays;
        case "payment":
            return CreditCard;
        case "review":
            return Star;
        case "enquiry":
            return MessageSquare;
        default:
            return Settings;
    }
};

const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

function Notifications() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [activeFilter, setActiveFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });

    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState("");
    const [clearing, setClearing] = useState(false);

    const getToken = () => localStorage.getItem("userToken");

    const fetchNotifications = useCallback(async () => {
        const token = getToken();

        if (!token) {
            setNotifications([]);
            setUnreadCount(0);
            setLoading(false);
            setError("Please log in to view your notifications.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: "10",
            });

            if (activeFilter === "unread") {
                params.set("unreadOnly", "true");
            } else if (activeFilter !== "all") {
                params.set("type", activeFilter);
            }

            const response = await fetch(
                `${API_URL}/notifications?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("Your session has expired. Please log in again.");
            }

            if (!response.ok) {
                throw new Error("Unable to load notifications.");
            }

            const data = await response.json();

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
            setPagination(
                data.pagination || {
                    page,
                    totalPages: 1,
                    total: (data.notifications || []).length,
                }
            );
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [page, activeFilter]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleFilterChange = (filter) => {
        setActiveFilter(filter);
        setPage(1);
    };

    const handleMarkAsRead = async (notificationId) => {
        const token = getToken();

        if (!token) return;

        setActionLoading(notificationId);

        try {
            const response = await fetch(
                `${API_URL}/notifications/${notificationId}/read`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Could not mark notification as read.");
            }

            await fetchNotifications();
            window.dispatchEvent(new Event("notificationUpdated"));
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading("");
        }
    };

    const handleMarkAllAsRead = async () => {
        const token = getToken();

        if (!token || unreadCount === 0) return;

        setActionLoading("all");

        try {
            const response = await fetch(
                `${API_URL}/notifications/read-all`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Could not mark all notifications as read.");
            }

            await fetchNotifications();
            window.dispatchEvent(new Event("notificationUpdated"));
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading("");
        }
    };

    const handleDelete = async (notificationId) => {
        const token = getToken();

        if (!token) return;

        setActionLoading(notificationId);

        try {
            const response = await fetch(
                `${API_URL}/notifications/${notificationId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Could not delete notification.");
            }

            await fetchNotifications();
            window.dispatchEvent(new Event("notificationUpdated"));
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading("");
        }
    };

    const handleClearAll = async () => {
        const token = getToken();

        if (!token || notifications.length === 0) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete all your notifications?"
        );

        if (!confirmed) return;

        setClearing(true);

        try {
            const response = await fetch(
                `${API_URL}/notifications/clear-all`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Could not clear notifications.");
            }

            setPage(1);
            await fetchNotifications();
            window.dispatchEvent(new Event("notificationUpdated"));
        } catch (err) {
            alert(err.message);
        } finally {
            setClearing(false);
        }
    };

    const handleOpenNotification = async (notification) => {
        if (!notification.isRead) {
            const token = getToken();

            try {
                const response = await fetch(
                    `${API_URL}/notifications/${notification._id}/read`,
                    {
                        method: "PATCH",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error("Could not mark notification as read.");
                }

                window.dispatchEvent(new Event("notificationUpdated"));
            } catch (err) {
                console.error(err);
            }
        }

        navigate(notification.actionUrl || "/my-bookings");
    };

    const totalPages = Math.max(1, pagination.totalPages || 1);

    return (
        <div className="min-h-screen bg-[#fbfaf6] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">

                {/* Back */}
                <Link
                    to="/"
                    className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#77786e] transition hover:text-amber-700"
                >
                    <ArrowLeft size={17} />
                    Back to Home
                </Link>

                {/* Page heading */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-amber-700">
                            <Bell size={19} />
                            <span className="text-xs font-bold uppercase tracking-[0.2em]">
                                Your Updates
                            </span>
                        </div>

                        <h1 className="text-3xl font-black tracking-tight text-[#24271f] sm:text-4xl">
                            Notifications
                        </h1>

                        <p className="mt-2 text-sm text-[#898678]">
                            Stay updated with your bookings, payments, reviews and enquiries.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl border border-[#eee8dc] bg-white px-4 py-3">
                            <p className="text-xs font-medium text-[#898678]">
                                Unread
                            </p>
                            <p className="mt-1 text-xl font-black text-amber-700">
                                {unreadCount}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleMarkAllAsRead}
                            disabled={unreadCount === 0 || actionLoading === "all"}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#e8e1d4] bg-white px-4 py-3 text-xs font-bold text-[#55594f] transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <CheckCheck size={16} />
                            <span className="hidden sm:inline">
                                Mark all read
                            </span>
                        </button>
                    </div>
                </div>

                {/* Notification card */}
                <div className="overflow-hidden rounded-3xl border border-[#eee8dc] bg-white shadow-[0_8px_35px_rgba(30,30,20,0.04)]">

                    {/* Filters */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#f0ece4] p-4 sm:flex-row sm:items-center sm:px-6">
                        <div className="flex flex-wrap gap-2">
                            {filters.map((filter) => (
                                <button
                                    key={filter.value}
                                    type="button"
                                    onClick={() => handleFilterChange(filter.value)}
                                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                                        activeFilter === filter.value
                                            ? "bg-[#292c24] text-white"
                                            : "bg-[#f7f5ef] text-[#77786e] hover:bg-amber-50 hover:text-amber-800"
                                    }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleClearAll}
                            disabled={clearing || notifications.length === 0}
                            className="inline-flex items-center gap-2 self-start text-xs font-bold text-red-500 transition hover:text-red-700 disabled:opacity-40 sm:self-auto"
                        >
                            <Trash2 size={15} />
                            {clearing ? "Clearing..." : "Clear all"}
                        </button>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <LoaderCircle
                                size={30}
                                className="animate-spin text-amber-600"
                            />
                            <p className="mt-3 text-sm text-[#898678]">
                                Loading notifications...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="px-5 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                                <X size={24} />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-red-600">
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={fetchNotifications}
                                className="mt-4 rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-600"
                            >
                                Try again
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                                <Inbox size={30} />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-[#34372f]">
                                No notifications found
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-[#898678]">
                                {activeFilter === "unread"
                                    ? "You're all caught up. You don't have any unread notifications."
                                    : "When something important happens with your account, you'll see it here."}
                            </p>
                        </div>
                    ) : (
                        <div>
                            {notifications.map((notification) => {
                                const Icon = getNotificationIcon(notification.type);
                                const isBusy = actionLoading === notification._id;

                                return (
                                    <div
                                        key={notification._id}
                                        className={`group flex gap-3 border-b border-[#f3efe7] p-4 transition hover:bg-[#fdfbf6] sm:gap-4 sm:px-6 sm:py-5 ${
                                            !notification.isRead
                                                ? "bg-amber-50/40"
                                                : "bg-white"
                                        }`}
                                    >
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                                            <Icon size={20} />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleOpenNotification(notification)
                                            }
                                            className="min-w-0 flex-1 text-left"
                                        >
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-bold text-[#34372f]">
                                                    {notification.title}
                                                </h3>

                                                {!notification.isRead && (
                                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-800">
                                                        New
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-1.5 text-xs leading-6 text-[#77786e] sm:text-sm">
                                                {notification.message}
                                            </p>

                                            <p className="mt-2 text-[10px] font-semibold text-[#a19a8b]">
                                                {formatDate(notification.createdAt)}
                                            </p>
                                        </button>

                                        <div className="flex shrink-0 flex-col items-center justify-center gap-2 sm:flex-row">
                                            {!notification.isRead && (
                                                <button
                                                    type="button"
                                                    title="Mark as read"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleMarkAsRead(notification._id)
                                                    }
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-700 transition hover:bg-amber-100 disabled:opacity-40"
                                                >
                                                    <CheckCheck size={17} />
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                title="Delete notification"
                                                disabled={isBusy}
                                                onClick={() =>
                                                    handleDelete(notification._id)
                                                }
                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#aaa397] transition hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                                            >
                                                {isBusy ? (
                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {!loading && !error && notifications.length > 0 && (
                        <div className="flex flex-col justify-between gap-4 border-t border-[#f0ece4] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                            <p className="text-xs text-[#898678]">
                                Page {page} of {totalPages}
                                {pagination.total != null &&
                                    ` • ${pagination.total} notifications`}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                    disabled={page <= 1}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e8e1d4] text-[#55594f] transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="px-2 text-xs font-bold text-[#55594f]">
                                    {page}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((prev) =>
                                            Math.min(totalPages, prev + 1)
                                        )
                                    }
                                    disabled={page >= totalPages}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e8e1d4] text-[#55594f] transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;
