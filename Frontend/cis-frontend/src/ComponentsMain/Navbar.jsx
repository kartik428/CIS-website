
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
