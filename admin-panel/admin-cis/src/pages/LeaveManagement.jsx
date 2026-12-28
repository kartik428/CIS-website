
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Loader2,
  MessageSquare,
} from "lucide-react";

import api from "@/lib/api";
import { useAuth } from "../context/AuthContext";

const LEAVE_TYPES = [
  { value: "casual", label: "Casual Leave" },
  { value: "sick", label: "Sick Leave" },
  { value: "paid", label: "Paid Leave" },
  { value: "unpaid", label: "Unpaid Leave" },
];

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

const LeaveManagement = () => {
  const { admin, isSuperAdmin, permissions = [] } = useAuth();

  const canViewAll =
    isSuperAdmin || permissions.includes("leaves.view_all");

  const canApprove =
    isSuperAdmin || permissions.includes("leaves.approve");

  const canReject =
    isSuperAdmin || permissions.includes("leaves.reject");

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/leaves");

      setLeaves(getList(response.data));
    } catch (err) {
      console.error("Leave management fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load employee leave requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredLeaves = useMemo(() => {
    if (statusFilter === "all") return leaves;

    return leaves.filter(
      (leave) => leave.status === statusFilter
    );
  }, [leaves, statusFilter]);

  const summary = useMemo(() => ({
    total: leaves.length,
    pending: leaves.filter((item) => item.status === "pending").length,
    approved: leaves.filter((item) => item.status === "approved").length,
    rejected: leaves.filter((item) => item.status === "rejected").length,
  }), [leaves]);

  const getEmployeeName = (leave) =>
    leave.employee?.name ||
    leave.employeeName ||
    "Employee";

  const getEmployeeEmail = (leave) =>
    leave.employee?.email ||
    leave.employeeEmail ||
    "";

  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to approve this leave?")) {
      return;
    }

    try {
      setActionId(id);
      setError("");
      setSuccess("");

      await api.patch(`/admin/leaves/${id}/approve`, {});

      setSuccess("Leave request approved successfully.");

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to approve leave request."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (id) => {
    const adminRemarks = window.prompt(
      "Enter rejection reason (optional):"
    );

    if (adminRemarks === null) return;

    try {
      setActionId(id);
      setError("");
      setSuccess("");

      await api.patch(`/admin/leaves/${id}/reject`, {
        adminRemarks,
      });

      setSuccess("Leave request rejected successfully.");

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to reject leave request."
      );
    } finally {
      setActionId(null);
    }
  };

  const stats = [
    {
      label: "Total Requests",
      value: summary.total,
      icon: CalendarDays,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Pending",
      value: summary.pending,
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Approved",
      value: summary.approved,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Rejected",
      value: summary.rejected,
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
            Dashboard / Access Control / Leave Management
          </p>

          <h1 className="text-2xl font-bold text-slate-800">
            Leave Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage employee leave applications.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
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
                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>

                  <p className="text-2xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leave Requests */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Employee Leave Requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review employee applications and update their status.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-amber-400"
          >
            <option value="all">All Requests</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {filteredLeaves.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No leave requests found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Employee leave requests will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Employee</th>
                  <th className="px-5 py-4 font-semibold">Leave Type</th>
                  <th className="px-5 py-4 font-semibold">Duration</th>
                  <th className="px-5 py-4 font-semibold">Days</th>
                  <th className="px-5 py-4 font-semibold">Reason</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredLeaves.map((leave) => {
                  const employeeId =
                    leave.employee?._id || leave.employee;

                  const loggedInId = admin?._id || admin?.id;

                  const isOwnLeave =
                    String(employeeId) === String(loggedInId);

                  const isPending = leave.status === "pending";

                  const leaveType =
                    LEAVE_TYPES.find(
                      (type) => type.value === leave.leaveType
                    )?.label || leave.leaveType;

                  const canReview =
                    canViewAll &&
                    !isOwnLeave &&
                    isPending;

                  return (
                    <tr
                      key={leave._id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {getEmployeeName(leave)}
                        </p>

                        <p className="text-xs text-slate-400">
                          {getEmployeeEmail(leave)}
                        </p>
                      </td>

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

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">

                          {canReview && canApprove && (
                            <button
                              onClick={() => handleApprove(leave._id)}
                              disabled={actionId === leave._id}
                              title="Approve"
                              className="rounded-lg bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              {actionId === leave._id ? (
                                <Loader2 size={17} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={17} />
                              )}
                            </button>
                          )}

                          {canReview && canReject && (
                            <button
                              onClick={() => handleReject(leave._id)}
                              disabled={actionId === leave._id}
                              title="Reject"
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              {actionId === leave._id ? (
                                <Loader2 size={17} className="animate-spin" />
                              ) : (
                                <XCircle size={17} />
                              )}
                            </button>
                          )}

                          {(!canReview || (!canApprove && !canReject)) && (
                            <span className="text-xs text-slate-400">
                              —
                            </span>
                          )}
                        </div>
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

export default LeaveManagement;
