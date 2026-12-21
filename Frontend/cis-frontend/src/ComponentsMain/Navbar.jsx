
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
} from "lucide-react";
import { getCartItems } from "../utils/cart";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [bookingCount, setBookingCount] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("userToken")
    );

    const links = [
        ["Home", "#home"],
        ["Products", "#products"],
        ["Services", "#services"],
        ["Packages", "#packages"],
        ["Contact", "#contact"],
    ];

    const API_URL = import.meta.env.VITE_API_URL;



    const handleLogout = () => {

        setIsLoggedIn(false);
        setBookingCount(0);
        setMenuOpen(false);

        localStorage.removeItem("userToken");
        window.dispatchEvent(new Event("userLogout"));
    };

    // Cart count
    useEffect(() => {
        const updateCartCount = () => {
            const cartItems = getCartItems();

            // Count total products including their quantities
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
            setIsLoggedIn(!!localStorage.getItem("userToken"));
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
            const token = localStorage.getItem("userToken");

            if (!token) {
                setBookingCount(0);
                return;
            }

            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/bookings/my-bookings`,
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
                const bookings = data.bookings || [];

                setBookingCount(bookings.length);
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

    // Login / My Bookings button
    const AccountButton = () => (
        isLoggedIn ? (
            <div className="flex items-center gap-3">
                <Link
                    to="/my-bookings"
                    onClick={() => setMenuOpen(false)}
                    className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                >
                    <ClipboardList size={20} />
                    My Bookings

                    {bookingCount > 0 && (
                        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                            {bookingCount}
                        </span>
                    )}
                </Link>

                <button
                    onClick={handleLogout}
                    className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                    Logout
                </button>
            </div>
        ) : (
            <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
            >
                <LogIn size={19} />
                Login
            </Link>
        )
    );

    return (
        <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

                {/* Logo */}
                <a href="#home" className="flex items-center gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <ShieldCheck size={26} />
                    </div>
                    <div>
                        <span className="block text-xl font-black tracking-tight text-slate-900">
                            Secure<span className="text-blue-600">Cam</span>
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                            Security Solutions
                        </span>
                    </div>
                </a>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    {links.map(([label, href]) => (
                        <a
                            key={label}
                            href={href}
                            className="text-sm font-semibold text-slate-600 transition hover:text-blue-600"
                        >
                            {label}
                        </a>
                    ))}
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-4 md:flex">
                    <AccountButton />

                    <Link
                        to="/quotation-cart"
                        className="relative rounded-full border border-slate-200 p-3 text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        aria-label="View quotation cart"
                    >
                        <ShoppingCart size={21} />
                        {cartCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <a
                        href="#contact"
                        className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                        Get a Quote <ArrowUpRight size={17} />
                    </a>
                </div>

                {/* Mobile Actions */}
                <div className="flex items-center gap-3 md:hidden">
                    <Link
                        to="/quotation-cart"
                        className="relative rounded-lg p-2 text-slate-800 hover:bg-blue-50"
                        aria-label="View quotation cart"
                    >
                        <ShoppingCart size={23} />
                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-lg p-2 text-slate-800"
                        aria-label="Toggle navigation"
                    >
                        {menuOpen ? <X size={25} /> : <Menu size={25} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="border-t border-slate-100 bg-white px-5 py-5 md:hidden">
                    <div className="flex flex-col gap-5">
                        {links.map(([label, href]) => (
                            <a
                                key={label}
                                href={href}
                                onClick={() => setMenuOpen(false)}
                                className="font-semibold text-slate-700"
                            >
                                {label}
                            </a>
                        ))}

                        <AccountButton />

                        <a
                            href="#contact"
                            onClick={() => setMenuOpen(false)}
                            className="rounded-xl bg-blue-600 px-5 py-3 text-center font-bold text-white"
                        >
                            Get a Quote
                        </a>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
