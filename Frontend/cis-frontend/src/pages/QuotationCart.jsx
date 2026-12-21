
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
        <div className="min-h-screen bg-slate-50 px-4 py-12">
            <div className="mx-auto max-w-6xl">

                <Link
                    to="/custom-booking"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    Continue selecting materials
                </Link>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Your Quotation Cart
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Review your selected CCTV materials before requesting a quotation.
                    </p>
                </div>

                {items.length === 0 ? (

                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

                        <ShoppingCart
                            size={48}
                            className="mx-auto mb-4 text-slate-300"
                        />

                        <h2 className="text-xl font-semibold text-slate-800">
                            Your cart is empty
                        </h2>

                        <p className="mt-2 text-slate-500">
                            Select some CCTV products to start your quotation.
                        </p>

                        <Link
                            to="/custom-booking"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Browse Materials
                        </Link>
                    </div>

                ) : (

                    <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">

                        {/* Cart Products */}
                        <div className="max-h-[650px] space-y-4 overflow-y-auto pr-2">

                            {items.map((item, index) => (

                                <div
                                    key={`${item.category}-${item.productId}-${index}`}
                                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="h-24 w-24 rounded-xl object-cover"
                                    />

                                    <div className="flex-1">

                                        <h3 className="font-semibold text-slate-900">
                                            {item.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            ₹{Number(item.price).toLocaleString("en-IN")} / {item.unit}
                                        </p>

                                        {item.options &&
                                            Object.entries(item.options).map(([key, value]) => (
                                                <p
                                                    key={key}
                                                    className="mt-1 text-xs text-slate-500"
                                                >
                                                    {key}: {value}
                                                </p>
                                            ))}

                                        {item.attributes?.map((attribute) => (
                                            <p
                                                key={attribute._id || attribute.name}
                                                className="mt-1 text-xs text-slate-500"
                                            >
                                                {attribute.name}: {attribute.value}
                                            </p>
                                        ))}

                                        <div className="mt-3 flex items-center gap-3">

                                            <button
                                                onClick={() =>
                                                    updateQuantity(index, item.quantity - 1)
                                                }
                                                disabled={Number(item.quantity) <= 1}
                                                className="rounded-md border p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus size={15} />
                                            </button>

                                            <span className="min-w-8 text-center text-sm font-semibold">
                                                {item.quantity}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    updateQuantity(index, Number(item.quantity) + 1)
                                                }
                                                className="rounded-md border p-1.5 hover:bg-slate-100"
                                                aria-label="Increase quantity"
                                            >
                                                <Plus size={15} />
                                            </button>

                                            <span className="text-xs text-slate-500">
                                                {item.unit === "metre" ? "metres" : "pieces"}
                                            </span>

                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">

                                        <p className="font-bold text-slate-900">
                                            ₹{(
                                                Number(item.price) * Number(item.quantity)
                                            ).toLocaleString("en-IN")}
                                        </p>

                                        <button
                                            onClick={() => removeItem(index)}
                                            className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
                                        >
                                            <Trash2 size={16} />
                                            Remove
                                        </button>

                                    </div>
                                </div>
                            ))}

                        </div>

                        {/* Booking Summary */}
                        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                Almost Done!
                            </span>

                            <h2 className="mt-2 text-xl font-bold text-slate-900">
                                Your Booking Summary
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Review your selected CCTV materials and submit your booking request.
                                Our team will contact you to discuss the details.
                            </p>

                            <div className="my-6 rounded-xl bg-slate-50 p-4">

                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Selected products</span>
                                    <span className="font-semibold text-slate-900">
                                        {items.length}
                                    </span>
                                </div>

                                <div className="mt-4 flex justify-between border-t border-slate-200 pt-4">
                                    <span className="font-semibold text-slate-800">
                                        Estimated amount
                                    </span>

                                    <span className="text-xl font-bold text-blue-600">
                                        ₹{grandTotal.toLocaleString("en-IN")}*
                                    </span>
                                </div>

                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                                    ✓
                                </div>

                                <div>
                                    <p className="text-sm font-bold text-green-800">
                                        No payment required now
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-green-700">
                                        Booking is completely free. You only need to submit your request.
                                        Pay nothing online to book.
                                    </p>
                                </div>

                            </div>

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
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-center font-bold text-white transition hover:bg-blue-700"
                            >
                                Confirm Booking Request
                                <ArrowRight size={18} />
                            </Link>

                            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                                <ShieldCheck size={15} />
                                No advance payment or online payment
                            </div>

                            <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                                Final pricing will be discussed and confirmed by our team after
                                reviewing your requirements.
                            </p>

                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default QuotationCart;
