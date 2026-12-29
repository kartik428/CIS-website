
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  BadgeCheck,
  Pencil,
  CircleUserRound,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

const MyProfile = () => {
  const { admin, updateProfile } = useAuth();

  const isSuperAdmin = admin?.isSuperAdmin === true;

  const [name, setName] = useState(admin?.name || "");
  const [email, setEmail] = useState(admin?.email || "");

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(admin?.name || "");
    setEmail(admin?.email || "");
  }, [admin?.name, admin?.email]);

  const adminRole = isSuperAdmin
    ? "Super Administrator"
    : admin?.role?.name || "Administrator";

  const initials = (admin?.name || "A")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const accountStatus =
    admin?.isActive === false ? "Inactive" : "Active";

  const accountStatusClass =
    admin?.isActive === false
      ? "bg-red-50 text-red-700 border-red-100"
      : "bg-green-50 text-green-700 border-green-100";

  const createdDate = admin?.createdAt
    ? new Date(admin.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  // UPDATE NAME
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isSuperAdmin) return;

    setSuccess("");
    setError("");

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name cannot be empty.");
      return;
    }

    if (trimmedName.length > 50) {
      setError("Name cannot exceed 50 characters.");
      return;
    }

    if (trimmedName === admin?.name) {
      setSuccess("Your profile is already up to date.");
      return;
    }

    try {
      setLoading(true);

      await updateProfile(trimmedName);

      setSuccess("Your profile name has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7]">

      {/* Page Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-slate-600">My Profile</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your administrator account information.
        </p>
      </div>

      {/* Profile Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-amber-100 via-orange-50 to-yellow-50" />

        <div className="px-5 pb-6 md:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-amber-100 text-2xl font-bold text-amber-800 shadow-sm">
                {initials}
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-slate-900">
                  {admin?.name || "Administrator"}
                </h2>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1 text-sm text-slate-500">
                    <ShieldCheck size={14} className="text-amber-600" />
                    {adminRole}
                  </span>

                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${accountStatusClass}`}
                  >
                    {accountStatus}
                  </span>
                </div>
              </div>
            </div>

            {isSuperAdmin && (
              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800">
                <BadgeCheck size={16} />
                Super Admin Account
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Account Overview */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Account Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Account Role</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {adminRole}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                <BadgeCheck size={21} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Account Status</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {accountStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <CalendarDays size={21} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Account Created</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {createdDate}
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Personal Information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 md:px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <UserRound size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Personal Information
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Your registered administrator account details.
            </p>
          </div>
        </div>

        <div className="space-y-5 p-5 md:p-6">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            {isSuperAdmin ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSuccess("");
                      setError("");
                    }}
                    maxLength={50}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm text-slate-800 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                    required
                  />
                  <Pencil
                    size={16}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                <p className="text-xs text-slate-400">
                  You can update your display name. Maximum 50 characters.
                </p>

                {success && (
                  <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    <CheckCircle2 size={18} className="shrink-0" />
                    {success}
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={18} className="shrink-0" />
                    {error}
                  </div>
                )}

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={loading || !name.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Save Profile
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                {admin?.name || "Not available"}
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Mail size={17} className="shrink-0 text-slate-400" />
              <span className="min-w-0 truncate text-sm text-slate-600">
                {email || "Not available"}
              </span>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Administrator Role
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <ShieldCheck size={17} className="shrink-0 text-slate-400" />
              <span className="text-sm text-slate-600">
                {adminRole}
              </span>
            </div>
          </div>

        </div>
      </section>

  {/* Super Admin Settings Button */}
{isSuperAdmin && (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <ShieldCheck size={21} />
        </div>

        <div>
          <h3 className="font-bold text-slate-900">
            Account Settings
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Manage your email address and password.
          </p>
        </div>
      </div>

      <Link
        to="/dashboard/settings"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        <Pencil size={16} />
        Manage Settings
      </Link>
    </div>
  </section>
)}

      {/* Account Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <CircleUserRound size={20} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Account Information
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Basic information about your SecureCam administrator account.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">

          <div>
            <p className="text-xs text-slate-400">Account Type</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {isSuperAdmin ? "Super Admin" : "Admin"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Platform</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              SecureCam Management System
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Account Status</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {accountStatus}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Member Since</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {createdDate}
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};

export default MyProfile;
