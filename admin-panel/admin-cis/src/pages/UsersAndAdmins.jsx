
import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  Users as UsersIcon,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  X,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

const USERS_PER_PAGE = 10;
const ADMINS_PER_PAGE = 8;

const UsersAndAdmins = () => {
  // Authentication and permissions
  const { admin, isSuperAdmin } = useAuth();

  const permissions = Array.isArray(admin?.role?.permissions)
    ? admin.role.permissions
    : [];

  const canDeleteUsers =
    isSuperAdmin || permissions.includes("users.delete");

  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [adminCurrentPage, setAdminCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingUser, setDeletingUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch Users and Admins
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [adminRes, userRes] = await Promise.all([
        api.get("/admin/admins"),
        api.get("/admin/users"),
      ]);

      setAdmins(adminRes.data.admins || []);
      setUsers(userRes.data.users || []);

      setCurrentPage(1);
      setAdminCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to fetch users and admins."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Delete User
  const handleDeleteUser = async () => {
    if (!canDeleteUsers || !deletingUser || deleteLoading) return;

    try {
      setDeleteLoading(true);
      setDeleteError("");

      await api.delete(`/admin/users/${deletingUser._id}`);

      setUsers((prev) =>
        prev.filter((user) => user._id !== deletingUser._id)
      );

      const remainingUsers = users.length - 1;

      const remainingPages = Math.ceil(
        remainingUsers / USERS_PER_PAGE
      );

      setCurrentPage((prev) =>
        Math.min(prev, Math.max(1, remainingPages))
      );

      setDeletingUser(null);
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          "Failed to delete user."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // Users Pagination
  const totalPages = Math.ceil(
    users.length / USERS_PER_PAGE
  );

  const startIndex =
    (currentPage - 1) * USERS_PER_PAGE;

  const currentUsers = users.slice(
    startIndex,
    startIndex + USERS_PER_PAGE
  );

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Administrators Pagination
  const adminTotalPages = Math.ceil(
    admins.length / ADMINS_PER_PAGE
  );

  const adminStartIndex =
    (adminCurrentPage - 1) * ADMINS_PER_PAGE;

  const currentAdmins = admins.slice(
    adminStartIndex,
    adminStartIndex + ADMINS_PER_PAGE
  );

  const goToAdminPage = (page) => {
    if (page >= 1 && page <= adminTotalPages) {
      setAdminCurrentPage(page);
    }
  };

  useEffect(() => {
    setAdminCurrentPage(1);
  }, [admins.length]);

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-600">
              Users & Admins
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Users & Admins
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View registered customers and administrator accounts.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="font-semibold underline"
            >
              Try again
            </button>

            <button onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Admins
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {admins.length}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Administrator accounts
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3">
              <ShieldCheck
                size={24}
                className="text-amber-600"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Users
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {users.length}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Registered customer accounts
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 p-3">
              <UsersIcon
                size={24}
                className="text-slate-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="text-center">
            <RefreshCw
              size={26}
              className="mx-auto animate-spin text-slate-500"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading users and admins...
            </p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Administrators */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Administrators
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  View administrator accounts and assigned roles.
                </p>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {admins.length} Admins
              </span>
            </div>

            {/* Admin Pagination */}
            {adminTotalPages > 1 && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() =>
                    goToAdminPage(adminCurrentPage - 1)
                  }
                  disabled={adminCurrentPage === 1}
                  aria-label="Previous administrators"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-200 text-slate-900 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={23} />
                </button>

                <button
                  onClick={() =>
                    goToAdminPage(adminCurrentPage + 1)
                  }
                  disabled={
                    adminCurrentPage === adminTotalPages
                  }
                  aria-label="Next administrators"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={23} />
                </button>
              </div>
            )}

            {admins.length > 0 ? (
              <div className="max-h-[520px] overflow-y-auto overflow-x-hidden pr-1">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {currentAdmins.map((admin) => (
                    <div
                      key={admin._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-lg font-bold text-amber-700">
                          {admin.name?.charAt(0)?.toUpperCase() || "A"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {admin.name}
                          </h3>

                          <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            <ShieldCheck size={12} />
                            {admin.role?.name || "SuperAdmin"}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                          <Mail
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          <span className="truncate">
                            {admin.email}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-slate-500">
                          <CalendarDays
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          <span>
                            Joined:{" "}
                            {admin.createdAt
                              ? new Date(
                                  admin.createdAt
                                ).toLocaleDateString("en-IN")
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center shadow-sm">
                <ShieldCheck
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />

                <p className="text-sm font-medium text-slate-600">
                  No administrators found.
                </p>
              </div>
            )}
          </section>

          {/* Registered Users */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Registered Users
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Customer accounts registered on your platform.
                </p>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {users.length} Users
              </span>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100">
                    <th className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Customer
                    </th>

                    <th className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Email Address
                    </th>

                    <th className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Phone Number
                    </th>

                    <th className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Joined Date
                    </th>

                    {canDeleteUsers && (
                      <th className="whitespace-nowrap px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600">
                              {user.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>

                            <span className="text-sm font-semibold text-slate-800">
                              {user.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {user.email}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Phone
                              size={14}
                              className="text-slate-400"
                            />
                            {user.phone || "N/A"}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={14}
                              className="text-slate-400"
                            />

                            {user.createdAt
                              ? new Date(
                                  user.createdAt
                                ).toLocaleDateString("en-IN")
                              : "N/A"}
                          </div>
                        </td>

                        {/* Delete Button - Authorized Roles Only */}
                        {canDeleteUsers && (
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setDeletingUser(user);
                                setDeleteError("");
                              }}
                              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={canDeleteUsers ? 5 : 4}
                        className="px-5 py-14 text-center"
                      >
                        <UserRound
                          size={30}
                          className="mx-auto mb-3 text-slate-300"
                        />

                        <p className="text-sm font-medium text-slate-600">
                          No users found.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Users Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {users.length > 0 ? startIndex + 1 : 0}
                </span>
                {" - "}
                <span className="font-semibold text-slate-800">
                  {Math.min(
                    startIndex + USERS_PER_PAGE,
                    users.length
                  )}
                </span>
                {" of "}
                <span className="font-semibold text-slate-800">
                  {users.length}
                </span>{" "}
                users
              </p>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <div className="flex flex-wrap items-center gap-1">
                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingUser && canDeleteUsers && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
                <AlertTriangle
                  size={24}
                  className="text-red-600"
                />
              </div>

              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => {
                  setDeletingUser(null);
                  setDeleteError("");
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Delete Customer?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {deletingUser.name}
              </span>
              's account? This action cannot be undone.
            </p>

            {deleteError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => {
                  setDeletingUser(null);
                  setDeleteError("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteLoading && (
                  <RefreshCw
                    size={15}
                    className="animate-spin"
                  />
                )}

                {deleteLoading ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersAndAdmins;
