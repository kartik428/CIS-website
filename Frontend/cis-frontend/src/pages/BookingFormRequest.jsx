
import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Loader2,
  X,
  User,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  getCartItems,
  getCartKey,
  clearCart,
} from "../utils/cart";

const API_URL = import.meta.env.VITE_API_URL;

function BookingFormRequest() {
  const location = useLocation();

  const selectedPackage = location.state?.selectedPackage;

  const quotationItems =
    location.state?.quotation?.items ||
    JSON.parse(localStorage.getItem("quotationItems") || "[]");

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
    installationType: "",
    preferredDate: "",
    preferredSlot: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [error, setError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (!submitted) return;

    const timer = setTimeout(() => {
      navigate("/my-bookings");
    }, 4500);

    return () => clearTimeout(timer);
  }, [submitted, navigate]);

  // Opening the authentication popup does NOT create a booking.
  // The booking details stay safely in formData while the customer authenticates.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || authLoading) return;

    setError("");
    setAuthError("");

    const token = localStorage.getItem("userToken");

    if (token) {
      // Already logged in: directly submit booking
      await submitBookingAfterAuth(token);
    } else {
      // Not logged in: ask customer to log in
      setAuthEmail(formData.email.trim());
      setAuthMode("login");
      setShowAuthModal(true);
    }
  };

  // This function is called only after the customer login/signup succeeds.
  const submitBookingAfterAuth = async (token) => {
    setLoading(true);
    setError("");

    try {
      const bookingPayload = {
        customerName: formData.name.trim(),
        customerEmail: formData.email.trim(),
        customerPhone: formData.phone.trim(),
        serviceAddress: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        preferredDate: formData.preferredDate || null,
        preferredSlot: formData.preferredSlot,
        quotation: {
          items: quotationItems.map((item) => ({
            productId: item.productId,
            name: item.name,
            category: item.category || "",
            unit: item.unit || "",
            price: Number(item.price),
            quantity: Number(item.quantity),
            subtotal: Number(item.price) * Number(item.quantity),
          })),

          estimatedTotal,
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

      // Customer token only. Never use the admin token for customer bookings.
      const response = await axios.post(
        `${API_URL}/bookings`,
        bookingPayload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const savedBooking = response.data.booking || response.data;
      setBookingId(savedBooking.bookingId || "");
      setShowAuthModal(false);
      setSubmitted(true);
      const cartKey = location.state?.quotation?.cartKey || getCartKey();

      clearCart(cartKey);
    } catch (err) {
      console.error(
        "Booking submission error:",
        err.response?.data || err.message
      );
      setAuthError(
        err.response?.data?.message ||
        "You are signed in, but we couldn't submit your booking. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Expected auth API response: { success: true, token: "..." }.
  // Adjust the endpoint/response field names if your backend uses different names.
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (authLoading || loading) return;

    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint = authMode === "signup" ? "/user-auth/signup" : "/user-auth/login";
      const authPayload =
        authMode === "signup"
          ? {
            name: formData.name.trim(),
            email: authEmail.trim(),
            password: authPassword,
          }
          : {
            email: authEmail.trim(),
            password: authPassword,
          };

      const authResponse = await axios.post(
        `${API_URL}${endpoint}`,
        authPayload
      );

      const token =
        authResponse.data.token || authResponse.data.accessToken;

      if (!token) {
        throw new Error(
          authResponse.data.message || "Customer token not received."
        );
      }

      localStorage.setItem("userToken", token);
      window.dispatchEvent(new Event("userLogin"));
      await submitBookingAfterAuth(token);
    } catch (err) {
      console.error(
        "Booking submission error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        // Token expired or invalid
        localStorage.removeItem("userToken");

        setAuthEmail(formData.email.trim());
        setAuthMode("login");
        setShowAuthModal(true);

        setAuthError("Your session has expired. Please login again.");
      } else {
        setAuthError(
          err.response?.data?.message ||
          "Unable to submit booking. Please try again."
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };


  // Success Screen
  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg"
        >
          {/* Animated Circle */}
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            <motion.svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full"
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#dcfce7"
                strokeWidth="6"
              />

              <motion.circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#16a34a"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="276.46"
                initial={{ strokeDashoffset: 276.46 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                transform="rotate(-90 50 50)"
              />
            </motion.svg>

            {/* Animated Tick */}
            <motion.svg
              viewBox="0 0 52 52"
              className="h-12 w-12"
            >
              <motion.path
                d="M14 27 L23 36 L39 17"
                fill="none"
                stroke="#16a34a"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  delay: 1.5,
                  duration: 0.6,
                  ease: "easeOut",
                }}
              />
            </motion.svg>
          </div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2, duration: 0.5 }}
          >
            <h1 className="mt-6 text-2xl font-bold text-slate-900">
              Booking Submitted Successfully!
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Thank you for choosing SecureCam. Your booking
              request has been received. Our team will contact
              you shortly.
            </p>

            {bookingId && (
              <div className="mt-5 rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase text-blue-600">
                  Booking ID
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {bookingId}
                </p>
              </div>
            )}

            {selectedPackage && (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Selected Package
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {selectedPackage.name}
                </p>
              </div>
            )}

            <p className="mt-6 text-sm font-medium text-slate-400">
              Redirecting you to My Bookings...
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">

        {/* Back Navigation */}
        <Link
          to="/quotation-cart"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to quotation cart
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
            Final Step
          </span>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Booking Details
          </h1>

          <p className="mt-3 leading-6 text-slate-500">
            Please provide your details so our team can
            understand your requirements and contact you.
          </p>
        </div>

        {/* Selected Package */}
        {selectedPackage && (
          <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Your Selected Package
            </p>

            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {selectedPackage.name}
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {selectedPackage.description}
            </p>
          </div>
        )}

        {/* Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >

          {/* Personal Details */}
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Let us know how to reach you.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name *
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Mobile Number *
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter 10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

          </div>

          {/* Installation Details */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-lg font-bold text-slate-900">
              Installation Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tell us where and what type of installation you need.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Installation Address *
            </label>

            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="House number, street, area, landmark..."
              rows={3}
              required
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                City *
              </label>

              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter your city"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                State *
              </label>

              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter your state"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Pincode *
              </label>

              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6-digit pincode"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Installation Type *
              </label>

              <select
                name="installationType"
                value={formData.installationType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select installation type</option>
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Shop">Shop</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Other">Other</option>
              </select>
            </div>

          </div>

          {/* Preferred Date and Slot */}
          <div className="grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Preferred Installation Date
              </label>

              <input
                type="date"
                name="preferredDate"
                value={formData.preferredDate}
                onChange={handleChange}
                min={new Date().toLocaleDateString("en-CA")}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Preferred Time Slot *
              </label>

              <select
                name="preferredSlot"
                value={formData.preferredSlot}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select Preferred Slot</option>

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

          {/* Additional Requirements */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Additional Requirements
            </label>

            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us about your property, camera placement, or any special requirements..."
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Free Booking Notice */}
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-800">
              Free Booking Request – No Payment Required
            </p>

            <p className="mt-1 text-sm leading-5 text-green-700">
              Submitting this form is completely free. Our team
              will contact you to discuss your requirements and
              final pricing.
            </p>
          </div>

          {/* API Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || authLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Confirm Booking Details
            <ArrowRight size={18} />
          </button>

          <p className="text-center text-xs text-slate-400">
            Your information will be used to contact you about this request.
          </p>

        </form>

        {/* Customer Login / Signup Modal */}
        {showAuthModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !authLoading && !loading) {
                setShowAuthModal(false);
                setAuthError("");
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="customer-auth-title"
              className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setAuthError("");
                }}
                disabled={authLoading || loading}
                aria-label="Close authentication popup"
                className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>

              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <User size={26} />
                </div>
                <h2 id="customer-auth-title" className="text-2xl font-bold text-slate-900">
                  {authMode === "login" ? "Welcome Back!" : "Create Your Account"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {authMode === "login"
                    ? "Login to confirm your booking request."
                    : "Create an account to continue with your booking."}
                </p>
              </div>

              <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => { setAuthMode("login"); setAuthError(""); }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${authMode === "login" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("signup"); setAuthError(""); }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${authMode === "signup" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === "signup" && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      readOnly
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-600 outline-none"
                    />
                    <p className="mt-1 text-xs text-slate-400">Using the name entered in your booking details.</p>
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="Enter your email address"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="auth-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                  <input
                    id="auth-password"
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    autoComplete={authMode === "login" ? "current-password" : "new-password"}
                    minLength={8}
                    placeholder="Enter password (minimum 8 characters)"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {authError && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {authLoading || loading ? (
                    <><Loader2 size={19} className="animate-spin" /> Please wait...</>
                  ) : (
                    <>{authMode === "login" ? "Login & Confirm Booking" : "Create Account & Confirm Booking"}<ArrowRight size={18} /></>
                  )}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-500">
                {authMode === "login" ? "New customer?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setAuthError(""); }}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {authMode === "login" ? "Create an account" : "Login"}
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingFormRequest;
