
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Loader2,
  X,
  User,
  Lock,
  CheckCircle,
  CreditCard,
} from "lucide-react";
import { motion } from "framer-motion";
import { getCartItems, getCartKey, clearCart } from "../utils/cart";

const API_URL = import.meta.env.VITE_API_URL;
const INSTALLATION_RATE = 350;

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const BookingFormRequest = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedPackage = location.state?.selectedPackage;

  const [quotationItems, setQuotationItems] = useState(() => {
    const routeItems = location.state?.quotation?.items;

    if (routeItems?.length) return routeItems;

    try {
      return JSON.parse(localStorage.getItem("quotationItems") || "[]");
    } catch {
      return [];
    }
  });

  const estimatedTotal = quotationItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    installationType: "Home",
    preferredDate: "",
    preferredSlot: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [pendingBookingId, setPendingBookingId] = useState("");
  const [error, setError] = useState("");
  const [authError, setAuthError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [paymentSummary, setPaymentSummary] = useState(null);

  useEffect(() => {
    const updateCart = () => {
      if (location.state?.quotation?.items?.length) return;
      setQuotationItems(getCartItems() || []);
    };

    window.addEventListener("cartUpdated", updateCart);
    return () => window.removeEventListener("cartUpdated", updateCart);
  }, [location.state]);

  useEffect(() => {
    if (!submitted) return;

    const timer = setTimeout(() => {
      navigate("/my-bookings");
    }, 4500);

    return () => clearTimeout(timer);
  }, [submitted, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setAuthError("");

    if (!selectedPackage && quotationItems.length === 0) {
      setError("Please select a package or add products to your quotation.");
      return;
    }

    const token = localStorage.getItem("userToken");

    if (token) {
      submitBookingAfterAuth(token);
    } else {
      setAuthEmail(formData.email);
      setShowAuthModal(true);
    }
  };

  const submitBookingAfterAuth = async (token) => {
    setLoading(true);
    setError("");
    setAuthError("");

    try {
      const bookingPayload = {
        customerName: formData.name.trim(),
        customerEmail: formData.email.trim(),
        customerPhone: formData.phone.trim(),
        serviceAddress: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        preferredDate: formData.preferredDate,
        preferredSlot: formData.preferredSlot,
        packageId: selectedPackage?._id || null,

        quotation: {
          items: selectedPackage
            ? []
            : quotationItems.map((item) => ({
                productId: item.productId || item._id,
                quantity: Number(item.quantity),
                unit: item.unit || "",
              })),
        },

        customerNote: [
          `Installation Type: ${formData.installationType}`,
          selectedPackage?.name
            ? `Selected Package: ${selectedPackage.name}`
            : "",
          formData.message
            ? `Additional Requirements: ${formData.message}`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      };

      const response = await axios.post(
        `${API_URL}/bookings`,
        bookingPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const savedBooking = response.data.booking;

      if (!savedBooking?._id) {
        throw new Error("Booking was created, but booking ID was not returned.");
      }

      setBookingId(savedBooking.bookingId || "");
      setPendingBookingId(savedBooking._id);
      setPaymentSummary(response.data.paymentSummary || null);
      setShowAuthModal(false);

      await startPayment(savedBooking._id, token);
    } catch (err) {
      console.error("Booking creation error:", err.response?.data || err);

      setAuthError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create booking. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const startPayment = async (id, token) => {
    if (!id || !token) {
      setError("Booking or login information is missing.");
      return;
    }

    setPaymentLoading(true);
    setError("");

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay checkout. Please try again.");
      }

      const orderResponse = await axios.post(
        `${API_URL}/payments/create-order`,
        { bookingId: id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { order, key } = orderResponse.data;

      if (!order?.id || !key) {
        throw new Error("Unable to create Razorpay payment order.");
      }

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "SecureCam",
        description: "CCTV Installation Booking",
        order_id: order.id,

        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },

        notes: {
          bookingId: id,
        },

        theme: {
          color: "#d97706",
        },

        handler: async (paymentResponse) => {
          setPaymentLoading(true);
          setError("");

          try {
            const verifyResponse = await axios.post(
              `${API_URL}/payments/verify`,
              {
                bookingId: id,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (!verifyResponse.data.success) {
              throw new Error(
                verifyResponse.data.message || "Payment verification failed."
              );
            }

            setBookingId(verifyResponse.data.bookingId || bookingId);
            setPendingBookingId("");
            setShowAuthModal(false);

            const cartKey =
              location.state?.quotation?.cartKey || getCartKey();

            clearCart(cartKey);
            setSubmitted(true);
          } catch (err) {
            console.error(
              "Payment verification error:",
              err.response?.data || err
            );

            setError(
              err.response?.data?.message ||
                "Payment verification could not be completed. Please contact support before making another payment."
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setError(
              "Payment was not completed. Your booking is saved. You can retry payment."
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setPaymentLoading(false);
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
      });

      setPaymentLoading(false);
      razorpay.open();
    } catch (err) {
      console.error("Razorpay error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment. Please try again."
      );

      setPaymentLoading(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint =
        authMode === "signup"
          ? `${API_URL}/user-auth/signup`
          : `${API_URL}/user-auth/login`;

      const payload =
        authMode === "signup"
          ? {
              name: formData.name.trim(),
              email: authEmail.trim(),
              password: authPassword,
              phone: formData.phone.trim(),
            }
          : {
              email: authEmail.trim(),
              password: authPassword,
            };

      const response = await axios.post(endpoint, payload);

      const token = response.data.token || response.data.accessToken;

      if (!token) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem("userToken", token);
      window.dispatchEvent(new Event("userLogin"));
      setShowAuthModal(false);

      await submitBookingAfterAuth(token);
    } catch (err) {
      console.error("Authentication error:", err);

      setAuthError(
        err.response?.data?.message ||
          err.message ||
          "Authentication failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRetryPayment = () => {
    const token = localStorage.getItem("userToken");

    if (!token) {
      setError("Please login again to retry payment.");
      setShowAuthModal(true);
      return;
    }

    startPayment(pendingBookingId, token);
  };

  const packageAmount = selectedPackage
    ? Number(selectedPackage.price || 0)
    : estimatedTotal;

  const cameraCount = selectedPackage
    ? Number(selectedPackage.cameras || 0)
    : quotationItems.reduce((count, item) => {
        const category =
          typeof item.category === "string"
            ? item.category
            : item.category?.slug || item.category?.title || "";

        const isCamera = ["camera", "cameras"].includes(
          category.toLowerCase()
        );

        return count + (isCamera ? Number(item.quantity || 0) : 0);
      }, 0);

  const estimatedInstallation = cameraCount * INSTALLATION_RATE;
  const estimatedPayable = packageAmount + estimatedInstallation;

  const inputClass =
    "w-full rounded-xl border border-[#e7e2d8] bg-[#fffefa] px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-amber-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  // SUCCESS SCREEN
  if (submitted) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f7f3] px-4 py-12">
        <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-amber-200/30 blur-[100px]" />
        <div className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />

        <div className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white bg-white/90 p-8 text-center shadow-2xl shadow-slate-900/5 backdrop-blur-xl sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.7rem] bg-emerald-50 text-emerald-600">
            <CheckCircle size={42} />
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <ShieldCheck size={14} />
            Payment Verified
          </div>

          <h1 className="mt-4 text-2xl font-black text-slate-950 sm:text-3xl">
            Payment Successful!
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your payment has been verified successfully. Thank you for choosing
            SecureCam. Our team will contact you regarding your installation.
          </p>

          {bookingId && (
            <div className="mt-6 rounded-2xl border border-slate-100 bg-[#f8f7f3] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Your Booking ID
              </p>
              <p className="mt-2 text-xl font-black text-slate-900">
                {bookingId}
              </p>
            </div>
          )}

          <p className="mt-6 text-sm text-slate-500">
            Redirecting to My Bookings...
          </p>

          <Link
            to="/my-bookings"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/15 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300"
          >
            View My Bookings
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f7f3] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-amber-200/25 blur-[110px]" />
      <div className="pointer-events-none absolute -right-40 top-[30%] h-[450px] w-[450px] rounded-full bg-orange-200/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-yellow-100/40 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl">
        <Link
          to="/"
          className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-amber-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-amber-200 group-hover:bg-amber-50">
            <ArrowLeft size={17} />
          </span>
          Back to Home
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* BOOKING FORM */}
          <div className="min-w-0 lg:col-span-2">
            <div className="overflow-hidden rounded-[1.8rem] border border-white bg-white/90 shadow-[0_12px_40px_rgba(15,23,42,0.05)] backdrop-blur-xl">
              <div className="relative overflow-hidden bg-[#191d1e] px-6 py-7 text-white sm:px-8 sm:py-8">
                <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-amber-500/20 blur-[75px]" />
                <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-orange-500/10 blur-[70px]" />

                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
                    <ShieldCheck size={25} />
                  </div>

                  <div className="text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
                    SecureCam Installation
                  </div>

                  <h1 className="mt-2 text-2xl font-black sm:text-3xl">
                    Book Your CCTV Installation
                  </h1>

                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                    Enter your details and choose your preferred installation
                    date. Complete your payment securely to confirm your booking.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-8">
                {/* CUSTOMER DETAILS */}
                <section>
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <User size={18} />
                    </span>
                    <div>
                      <h2 className="font-extrabold text-slate-900">
                        Customer Details
                      </h2>
                      <p className="text-xs text-slate-400">
                        Your contact information
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your full name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your email address"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* SERVICE ADDRESS */}
                <section>
                  <div className="mb-4">
                    <h2 className="font-extrabold text-slate-900">
                      Installation Address
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Where should we install your CCTV system?
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Complete Address *</label>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        placeholder="House number, street, landmark..."
                        className={`${inputClass} resize-none`}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>City *</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          required
                          placeholder="City"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>State *</label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          required
                          placeholder="State"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Pincode *</label>
                        <input
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          required
                          pattern="[0-9]{6}"
                          maxLength={6}
                          placeholder="6-digit pincode"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Installation Type *
                        </label>
                        <select
                          name="installationType"
                          value={formData.installationType}
                          onChange={handleInputChange}
                          required
                          className={inputClass}
                        >
                          <option value="Home">Home</option>
                          <option value="Shop">Shop</option>
                          <option value="Office">Office</option>
                          <option value="Commercial">Commercial</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* DATE AND TIME */}
                <section>
                  <div className="mb-4">
                    <h2 className="font-extrabold text-slate-900">
                      Preferred Installation Schedule
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Choose a convenient date and time slot
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Preferred Date *</label>
                      <input
                        type="date"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split("T")[0]}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Preferred Time Slot *
                      </label>
                      <select
                        name="preferredSlot"
                        value={formData.preferredSlot}
                        onChange={handleInputChange}
                        required
                        className={inputClass}
                      >
                        <option value="">Select time slot</option>
                        <option value="Morning (9 AM - 12 PM)">
                          Morning (9 AM - 12 PM)
                        </option>
                        <option value="Afternoon (12 PM - 3 PM)">
                          Afternoon (12 PM - 3 PM)
                        </option>
                        <option value="Evening (3 PM - 6 PM)">
                          Evening (3 PM - 6 PM)
                        </option>
                      </select>
                    </div>
                  </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* ADDITIONAL MESSAGE */}
                <section>
                  <label className={labelClass}>
                    Additional Requirements
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Tell us about any special requirements..."
                    className={`${inputClass} resize-none`}
                  />
                </section>

                {/* PAYMENT INFORMATION */}
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm">
                      <CreditCard size={21} />
                    </div>

                    <div>
                      <h3 className="font-extrabold text-slate-900">
                        Secure Online Payment
                      </h3>
                      <p className="text-xs text-slate-500">
                        Payments are processed through Razorpay.
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Your final amount will be calculated using the actual
                    package or product prices and installation charges.
                  </p>

                  <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-amber-800">
                    <ShieldCheck size={14} />
                    Installation charge: ₹350 per camera
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
                    {error}
                  </div>
                )}

                {pendingBookingId ? (
                  <button
                    type="button"
                    onClick={handleRetryPayment}
                    disabled={paymentLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/15 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {paymentLoading ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        Retry Payment
                        <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading || paymentLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/15 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading || paymentLoading ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        {loading ? "Creating Booking..." : "Opening Payment..."}
                      </>
                    ) : (
                      <>
                        Continue to Payment
                        <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                )}

                <p className="text-center text-xs text-slate-400">
                  Your booking will be confirmed after successful payment
                  verification.
                </p>
              </form>
            </div>
          </div>

          {/* BOOKING SUMMARY */}
          <div className="lg:col-span-1">
            <div className="relative overflow-hidden rounded-[1.8rem] border border-white bg-white/90 p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl lg:sticky lg:top-6">
              <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-amber-200/30 blur-[65px]" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  <ShieldCheck size={13} />
                  Order Overview
                </div>

                <h2 className="mt-4 text-xl font-black text-slate-900">
                  Booking Summary
                </h2>

                {selectedPackage ? (
                  <div className="mt-5 rounded-2xl border border-slate-100 bg-[#faf9f6] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Selected Package
                    </p>

                    <h3 className="mt-2 font-extrabold text-slate-900">
                      {selectedPackage.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {selectedPackage.cameras} Cameras
                    </p>

                    <p className="mt-3 text-lg font-black text-slate-900">
                      ₹{Number(selectedPackage.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {quotationItems.length > 0 ? (
                      quotationItems.map((item, index) => (
                        <div
                          key={item.productId || item._id || index}
                          className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ₹{Number(item.price || 0).toLocaleString("en-IN")} ×{" "}
                              {item.quantity}
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-extrabold text-slate-900">
                            ₹
                            {(
                              Number(item.price || 0) *
                              Number(item.quantity || 0)
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No products selected.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-6 space-y-4 rounded-2xl bg-[#f8f7f3] p-4">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">
                      {selectedPackage ? "Package Price" : "Products Total"}
                    </span>
                    <span className="font-bold text-slate-900">
                      ₹{packageAmount.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">
                      Installation ({cameraCount} cameras × ₹350)
                    </span>
                    <span className="font-bold text-slate-900">
                      ₹{estimatedInstallation.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-extrabold text-slate-800">
                        Final Estimated Amount
                      </span>
                      <span className="text-xl font-black text-amber-700">
                        ₹{estimatedPayable.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-400">
                  Includes product/package price and installation charges.
                  Final amount is confirmed by SecureCam's server before payment.
                </p>

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/80 p-4">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  <p className="text-xs leading-5 text-emerald-800">
                    Your payment is handled securely by Razorpay. Your payment
                    details are not stored on SecureCam.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOGIN / SIGNUP MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 px-4 py-8 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md overflow-hidden rounded-[1.8rem] border border-white/70 bg-[#fffefa] p-7 shadow-2xl"
          >
            <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-amber-200/30 blur-[65px]" />

            <button
              type="button"
              onClick={() => {
                setShowAuthModal(false);
                setAuthError("");
              }}
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
            >
              <X size={18} />
            </button>

            <div className="relative">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <User size={27} />
              </div>

              <h2 className="text-center text-2xl font-black text-slate-900">
                {authMode === "login"
                  ? "Welcome Back!"
                  : "Create Your Account"}
              </h2>

              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                {authMode === "login"
                  ? "Login to continue with your booking and payment."
                  : "Create an account to continue with your booking."}
              </p>

              <form onSubmit={handleAuthSubmit} className="mt-7 space-y-4">
                {authMode === "signup" && (
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      readOnly
                      className={`${inputClass} bg-slate-50`}
                    />
                  </div>
                )}

                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Password</label>
                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Enter your password"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                {authError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading || loading || paymentLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/15 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300 disabled:opacity-60"
                >
                  {authLoading || loading || paymentLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Please wait...
                    </>
                  ) : authMode === "login" ? (
                    "Login and Continue"
                  ) : (
                    "Create Account and Continue"
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-sm text-slate-500">
                {authMode === "login" ? (
                  <>
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("signup");
                        setAuthError("");
                      }}
                      className="font-extrabold text-amber-700 hover:text-amber-800 hover:underline"
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setAuthError("");
                      }}
                      className="font-extrabold text-amber-700 hover:text-amber-800 hover:underline"
                    >
                      Login
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default BookingFormRequest;
