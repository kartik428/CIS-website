import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Phone,
  User,
  MessageSquare,
  ChevronDown,
  ClipboardList,
  X,
  Mail,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
} from "lucide-react";
import api from "../lib/api";

const STATUSES = [
  "new",
  "contacted",
  "in_progress",
  "converted",
  "closed",
];

const statusColors = {
  new: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  contacted: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  in_progress: "bg-purple-50 text-purple-700 ring-1 ring-purple-200",
  converted: "bg-green-50 text-green-700 ring-1 ring-green-200",
  closed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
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
      Authorization: `Bearer ${token}`,
    };
  };

  // Fetch enquiries
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/enquiries", {
        headers: getHeaders(),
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
          ...(updatedEnquiry || { status }),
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
      enquiry.message,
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
    converted: enquiries.filter((e) => e.status === "converted").length,
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#f8f8f7]">
        <RefreshCw className="animate-spin text-slate-500" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-600">Enquiries</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Enquiries
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage customer enquiries and quote requests.
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "Total Enquiries",
            value: counts.total,
            icon: ClipboardList,
            iconBg: "bg-slate-100",
            iconColor: "text-slate-600",
          },
          {
            label: "New Enquiries",
            value: counts.new,
            icon: FileText,
            iconBg: "bg-amber-50",
            iconColor: "text-amber-600",
          },
          {
            label: "Contacted",
            value: counts.contacted,
            icon: Phone,
            iconBg: "bg-orange-50",
            iconColor: "text-orange-600",
          },
          {
            label: "Converted",
            value: counts.converted,
            icon: CheckCircle2,
            iconBg: "bg-green-50",
            iconColor: "text-green-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <div className={`rounded-xl p-2.5 ${item.iconBg}`}>
                  <Icon size={19} className={item.iconColor} />
                </div>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-slate-900">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search name, phone, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full min-w-48 appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            >
              <option value="all">All Statuses</option>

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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredEnquiries.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {enquiries.length}
            </span>{" "}
            enquiries
          </p>

          {(search || filterStatus !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setFilterStatus("all");
              }}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Enquiry List */}
      {filteredEnquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
            <ClipboardList size={27} className="text-slate-400" />
          </div>

          <h3 className="font-semibold text-slate-800">
            No enquiries found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Customer enquiries will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEnquiries.map((enquiry) => (
            <div
              key={enquiry._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* Enquiry Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                    <MessageSquare size={20} className="text-amber-600" />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Enquiry ID
                    </p>

                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                      {enquiry.enquiryId || enquiry._id}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays size={13} />
                      Received: {formatDate(enquiry.createdAt)}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    statusColors[enquiry.status] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {formatStatus(enquiry.status || "new")}
                </span>
              </div>

              {/* Enquiry Details */}
              <div className="grid gap-6 p-5 lg:grid-cols-3">
                {/* Customer Details */}
                <div>
                  <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Customer Details
                  </h4>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-slate-100 p-2">
                      <User size={16} className="text-slate-600" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        {enquiry.fullName || enquiry.name || "Customer"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="rounded-lg bg-slate-100 p-2">
                      <Phone size={15} className="text-slate-600" />
                    </div>

                    <p className="text-sm text-slate-600">
                      {enquiry.phone ||
                        enquiry.phoneNumber ||
                        "Not available"}
                    </p>
                  </div>

                  {enquiry.email && (
                    <div className="mt-3 flex items-start gap-3">
                      <div className="rounded-lg bg-slate-100 p-2">
                        <Mail size={15} className="text-slate-600" />
                      </div>

                      <p className="break-all text-sm text-slate-600">
                        {enquiry.email}
                      </p>
                    </div>
                  )}
                </div>

                {/* Service Details */}
                <div>
                  <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Required Service
                  </h4>

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-amber-50 p-2">
                      <ClipboardList
                        size={16}
                        className="text-amber-600"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {enquiry.service ||
                          enquiry.requiredService ||
                          "Not specified"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {enquiry.subject || "Customer enquiry"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Requirement */}
                <div>
                  <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <MessageSquare size={15} />
                    Customer Requirement
                  </h4>

                  <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {enquiry.requirement ||
                      enquiry.message ||
                      "No requirement provided."}
                  </p>

                  <button
                    onClick={() => setSelectedEnquiry(enquiry)}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 transition hover:text-amber-800"
                  >
                    View full details
                    <ChevronDown size={15} className="-rotate-90" />
                  </button>
                </div>
              </div>

              {/* Status Update */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Clock size={16} className="text-slate-400" />
                  Update Enquiry Status
                </div>

                <div className="relative">
                  <select
                    value={enquiry.status || "new"}
                    disabled={updatingId === enquiry._id}
                    onChange={(e) =>
                      updateStatus(enquiry._id, e.target.value)
                    }
                    className="min-w-48 appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100 disabled:opacity-50"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>

                  {updatingId === enquiry._id ? (
                    <RefreshCw
                      size={15}
                      className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400"
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Enquiry Details Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-2.5">
                  <MessageSquare size={19} className="text-amber-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Enquiry Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedEnquiry.enquiryId || selectedEnquiry._id}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-6 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Customer Name
                </p>
                <p className="mt-1.5 font-semibold text-slate-800">
                  {selectedEnquiry.fullName ||
                    selectedEnquiry.name ||
                    "Customer"}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Phone Number
                  </p>
                  <p className="mt-1.5 font-medium text-slate-800">
                    {selectedEnquiry.phone ||
                      selectedEnquiry.phoneNumber ||
                      "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </p>
                  <p className="mt-1.5 break-all font-medium text-slate-800">
                    {selectedEnquiry.email || "Not available"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Required Service
                </p>
                <p className="mt-1.5 font-medium text-slate-800">
                  {selectedEnquiry.service ||
                    selectedEnquiry.requiredService ||
                    "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Subject
                </p>
                <p className="mt-1.5 font-medium text-slate-800">
                  {selectedEnquiry.subject || "Customer enquiry"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Requirement
                </p>
                <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="whitespace-pre-wrap leading-6 text-slate-700">
                    {selectedEnquiry.requirement ||
                      selectedEnquiry.message ||
                      "No requirement provided."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Received Date
                  </p>
                  <p className="mt-1.5 font-medium text-slate-800">
                    {formatDate(selectedEnquiry.createdAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    statusColors[selectedEnquiry.status] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {formatStatus(selectedEnquiry.status || "new")}
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 bg-slate-50 p-5">
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Enquiry;