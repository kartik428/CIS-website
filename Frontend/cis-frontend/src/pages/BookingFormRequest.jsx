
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

    if (routeItems?.length) {
      return routeItems;
    }

    try {
      return JSON.parse(
        localStorage.getItem("quotationItems") || "[]"
      );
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

  // Keep quotation items updated if the cart changes.
  useEffect(() => {
    const updateCart = () => {
      if (location.state?.quotation?.items?.length) return;

      setQuotationItems(getCartItems() || []);
    };

    window.addEventListener("cartUpdated", updateCart);

    return () => {
      window.removeEventListener("cartUpdated", updateCart);
    };
  }, [location.state]);

  // Redirect after verified payment.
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

  // Create a booking and then start payment.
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

      // Start payment for the newly created booking.
      await startPayment(savedBooking._id, token);
    } catch (err) {
      console.error(
        "Booking creation error:",
        err.response?.data || err
      );

      setAuthError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create booking. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Create Razorpay order and open checkout.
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
        throw new Error(
          "Unable to load Razorpay checkout. Please try again."
        );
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
          color: "#2563eb",
        },

        handler: async (paymentResponse) => {
          setPaymentLoading(true);
          setError("");

          try {
            const verifyResponse = await axios.post(
              `${API_URL}/payments/verify`,
              {
                bookingId: id,
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,
                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,
                razorpay_signature:
                  paymentResponse.razorpay_signature,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (!verifyResponse.data.success) {
              throw new Error(
                verifyResponse.data.message ||
                  "Payment verification failed."
              );
            }

            setBookingId(
              verifyResponse.data.bookingId || bookingId
            );

            setPendingBookingId("");
            setShowAuthModal(false);

            // Clear cart only after backend verification succeeds.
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
          response.error?.description ||
            "Payment failed. Please try again."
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

  // Login or signup before booking.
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

      const token =
        response.data.token || response.data.accessToken;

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
    : 0;

  const estimatedInstallation = selectedPackage
    ? cameraCount * INSTALLATION_RATE
    : 0;

  const estimatedPayable =
    packageAmount + estimatedInstallation;

  // SUCCESS SCREEN
  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-lg sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle
              size={42}
              className="text-green-600"
            />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">
            Payment Successful!
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your payment has been verified successfully.
            Thank you for choosing SecureCam. Our team will
            contact you regarding your installation.
          </p>

          {bookingId && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Your Booking ID
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {bookingId}
              </p>
            </div>
          )}

          <p className="mt-6 text-sm text-slate-500">
            Redirecting to My Bookings...
          </p>

          <Link
            to="/my-bookings"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            View My Bookings
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* BOOKING FORM */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-8">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <ShieldCheck size={25} />
                </div>

                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  Book Your CCTV Installation
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Enter your details and choose your preferred
                  installation date. Complete your payment securely
                  to confirm your booking.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* CUSTOMER DETAILS */}
                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Customer Details
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your email address"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* SERVICE ADDRESS */}
                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Installation Address
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Complete Address *
                      </label>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        placeholder="House number, street, landmark..."
                        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          City *
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          required
                          placeholder="City"
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          State *
                        </label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          required
                          placeholder="State"
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          required
                          pattern="[0-9]{6}"
                          maxLength={6}
                          placeholder="6-digit pincode"
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Installation Type *
                        </label>
                        <select
                          name="installationType"
                          value={formData.installationType}
                          onChange={handleInputChange}
                          required
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                </div>

                <div className="border-t border-slate-100" />

                {/* DATE AND TIME */}
                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Preferred Installation Schedule
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split("T")[0]}
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Preferred Time Slot *
                      </label>
                      <select
                        name="preferredSlot"
                        value={formData.preferredSlot}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                </div>

                <div className="border-t border-slate-100" />

                {/* ADDITIONAL MESSAGE */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Additional Requirements
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Tell us about any special requirements..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* PAYMENT INFORMATION */}
                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600">
                      <CreditCard size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Secure Online Payment
                      </h3>
                      <p className="text-xs text-slate-600">
                        Payments are processed through Razorpay.
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-blue-800">
                    Your final amount will be calculated using
                    the actual package or product prices and
                    installation charges.
                  </p>

                  <p className="mt-2 text-xs text-blue-700">
                    Installation charge: ₹350 per camera.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* RETRY OR SUBMIT */}
                {pendingBookingId ? (
                  <button
                    type="button"
                    onClick={handleRetryPayment}
                    disabled={paymentLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {paymentLoading ? (
                      <>
                        <Loader2
                          size={19}
                          className="animate-spin"
                        />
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
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading || paymentLoading ? (
                      <>
                        <Loader2
                          size={19}
                          className="animate-spin"
                        />
                        {loading
                          ? "Creating Booking..."
                          : "Opening Payment..."}
                      </>
                    ) : (
                      <>
                        Continue to Payment
                        <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                )}

                <p className="text-center text-xs text-slate-500">
                  Your booking will be confirmed after successful
                  payment verification.
                </p>
              </form>
            </div>
          </div>

          {/* BOOKING SUMMARY */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Booking Summary
              </h2>

              {selectedPackage ? (
                <div className="mt-5 rounded-xl border border-slate-100 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Selected Package
                  </p>

                  <h3 className="mt-2 font-bold text-slate-900">
                    {selectedPackage.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedPackage.cameras} Cameras
                  </p>

                  <p className="mt-3 text-lg font-bold text-slate-900">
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
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            ₹{Number(item.price || 0).toLocaleString("en-IN")} ×{" "}
                            {item.quantity}
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-sm font-bold text-slate-900">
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

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">
                    {selectedPackage ? "Package Price" : "Products Total"}
                  </span>
                  <span className="font-semibold text-slate-900">
                    ₹{packageAmount.toLocaleString("en-IN")}
                  </span>
                </div>

                {selectedPackage && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Installation ({cameraCount} cameras)
                    </span>
                    <span className="font-semibold text-slate-900">
                      ₹{estimatedInstallation.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <div className="flex justify-between border-t border-slate-100 pt-4">
                  <span className="font-bold text-slate-900">
                    Estimated Total
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    ₹{estimatedPayable.toLocaleString("en-IN")}
                  </span>
                </div>

                {!selectedPackage && (
                  <p className="text-xs leading-5 text-slate-500">
                    Custom quotation installation charges are
                    calculated by the server based on the number
                    of camera products in your quotation.
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-green-600"
                />
                <p className="text-xs leading-5 text-green-800">
                  Your payment is handled securely by Razorpay.
                  Your payment details are not stored on SecureCam.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOGIN / SIGNUP MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => {
                setShowAuthModal(false);
                setAuthError("");
              }}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={20} />
            </button>

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <User size={27} />
            </div>

            <h2 className="text-center text-2xl font-bold text-slate-900">
              {authMode === "login"
                ? "Welcome Back!"
                : "Create Your Account"}
            </h2>

            <p className="mt-2 text-center text-sm text-slate-500">
              {authMode === "login"
                ? "Login to continue with your booking and payment."
                : "Create an account to continue with your booking."}
            </p>

            <form
              onSubmit={handleAuthSubmit}
              className="mt-7 space-y-4"
            >
              {authMode === "signup" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-600 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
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
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {authError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || loading || paymentLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {authLoading || loading || paymentLoading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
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
                    className="font-semibold text-blue-600 hover:underline"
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
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default BookingFormRequest;
