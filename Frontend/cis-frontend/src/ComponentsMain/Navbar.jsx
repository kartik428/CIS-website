
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ShieldCheck,
    ArrowUpRight,
    X,
    Menu,
    ShoppingCart,
    ClipboardList,
} from "lucide-react";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        const updateCartCount = () => {
            const cartItems = JSON.parse(
                localStorage.getItem("quotationItems") || "[]"
            );

            setCartCount(cartItems.length);
        };

        updateCartCount();

        window.addEventListener("quotationCartUpdated", updateCartCount);

        return () => {
            window.removeEventListener("quotationCartUpdated", updateCartCount);
        };
    }, []);

    const links = [
        ["Home", "#home"],
        ["Products", "#products"],
        ["Services", "#services"],
        ["Packages", "#packages"],
        ["Contact", "#contact"],
    ];


    const [bookingCount, setBookingCount] = useState(0);

    useEffect(() => {
        const updateBookingCount = () => {
            const bookings = JSON.parse(
                localStorage.getItem("bookingRequests") || "[]"
            );
            setBookingCount(bookings.length);
        };

        updateBookingCount();

        window.addEventListener("bookingRequestsUpdated", updateBookingCount);

        return () => {
            window.removeEventListener("bookingRequestsUpdated", updateBookingCount);
        };
    }, []);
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

                {/* Right Side Actions */}
                <div className="hidden items-center gap-4 md:flex">

                    <Link
                        to="/my-bookings"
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

                    {/* Cart Icon */}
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
                        to="/quotation"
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
