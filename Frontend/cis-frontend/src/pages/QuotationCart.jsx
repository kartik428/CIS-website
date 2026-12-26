
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShieldCheck,
    Trash2,
    ShoppingCart,
    CreditCard,
    Package,
    Sparkles,
} from "lucide-react";

import {
    getCartItems,
    saveCartItems,
    getCartKey,
} from "../utils/cart";

function QuotationCart() {
    const [items, setItems] = useState(() => getCartItems());

    useEffect(() => {
        const updateCart = () => {
            setItems(getCartItems());
        };

        window.addEventListener("cartUpdated", updateCart);
        window.addEventListener("userLogin", updateCart);
        window.addEventListener("userLogout", updateCart);

        return () => {
            window.removeEventListener("cartUpdated", updateCart);
            window.removeEventListener("userLogin", updateCart);
            window.removeEventListener("userLogout", updateCart);
        };
    }, []);

    const saveItems = (updatedItems) => {
        setItems(updatedItems);
        saveCartItems(updatedItems);
    };

    const updateQuantity = (index, quantity) => {
        const updatedItems = [...items];

        updatedItems[index] = {
            ...updatedItems[index],
            quantity: Math.max(1, Number(quantity) || 1),
        };

        saveItems(updatedItems);
    };

    const removeItem = (index) => {
        const updatedItems = items.filter((_, i) => i !== index);
        saveItems(updatedItems);
    };

    const grandTotal = items.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    const cartKey = getCartKey();

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#f8f7f3] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
            {/* Ambient background */}
            <div className="pointer-events-none absolute -left-40 top-10 h-[400px] w-[400px] rounded-full bg-amber-200/25 blur-[110px]" />
            <div className="pointer-events-none absolute -right-40 top-[35%] h-[450px] w-[450px] rounded-full bg-orange-200/20 blur-[120px]" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-yellow-100/40 blur-[100px]" />

            <div className="relative mx-auto max-w-6xl">

                {/* Back navigation */}
                <Link
                    to="/custom-booking"
                    className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-amber-700"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-amber-200 group-hover:bg-amber-50">
                        <ArrowLeft size={17} />
                    </span>
                    Continue selecting materials
                </Link>

                {/* Page heading */}
                <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-amber-50/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                            <ShoppingCart size={14} />
                            Your Selection
                        </div>

                        <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                            Quotation Cart<span className="text-amber-500">.</span>
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                            Review your selected CCTV materials before proceeding
                            with your installation booking.
                        </p>
                    </div>

                    {items.length > 0 && (
                        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-white bg-white/80 px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur-xl">
                            <Package size={17} className="text-amber-600" />
                            {items.length} selected {items.length === 1 ? "product" : "products"}
                        </div>
                    )}
                </div>

                {items.length === 0 ? (
                    /* Empty cart */
                    <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white/85 px-5 py-16 text-center shadow-[0_10px_40px_rgba(15,23,42,0.05)] backdrop-blur-xl sm:py-20">
                        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-200/30 blur-[75px]" />
                        <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-orange-200/20 blur-[75px]" />

                        <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-amber-50 text-amber-600">
                            <ShoppingCart size={36} />
                        </div>

                        <h2 className="relative mt-6 text-2xl font-black text-slate-900">
                            Your cart is empty
                        </h2>

                        <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            You haven't selected any CCTV materials yet.
                            Browse our available products to start your quotation.
                        </p>

                        <Link
                            to="/custom-booking"
                            className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-amber-600"
                        >
                            Browse Materials
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">

                        {/* Cart products */}
                        <div className="min-w-0">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-base font-extrabold text-slate-900">
                                    Selected Materials
                                </h2>
                                <span className="text-xs font-medium text-slate-400">
                                    {items.length} items
                                </span>
                            </div>

                            <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1 sm:pr-2">
                                {items.map((item, index) => (
                                    <div
                                        key={`${item.category}-${item.productId}-${index}`}
                                        className="group rounded-[1.5rem] border border-white bg-white/90 p-4 shadow-[0_6px_25px_rgba(15,23,42,0.04)] backdrop-blur-xl transition duration-300 hover:border-amber-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)] sm:p-5"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                                            {/* Product image */}
                                            <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#f1eee7] sm:h-24 sm:w-24">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            </div>

                                            {/* Product details */}
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="font-extrabold text-slate-900">
                                                            {item.name}
                                                        </h3>

                                                        <p className="mt-1 text-sm font-semibold text-amber-700">
                                                            ₹{Number(item.price).toLocaleString("en-IN")} / {item.unit}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Options */}
                                                {item.options &&
                                                    Object.entries(item.options).map(([key, value]) => (
                                                        <p
                                                            key={key}
                                                            className="mt-1 text-xs text-slate-500"
                                                        >
                                                            <span className="font-semibold text-slate-600">
                                                                {key}:
                                                            </span>{" "}
                                                            {value}
                                                        </p>
                                                    ))}

                                                {/* Attributes */}
                                                {item.attributes?.map((attribute) => (
                                                    <p
                                                        key={attribute._id || attribute.name}
                                                        className="mt-1 text-xs text-slate-500"
                                                    >
                                                        <span className="font-semibold text-slate-600">
                                                            {attribute.name}:
                                                        </span>{" "}
                                                        {attribute.value}
                                                    </p>
                                                ))}

                                                {/* Quantity controls */}
                                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#faf9f6] p-1">
                                                        <button
                                                            onClick={() =>
                                                                updateQuantity(index, item.quantity - 1)
                                                            }
                                                            disabled={Number(item.quantity) <= 1}
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
                                                            aria-label="Decrease quantity"
                                                        >
                                                            <Minus size={14} />
                                                        </button>

                                                        <span className="min-w-9 text-center text-sm font-extrabold text-slate-900">
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            onClick={() =>
                                                                updateQuantity(index, Number(item.quantity) + 1)
                                                            }
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-amber-700"
                                                            aria-label="Increase quantity"
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>

                                                    <span className="text-xs font-medium text-slate-400">
                                                        {item.unit === "metre" ? "metres" : "pieces"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Price and remove */}
                                            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:min-w-[115px] sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
                                                <p className="text-base font-black text-slate-900">
                                                    ₹{(
                                                        Number(item.price) * Number(item.quantity)
                                                    ).toLocaleString("en-IN")}
                                                </p>

                                                <button
                                                    onClick={() => removeItem(index)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-red-500 transition hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 size={14} />
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Booking summary */}
                        <div className="h-fit lg:sticky lg:top-6">
                            <div className="relative overflow-hidden rounded-[1.7rem] border border-white bg-white/90 p-6 shadow-[0_12px_40px_rgba(15,23,42,0.07)] backdrop-blur-xl">
                                <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-amber-200/30 blur-[65px]" />

                                <div className="relative">
                                    <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                                        <Sparkles size={13} />
                                        Order Overview
                                    </div>

                                    <h2 className="mt-4 text-xl font-black text-slate-900">
                                        Booking Summary
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Review your selected CCTV materials and continue
                                        to complete your booking.
                                    </p>

                                    <div className="my-6 rounded-2xl border border-slate-100 bg-[#f8f7f3] p-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="font-medium text-slate-500">
                                                Selected products
                                            </span>
                                            <span className="font-extrabold text-slate-900">
                                                {items.length}
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                                            <span className="text-sm font-bold text-slate-700">
                                                Estimated amount
                                            </span>

                                            <span className="text-xl font-black tracking-tight text-slate-950">
                                                ₹{grandTotal.toLocaleString("en-IN")}*
                                            </span>
                                        </div>
                                    </div>

                                    {/* Payment information */}
                                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4">
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm">
                                                <CreditCard size={19} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-extrabold text-slate-900">
                                                    Secure Online Payment
                                                </p>

                                                <p className="mt-1 text-xs leading-5 text-slate-600">
                                                    Online payment is available through Razorpay
                                                    during the booking process.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Continue button */}
                                    <Link
                                        to="/booking-form-request"
                                        state={{
                                            quotation: {
                                                items: items.map((item) => ({
                                                    productId: item.productId,
                                                    name: item.name,
                                                    category: item.category,
                                                    unit: item.unit,
                                                    price: Number(item.price),
                                                    quantity: Number(item.quantity),
                                                    subtotal:
                                                        Number(item.price) * Number(item.quantity),
                                                })),
                                                estimatedTotal: grandTotal,
                                                cartKey,
                                            },
                                        }}
                                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-4 text-center text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/15 transition duration-300 hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300"
                                    >
                                        Continue to Booking
                                        <ArrowRight size={18} />
                                    </Link>

                                    <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
                                        <ShieldCheck size={15} className="text-emerald-600" />
                                        Secure payment powered by Razorpay
                                    </div>

                                    <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
                                        *Final amount may be confirmed after reviewing
                                        your installation requirements.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default QuotationCart;
