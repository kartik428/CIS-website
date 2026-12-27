
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ShieldCheck,
    ArrowUpRight,
    X,
    Menu,
    ShoppingCart,
    ClipboardList,
    LogIn,
    Bell,
    CheckCheck,
    ChevronRight,
} from "lucide-react";
import { getCartItems } from "../utils/cart";

function formatNotificationDate(date) {
    if (!date) return "";

    const notificationDate = new Date(date);
    const now = new Date();
    const diff = now - notificationDate;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return notificationDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
}

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [bookingCount, setBookingCount] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("userToken")
    );

    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(false);
    const [markingAllRead, setMarkingAllRead] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL;

    const links = [
        ["Home", "#home"],
        ["Products", "#products"],
        ["Services", "#services"],
        ["Packages", "#packages"],
        ["Contact", "#contact"],
    ];

    const getToken = () => localStorage.getItem("userToken");

    const handleLogout = () => {
        setIsLoggedIn(false);
        setBookingCount(0);
        setUnreadCount(0);
        setNotifications([]);
        setNotificationOpen(false);
        setMenuOpen(false);

        localStorage.removeItem("userToken");
        window.dispatchEvent(new Event("userLogout"));
    };

    // Fetch unread notification count
    const fetchUnreadCount = async () => {
        const token = getToken();

        if (!token) {
            setUnreadCount(0);
            setNotifications([]);
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/notifications/unread-count`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) return;

            const data = await response.json();
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error("Unread notification count error:", error);
        }
    };

    // Fetch latest notifications
    const fetchNotifications = async () => {
        const token = getToken();

        if (!token) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        setNotificationLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/notifications?limit=5`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch notifications");
            }

            const data = await response.json();

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error("Notifications fetch error:", error);
        } finally {
            setNotificationLoading(false);
        }
    };

    // Mark one notification as read
    const handleMarkAsRead = async (notificationId) => {
        const token = getToken();

        if (!token) return;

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
                throw new Error("Failed to mark notification as read");
            }

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            await fetchUnreadCount();
        } catch (error) {
            console.error("Mark notification as read error:", error);
        }
    };

    // Mark all notifications as read
    const handleMarkAllAsRead = async () => {
        const token = getToken();

        if (!token || unreadCount === 0) return;

        setMarkingAllRead(true);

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
                throw new Error("Failed to mark all notifications as read");
            }

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true,
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error("Mark all notifications error:", error);
        } finally {
            setMarkingAllRead(false);
        }
    };

    // Handle notification click
    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            await handleMarkAsRead(notification._id);
        }

        setNotificationOpen(false);
        setMenuOpen(false);
    };

    // Cart count
    useEffect(() => {
        const updateCartCount = () => {
            const cartItems = getCartItems();
            setCartCount(cartItems.length);
        };

        updateCartCount();

        window.addEventListener("cartUpdated", updateCartCount);
        window.addEventListener("userLogin", updateCartCount);
        window.addEventListener("userLogout", updateCartCount);

        return () => {
            window.removeEventListener("cartUpdated", updateCartCount);
            window.removeEventListener("userLogin", updateCartCount);
            window.removeEventListener("userLogout", updateCartCount);
        };
    }, []);

    // Login status
    useEffect(() => {
        const checkLogin = () => {
            setIsLoggedIn(!!getToken());
        };

        checkLogin();

        window.addEventListener("storage", checkLogin);
        window.addEventListener("userLogin", checkLogin);
        window.addEventListener("userLogout", checkLogin);

        return () => {
            window.removeEventListener("storage", checkLogin);
            window.removeEventListener("userLogin", checkLogin);
            window.removeEventListener("userLogout", checkLogin);
        };
    }, []);

    // Booking count
    useEffect(() => {
        const updateBookingCount = async () => {
            const token = getToken();

            if (!token) {
                setBookingCount(0);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/bookings/my-bookings`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (response.status === 401 || response.status === 403) {
                    setIsLoggedIn(false);
                    setBookingCount(0);
                    localStorage.removeItem("userToken");
                    window.dispatchEvent(new Event("userLogout"));
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to fetch bookings");
                }

                const data = await response.json();
                setBookingCount((data.bookings || []).length);
            } catch (error) {
                console.error("Booking count error:", error);
            }
        };

        updateBookingCount();

        window.addEventListener("bookingRequestsUpdated", updateBookingCount);
        window.addEventListener("userLogin", updateBookingCount);
        window.addEventListener("userLogout", updateBookingCount);
        window.addEventListener("focus", updateBookingCount);

        return () => {
            window.removeEventListener("bookingRequestsUpdated", updateBookingCount);
            window.removeEventListener("userLogin", updateBookingCount);
            window.removeEventListener("userLogout", updateBookingCount);
            window.removeEventListener("focus", updateBookingCount);
        };
    }, []);

    // Notification count
    useEffect(() => {
        fetchUnreadCount();

        window.addEventListener("userLogin", fetchUnreadCount);
        window.addEventListener("userLogout", fetchUnreadCount);
        window.addEventListener("focus", fetchUnreadCount);
        window.addEventListener("notificationUpdated", fetchUnreadCount);

        return () => {
            window.removeEventListener("userLogin", fetchUnreadCount);
            window.removeEventListener("userLogout", fetchUnreadCount);
            window.removeEventListener("focus", fetchUnreadCount);
            window.removeEventListener("notificationUpdated", fetchUnreadCount);
        };
    }, []);

    // Load notifications when dropdown opens
    useEffect(() => {
        if (notificationOpen && isLoggedIn) {
            fetchNotifications();
        }
    }, [notificationOpen, isLoggedIn]);

    // Notification bell and dropdown
    const NotificationButton = () => (
        <div className="relative">
            <button
                type="button"
                onClick={() => {
                    setNotificationOpen((previous) => !previous);
                    setMenuOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e1d4] bg-white text-[#393c33] transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                aria-label="Notifications"
                aria-expanded={notificationOpen}
            >
                <Bell size={19} />

                {unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#fbfaf6]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {notificationOpen && (
                <>
                    <button
                        type="button"
                        className="fixed inset-0 z-40 cursor-default"
                        aria-label="Close notifications"
                        onClick={() => setNotificationOpen(false)}
                    />

                    <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#eee8dc] bg-white shadow-2xl shadow-black/10">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-[#f0ece4] px-4 py-4">
                            <div>
                                <h3 className="text-sm font-bold text-[#24271f]">
                                    Notifications
                                </h3>
                                <p className="mt-0.5 text-xs text-[#898678]">
                                    {unreadCount > 0
                                        ? `${unreadCount} unread notifications`
                                        : "You're all caught up"}
                                </p>
                            </div>

                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={handleMarkAllAsRead}
                                    disabled={markingAllRead}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 transition hover:text-amber-900 disabled:opacity-50"
                                >
                                    <CheckCheck size={15} />
                                    {markingAllRead ? "Please wait..." : "Read all"}
                                </button>
                            )}
                        </div>

                        {/* Notification list */}
                        <div className="max-h-[380px] overflow-y-auto">
                            {notificationLoading ? (
                                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                                    <p className="text-xs text-[#898678]">
                                        Loading notifications...
                                    </p>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="flex flex-col items-center px-5 py-10 text-center">
                                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                                        <Bell size={22} />
                                    </div>
                                    <p className="text-sm font-bold text-[#34372f]">
                                        No notifications yet
                                    </p>
                                    <p className="mt-1 text-xs text-[#898678]">
                                        We'll let you know when something important happens.
                                    </p>
                                </div>
                            ) : (
                                notifications.map((notification) => (
                                    <Link
                                        key={notification._id}
                                        to={notification.actionUrl || "/notifications"}
                                        onClick={() =>
                                            handleNotificationClick(notification)
                                        }
                                        className={`flex gap-3 border-b border-[#f5f1e9] px-4 py-3.5 transition hover:bg-amber-50/60 ${
                                            !notification.isRead
                                                ? "bg-amber-50/40"
                                                : "bg-white"
                                        }`}
                                    >
                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                            <Bell size={17} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-[13px] font-bold text-[#34372f]">
                                                    {notification.title}
                                                </p>

                                                {!notification.isRead && (
                                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                                                )}
                                            </div>

                                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#77786e]">
                                                {notification.message}
                                            </p>

                                            <p className="mt-1.5 text-[10px] font-medium text-[#a19a8b]">
                                                {formatNotificationDate(
                                                    notification.createdAt
                                                )}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        <Link
                            to="/notifications"
                            onClick={() => setNotificationOpen(false)}
                            className="flex items-center justify-center gap-1 border-t border-[#f0ece4] px-4 py-3 text-xs font-bold text-amber-700 transition hover:bg-amber-50"
                        >
                            View all notifications
                            <ChevronRight size={15} />
                        </Link>
                    </div>
                </>
            )}
        </div>
    );

    // Login / My Bookings button
    const AccountButton = () => (
        isLoggedIn ? (
            <div className="flex flex-wrap items-center gap-2.5">
                <Link
                    to="/my-bookings"
                    onClick={() => setMenuOpen(false)}
                    className="relative inline-flex items-center gap-2 rounded-full border border-[#e8e1d4] bg-[#faf9f5] px-4 py-2.5 text-sm font-semibold text-[#34372f] transition duration-200 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                >
                    <ClipboardList size={17} />
                    My Bookings

                    {bookingCount > 0 && (
                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                            {bookingCount}
                        </span>
                    )}
                </Link>

                <button
                    onClick={handleLogout}
                    className="rounded-full border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                >
                    Logout
                </button>
            </div>
        ) : (
            <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-[#e8e1d4] bg-[#faf9f5] px-5 py-2.5 text-sm font-semibold text-[#34372f] transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
            >
                <LogIn size={17} />
                Login
            </Link>
        )
    );

    return (
        <header className="sticky top-0 z-50 border-b border-[#e9e5dc]/80 bg-[#fbfaf6]/90 shadow-[0_4px_25px_rgba(30,30,20,0.04)] backdrop-blur-xl">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">

                {/* Logo */}
                <a href="#home" className="group flex shrink-0 items-center gap-3">
                    <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 text-[#171916] shadow-md shadow-amber-900/10 transition duration-300 group-hover:rotate-6">
                        <ShieldCheck size={25} />
                    </div>

                    <div>
                        <span className="block text-xl font-black leading-none tracking-tight text-[#171916]">
                            Secure<span className="text-amber-600">Cam</span>
                        </span>
                        <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.22em] text-[#898678]">
                            Security Solutions
                        </span>
                    </div>
                </a>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-7 lg:flex">
                    {links.map(([label, href]) => (
                        <a
                            key={label}
                            href={href}
                            className="group relative py-2 text-[13px] font-semibold text-[#66695f] transition hover:text-[#171916]"
                        >
                            {label}
                            <span className="absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-amber-500 transition-all duration-300 group-hover:w-full" />
                        </a>
                    ))}
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-3 lg:flex">
                    <AccountButton />

                    {isLoggedIn && <NotificationButton />}

                    <Link
                        to="/quotation-cart"
                        className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e1d4] bg-white text-[#393c33] transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                        aria-label="View quotation cart"
                    >
                        <ShoppingCart size={19} className="transition group-hover:scale-110" />

                        {cartCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-1 text-[10px] font-bold text-[#171916] ring-2 ring-[#fbfaf6]">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <a
                        href="#contact"
                        className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 text-[13px] font-bold text-[#171916] shadow-md shadow-amber-900/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-900/15"
                    >
                        Get a Quote
                        <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                </div>

                {/* Mobile Actions */}
                <div className="flex items-center gap-2.5 lg:hidden">
                    {isLoggedIn && <NotificationButton />}

                    <Link
                        to="/quotation-cart"
                        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e1d4] bg-white text-[#393c33] transition hover:bg-amber-50"
                        aria-label="View quotation cart"
                    >
                        <ShoppingCart size={20} />

                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-1 text-[10px] font-bold text-[#171916] ring-2 ring-[#fbfaf6]">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e1d4] bg-white text-[#171916] transition hover:border-amber-400 hover:bg-amber-50"
                        aria-label="Toggle navigation"
                    >
                        {menuOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="border-t border-[#e9e5dc] bg-[#fbfaf6] px-5 py-5 shadow-xl shadow-black/5 lg:hidden">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-5 rounded-2xl border border-[#eee8dc] bg-white p-3">
                            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#a19a8b]">
                                Navigation
                            </p>

                            <div className="grid grid-cols-2 gap-1">
                                {links.map(([label, href]) => (
                                    <a
                                        key={label}
                                        href={href}
                                        onClick={() => setMenuOpen(false)}
                                        className="rounded-xl px-3 py-3 text-sm font-semibold text-[#55594f] transition hover:bg-amber-50 hover:text-amber-800"
                                    >
                                        {label}
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <AccountButton />

                            <a
                                href="#contact"
                                onClick={() => setMenuOpen(false)}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 text-sm font-bold text-[#171916] shadow-sm"
                            >
                                Get a Quote
                                <ArrowUpRight size={16} />
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
