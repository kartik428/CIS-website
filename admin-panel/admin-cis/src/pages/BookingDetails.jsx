
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Camera,
  MessageSquare,
  Package,
  IndianRupee,
  CreditCard,
  Hash,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "@/lib/api";

const statusColors = {
  new: "bg-slate-100 text-slate-700",
  contact_pending: "bg-amber-50 text-amber-700",
  contacted: "bg-purple-50 text-purple-700",
  confirmed: "bg-green-50 text-green-700",
  assigned: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-orange-50 text-orange-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
      <Icon size={16} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  </div>
);

const Section = ({ icon: Icon, title, children }) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
      <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
        <Icon size={17} />
      </div>

      <h2 className="text-sm font-bold text-slate-800">{title}</h2>
    </div>

    <div className="p-5">{children}</div>
  </section>
);

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("adminToken");

        const response = await api.get(`/bookings/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setBooking(response.data.booking || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load booking details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#f8f8f7]">
        <div className="text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-amber-600"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading booking details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7">
        <button
          onClick={() => navigate("/dashboard/bookings")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Bookings
        </button>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={28} className="mx-auto text-red-500" />
          <p className="mt-3 text-sm font-semibold text-red-700">
            {error || "Booking not found."}
          </p>
        </div>
      </div>
    );
  }

  const customer = booking.customer || {};
  const quotation = booking.quotation || {};
  const installation = booking.installation || {};
  const packageDetails = booking.package || {};
  const items = quotation.items || [];

  const customerName = customer.name || booking.customerName;
  const customerEmail = customer.email || booking.customerEmail;
  const customerPhone = customer.phone || booking.customerPhone;

  const total =
    Number(quotation.estimatedTotal || 0) +
    Number(installation.charges || 0);

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">

      {/* Header */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/dashboard/bookings")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Bookings
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
              <span>Operations</span>
              <span>/</span>
              <button
                onClick={() => navigate("/dashboard/bookings")}
                className="hover:text-slate-700"
              >
                Bookings
              </button>
              <span>/</span>
              <span className="text-slate-600">Booking Details</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Booking Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Complete customer and installation booking information.
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
              statusColors[booking.status] ||
              "bg-slate-100 text-slate-700"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {formatStatus(booking.status)}
          </span>
        </div>
      </div>

      {/* Booking Reference */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Booking Reference
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {booking.bookingId || booking._id}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Created on {formatDateTime(booking.createdAt)}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Hash size={15} />
            Record ID: {booking._id}
          </div>
        </div>
      </div>

      {/* Customer and Address */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Section icon={UserRound} title="Customer Information">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={UserRound}
              label="Customer Name"
              value={customerName}
            />

            <InfoItem
              icon={Phone}
              label="Phone Number"
              value={customerPhone}
            />

            <InfoItem
              icon={Mail}
              label="Email Address"
              value={customerEmail}
            />

            <InfoItem
              icon={Hash}
              label="Customer ID"
              value={customer._id}
            />
          </div>
        </Section>

        <Section icon={MapPin} title="Installation Address">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={MapPin}
              label="Street / Area"
              value={booking.serviceAddress}
            />

            <InfoItem
              icon={MapPin}
              label="City"
              value={booking.city}
            />

            <InfoItem
              icon={MapPin}
              label="State"
              value={booking.state}
            />

            <InfoItem
              icon={Hash}
              label="Pincode"
              value={booking.pincode}
            />
          </div>
        </Section>
      </div>

      {/* Booking and Installation */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Section icon={CalendarDays} title="Booking Schedule">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={CalendarDays}
              label="Preferred Installation Date"
              value={formatDate(booking.preferredDate)}
            />

            <InfoItem
              icon={Clock}
              label="Preferred Time Slot"
              value={booking.preferredSlot}
            />

            <InfoItem
              icon={CalendarDays}
              label="Booking Created"
              value={formatDateTime(booking.createdAt)}
            />

            <InfoItem
              icon={RefreshCw}
              label="Last Updated"
              value={formatDateTime(booking.updatedAt)}
            />
          </div>
        </Section>

        <Section icon={Camera} title="Installation Information">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={Camera}
              label="Installation Type"
              value={booking.installationType}
            />

            <InfoItem
              icon={Camera}
              label="Camera Count"
              value={installation.cameraCount}
            />

            <InfoItem
              icon={IndianRupee}
              label="Installation Charges"
              value={formatCurrency(installation.charges)}
            />

            <InfoItem
              icon={Package}
              label="Booking Type"
              value={
                packageDetails.packageId
                  ? "Package Booking"
                  : "Custom Quotation"
              }
            />
          </div>
        </Section>
      </div>

      {/* Customer Message */}
      <Section icon={MessageSquare} title="Customer Message">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
            {booking.message || "No additional message provided by customer."}
          </p>
        </div>
      </Section>

      {/* Package Details */}
      {packageDetails.packageId && (
        <Section icon={Package} title="Selected Package">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <InfoItem
              icon={Package}
              label="Package Name"
              value={packageDetails.name}
            />

            <InfoItem
              icon={IndianRupee}
              label="Package Price"
              value={formatCurrency(packageDetails.price)}
            />

            <InfoItem
              icon={Camera}
              label="Package Cameras"
              value={packageDetails.cameras}
            />
          </div>
        </Section>
      )}

      {/* Quotation Products */}
      <Section icon={FileText} title="Quotation & Products">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">
            No individual products found in this quotation.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-3 py-3 font-bold">Product</th>
                  <th className="px-3 py-3 font-bold">Category</th>
                  <th className="px-3 py-3 font-bold">Quantity</th>
                  <th className="px-3 py-3 font-bold">Unit Price</th>
                  <th className="px-3 py-3 text-right font-bold">Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item, index) => (
                  <tr
                    key={item._id || item.productId || index}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-3 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.name || "Product"}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        ID: {item.productId || "N/A"}
                      </p>
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-500">
                      {item.category || "N/A"}
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-600">
                      {item.quantity || 0} {item.unit || ""}
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-600">
                      {formatCurrency(item.price)}
                    </td>

                    <td className="px-3 py-4 text-right text-sm font-bold text-slate-800">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Quotation Summary */}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="ml-auto max-w-sm space-y-3">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">Products Total</span>
              <span className="font-semibold text-slate-800">
                {formatCurrency(quotation.estimatedTotal)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">Installation Charges</span>
              <span className="font-semibold text-slate-800">
                {formatCurrency(installation.charges)}
              </span>
            </div>

            <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
              <span className="text-sm font-bold text-slate-800">
                Total Estimated Amount
              </span>

              <span className="text-lg font-bold text-slate-900">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* Payment and Status */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Section icon={CreditCard} title="Payment Information">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={CreditCard}
              label="Payment Status"
              value={formatStatus(booking.paymentStatus)}
            />

            <InfoItem
              icon={IndianRupee}
              label="Estimated Amount"
              value={formatCurrency(total)}
            />
          </div>
        </Section>

        <Section icon={CheckCircle2} title="Booking Status">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <InfoItem
              icon={CheckCircle2}
              label="Current Status"
              value={formatStatus(booking.status)}
            />

            <InfoItem
              icon={FileText}
              label="Admin Note"
              value={booking.adminNote || "No admin note added"}
            />
          </div>
        </Section>
      </div>
    </div>
  );
};

export default BookingDetails;
