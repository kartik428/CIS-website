
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Phone,
  User,
  MessageSquare,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  X,
  Mail
} from "lucide-react";
import api from "../lib/api";

const STATUSES = [
  "new",
  "contacted",
  "in_progress",
  "converted",
  "closed"
];

const statusColors = {
  new: "bg-blue-100 text-blue-700",
  contacted: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-purple-100 text-purple-700",
  converted: "bg-green-100 text-green-700",
  closed: "bg-slate-100 text-slate-700"
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const Enquiry = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const getHeaders = () => {
    const token = localStorage.getItem("adminToken");

    return {
      Authorization: `Bearer ${token}`
    };
  };

  // Fetch enquiries
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/enquiries", {
        headers: getHeaders()
      });

      setEnquiries(response.data.enquiries || []);
    } catch (err) {
      console.error("Fetch enquiries error:", err.response?.data || err);

      setError(
        err.response?.data?.message || "Unable to load enquiries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Update enquiry status
  const updateStatus = async (enquiryId, status) => {
    try {
      setUpdatingId(enquiryId);

      const response = await api.patch(
        `/enquiries/${enquiryId}/status`,
        { status },
        { headers: getHeaders() }
      );

      const updatedEnquiry = response.data.enquiry;

      setEnquiries((previous) =>
        previous.map((enquiry) =>
          enquiry._id === enquiryId
            ? { ...enquiry, ...(updatedEnquiry || { status }) }
            : enquiry
        )
      );

      if (selectedEnquiry?._id === enquiryId) {
        setSelectedEnquiry((previous) => ({
          ...previous,
          ...(updatedEnquiry || { status })
        }));
      }
    } catch (err) {
      console.error("Update enquiry error:", err.response?.data || err);

      alert(
        err.response?.data?.message || "Could not update enquiry status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filter
  const filteredEnquiries = enquiries.filter((enquiry) => {
    const searchText = [
      enquiry.enquiryId,
      enquiry.fullName,
      enquiry.name,
      enquiry.phone,
      enquiry.phoneNumber,
      enquiry.service,
      enquiry.requiredService,
      enquiry.requirement,
      enquiry.message
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || enquiry.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: enquiries.length,
    new: enquiries.filter((e) => e.status === "new").length,
    contacted: enquiries.filter((e) => e.status === "contacted").length,
    converted: enquiries.filter((e) => e.status === "converted").length
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Enquiries
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage customer enquiries and quote requests.
            </p>
          </div>

          <button
            onClick={fetchEnquiries}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Enquiries", value: counts.total },
            { label: "New Enquiries", value: counts.new },
            { label: "Contacted", value: counts.contacted },
            { label: "Converted", value: counts.converted }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search and filter */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search name, phone, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Enquiry list */}
        {filteredEnquiries.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
            <ClipboardList
              size={42}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-800">
              No enquiries found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Customer enquiries will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredEnquiries.map((enquiry) => (
              <div
                key={enquiry._id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {/* Enquiry heading */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-400">
                      Enquiry ID
                    </p>

                    <h3 className="mt-1 font-bold text-slate-900">
                      {enquiry.enquiryId || enquiry._id}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Received: {formatDate(enquiry.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusColors[enquiry.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {formatStatus(enquiry.status || "new")}
                  </span>
                </div>

                {/* Enquiry details */}
                <div className="grid gap-6 p-5 lg:grid-cols-3">

                  {/* Customer details */}
                  <div>
                    <h4 className="mb-4 text-sm font-semibold text-slate-900">
                      Customer Details
                    </h4>

                    <p className="flex items-center gap-2 font-medium text-slate-800">
                      <User size={16} className="text-slate-400" />
                      {enquiry.fullName || enquiry.name || "Customer"}
                    </p>

                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                      <Phone size={15} />
                      {enquiry.phone || enquiry.phoneNumber || "Not available"}
                    </p>

                    {enquiry.email && (
                      <p className="mt-2 flex items-center gap-2 break-all text-sm text-slate-500">
                        <Mail size={15} />
                        {enquiry.email}
                      </p>
                    )}
                  </div>

                  {/* Service details */}
                  <div>
                    <h4 className="mb-4 text-sm font-semibold text-slate-900">
                      Required Service
                    </h4>

                    <p className="text-sm font-medium text-slate-800">
                      {enquiry.service || enquiry.requiredService || "Not specified"}
                    </p>

                    <p className="mt-3 text-sm text-slate-500">
                      {enquiry.subject || "Customer enquiry"}
                    </p>
                  </div>

                  {/* Requirement */}
                  <div>
                    <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <MessageSquare size={16} />
                      Customer Requirement
                    </h4>

                    <p className="line-clamp-4 whitespace-pre-wrap text-sm text-slate-600">
                      {enquiry.requirement || enquiry.message || "No requirement provided."}
                    </p>

                    <button
                      onClick={() => setSelectedEnquiry(enquiry)}
                      className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      View full details
                    </button>
                  </div>
                </div>

                {/* Status update */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 p-4">
                  <span className="text-sm font-medium text-slate-600">
                    Update Enquiry Status
                  </span>

                  <div className="relative">
                    <select
                      value={enquiry.status || "new"}
                      disabled={updatingId === enquiry._id}
                      onChange={(e) =>
                        updateStatus(enquiry._id, e.target.value)
                      }
                      className="min-w-48 appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full enquiry details modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Enquiry Details
              </h2>

              <button
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-slate-400">Customer Name</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedEnquiry.fullName || selectedEnquiry.name || "Customer"}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Phone Number</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedEnquiry.phone || selectedEnquiry.phoneNumber || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Required Service</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedEnquiry.service || selectedEnquiry.requiredService || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Requirement</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-700">
                  {selectedEnquiry.requirement || selectedEnquiry.message || "No requirement provided."}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Received Date</p>
                <p className="mt-1 font-medium text-slate-800">
                  {formatDate(selectedEnquiry.createdAt)}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedEnquiry(null)}
              className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Enquiry;
