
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
} from "lucide-react";
import api from "../lib/api";

const USERS_PER_PAGE = 10;

const UsersAndAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // Pagination calculations
  const totalPages = Math.ceil(users.length / USERS_PER_PAGE);

  const startIndex = (currentPage - 1) * USERS_PER_PAGE;

  const currentUsers = users.slice(
    startIndex,
    startIndex + USERS_PER_PAGE
  );

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Users & Admins
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View all registered users and administrators.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Admins</p>
            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {admins.length}
            </h2>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
            <ShieldCheck size={25} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Users</p>
            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {users.length}
            </h2>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <UsersIcon size={25} />
          </div>
        </div>

      </div>

      {/* Loading */}
      {loading && (
        <div className="py-12 text-center text-gray-500">
          Loading users and admins...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-600 text-sm">
          {error}
          <button
            onClick={fetchData}
            className="ml-2 underline font-medium"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Admin Cards */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Administrators ({admins.length})
              </h2>
              <p className="text-sm text-gray-500">
                Manage and view administrator accounts.
              </p>
            </div>

            {admins.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {admins.map((admin) => (
                  <div
                    key={admin._id}
                    className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-lg">
                        {admin.name?.charAt(0)?.toUpperCase() || "A"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {admin.name}
                        </h3>
                        <span className="inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 capitalize">
                          {admin.role?.name || "Admin"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Mail size={15} className="text-gray-400 shrink-0" />
                        <span className="truncate">{admin.email}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-gray-400 shrink-0" />
                        <span>
                          Joined:{" "}
                          {admin.createdAt
                            ? new Date(admin.createdAt).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">
                No administrators found.
              </div>
            )}
          </section>

          {/* Users Table */}
          <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                Registered Users ({users.length})
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Showing {users.length > 0 ? startIndex + 1 : 0}
                {" - "}
                {Math.min(startIndex + USERS_PER_PAGE, users.length)}
                {" of "}
                {users.length} users
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-5 py-4 font-medium text-gray-800 whitespace-nowrap">
                          {user.name}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {user.email}
                        </td>

                        <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                          {user.phone || "N/A"}
                        </td>

                        <td className="px-5 py-4 text-gray-500 text-sm whitespace-nowrap">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-5 py-10 text-center text-gray-400"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-end gap-3 p-4 border-t border-gray-100">

                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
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
                      className={`w-9 h-9 rounded-lg text-sm font-medium ${
                        currentPage === page
                          ? "bg-blue-600 text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-2 text-sm border rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={16} />
                </button>

              </div>
            )}

          </section>
        </>
      )}
    </div>
  );
};

export default UsersAndAdmins;
