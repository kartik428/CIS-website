
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  BriefcaseBusiness,
  HeartPulse,
  Wallet,
  Ban,
  Loader2,
  MessageSquare,
} from "lucide-react";

import api from "@/lib/api";

const LEAVE_TYPES = [
  { value: "casual", label: "Casual Leave", icon: BriefcaseBusiness },
  { value: "sick", label: "Sick Leave", icon: HeartPulse },
  { value: "paid", label: "Paid Leave", icon: Wallet },
  { value: "unpaid", label: "Unpaid Leave", icon: Ban },
];

const INITIAL_FORM = {
  leaveType: "casual",
  fromDate: "",
  toDate: "",
  reason: "",
};

const getList = (data) => {
  if (Array.isArray(data)) return data;

  return (
    data?.leaves ||
    data?.requests ||
    data?.data?.leaves ||
    data?.data?.requests ||
    []
  );
};

const getBalance = (data) =>
  data?.balance ||
  data?.leaveBalance ||
  data?.data?.balance ||
  data?.data?.leaveBalance ||
  data?.data ||
  {};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return styles[status] || styles.pending;
};

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentYear = new Date().getFullYear();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [leavesResponse, balanceResponse] = await Promise.all([
        api.get("/admin/leaves/my-leaves"),
        api.get("/admin/leaves/my-balance"),
      ]);

      setLeaves(getList(leavesResponse.data));
      setBalance(getBalance(balanceResponse.data));
    } catch (err) {
      console.error("My leaves fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your leave information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getLeaveBalance = (type) => {
    const item = balance?.[type] || {};

    const total = Number(item.total ?? 0);
    const used = Number(item.used ?? 0);

    return {
      total,
      used,
      remaining: Math.max(0, total - used),
    };
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleApply = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.post("/admin/leaves", form);

      setSuccess("Leave request submitted successfully.");
      setForm(INITIAL_FORM);
      setShowForm(false);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit leave request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this leave request?")) {
      return;
    }

    try {
      setActionId(id);
      setError("");
      setSuccess("");

      await api.patch(`/admin/leaves/${id}/cancel`, {});

      setSuccess("Leave request cancelled successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to cancel leave request."
      );
    } finally {
      setActionId(null);
    }
  };

  const stats = [
    {
      label: "Total Requests",
      value: leaves.length,
      icon: CalendarDays,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Pending",
      value: leaves.filter((item) => item.status === "pending").length,
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Approved",
      value: leaves.filter((item) => item.status === "approved").length,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Rejected",
      value: leaves.filter((item) => item.status === "rejected").length,
      icon: XCircle,
      color: "text-red-600 bg-red-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-amber-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-slate-500">
            Dashboard / My Leaves
          </p>

          <h1 className="text-2xl font-bold text-slate-800">
            My Leaves
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Apply for leave and track your leave requests.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => setShowForm((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600"
          >
            <Plus size={17} />
            Apply for Leave
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Apply Form */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Apply for Leave
              </h2>
              <p className="text-sm text-slate-500">
                Submit your leave request for approval.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="text-sm font-medium text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleApply} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Leave Type
                </label>

                <select
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                >
                  {LEAVE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  From Date
                </label>

                <input
                  type="date"
                  name="fromDate"
                  value={form.fromDate}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  To Date
                </label>

                <input
                  type="date"
                  name="toDate"
                  value={form.toDate}
                  onChange={handleFormChange}
                  min={form.fromDate || undefined}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Reason
              </label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleFormChange}
                required
                maxLength={500}
                rows={3}
                placeholder="Explain why you need leave..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Leave Balance */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            My Leave Balance
          </h2>

          <span className="text-sm text-slate-500">
            Calendar Year {currentYear}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LEAVE_TYPES.map((type) => {
            const Icon = type.icon;
            const item = getLeaveBalance(type.value);
            const isUnpaid = type.value === "unpaid";

            return (
              <div
                key={type.value}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                    <Icon size={20} />
                  </div>

                  {isUnpaid ? (
                    <span className="text-xs font-semibold text-slate-500">
                      No limit
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      {item.total} days total
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm font-medium text-slate-500">
                  {type.label}
                </p>

                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-slate-800">
                    {isUnpaid ? "∞" : item.remaining}
                  </span>

                  <span className="text-xs text-slate-500">
                    {isUnpaid ? "Unlimited" : "days remaining"}
                  </span>
                </div>

                {!isUnpaid && (
                  <p className="mt-2 text-xs text-slate-400">
                    {item.used} used of {item.total} days
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2.5 ${stat.color}`}>
                  <Icon size={20} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* My Leave Requests */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-800">
            My Leave Requests
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track the status of your leave applications.
          </p>
        </div>

        {leaves.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No leave requests yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Your leave applications will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Leave Type</th>
                  <th className="px-5 py-4 font-semibold">Duration</th>
                  <th className="px-5 py-4 font-semibold">Days</th>
                  <th className="px-5 py-4 font-semibold">Reason</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {leaves.map((leave) => {
                  const leaveType =
                    LEAVE_TYPES.find(
                      (type) => type.value === leave.leaveType
                    )?.label || leave.leaveType;

                  const isPending = leave.status === "pending";

                  return (
                    <tr
                      key={leave._id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-slate-700">
                        {leaveType}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <div>{formatDate(leave.fromDate)}</div>
                        <div className="text-xs text-slate-400">
                          to {formatDate(leave.toDate)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                        {leave.totalDays ?? "—"}
                      </td>

                      <td className="max-w-[200px] px-5 py-4">
                        <p className="truncate text-sm text-slate-600">
                          {leave.reason || "—"}
                        </p>

                        {leave.adminRemarks && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                            <MessageSquare size={12} />
                            {leave.adminRemarks}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                            leave.status
                          )}`}
                        >
                          {leave.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        {isPending ? (
                          <button
                            onClick={() => handleCancel(leave._id)}
                            disabled={actionId === leave._id}
                            title="Cancel request"
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            {actionId === leave._id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Ban size={14} />
                            )}
                            Cancel
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLeaves;
