
import { useState } from "react";
import axios from "axios";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  AtSign,
} from "lucide-react";

const API_URL = "https://cjs-backend.onrender.com/api/admin";

const Settings = () => {
  // Password form
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Email form
  const [emailForm, setEmailForm] = useState({
    newEmail: "",
    currentPassword: "",
  });

  // Password visibility
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
    emailPassword: false,
  });

  // Loading states
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  // Response messages
  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const [emailMessage, setEmailMessage] = useState({
    type: "",
    text: "",
  });

  // Password form handler
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setPasswordMessage({ type: "", text: "" });
  };

  // Email form handler
  const handleEmailChange = (e) => {
    setEmailForm({
      ...emailForm,
      [e.target.name]: e.target.value,
    });

    setEmailMessage({ type: "", text: "" });
  };

  // Toggle password visibility
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Change password API
  const handleSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage({ type: "", text: "" });

    if (
      !form.currentPassword ||
      !form.newPassword ||
      !form.confirmPassword
    ) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (form.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password must be different from current password.",
      });
      return;
    }

    try {
      setPasswordLoading(true);

      const token = localStorage.getItem("adminToken");

      const response = await axios.patch(
        `${API_URL}/change-password`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPasswordMessage({
        type: "success",
        text: response.data.message || "Password updated successfully!",
      });

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update password. Please try again.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Change email API
  const handleEmailSubmit = async (e) => {
    e.preventDefault();

    setEmailMessage({ type: "", text: "" });

    if (!emailForm.newEmail || !emailForm.currentPassword) {
      setEmailMessage({
        type: "error",
        text: "Please fill in all fields.",
      });
      return;
    }

    try {
      setEmailLoading(true);

      const token = localStorage.getItem("adminToken");

      const response = await axios.patch(
        `${API_URL}/change-email`,
        emailForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEmailMessage({
        type: "success",
        text: response.data.message || "Email updated successfully!",
      });

      setEmailForm({
        newEmail: "",
        currentPassword: "",
      });

    } catch (error) {
      setEmailMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update email. Please try again.",
      });
    } finally {
      setEmailLoading(false);
    }
  };

  // Reusable password field
  const passwordField = (
    label,
    name,
    field,
    placeholder,
    value,
    onChange
  ) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="relative">
        <input
          type={showPasswords[field] ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="current-password"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-12 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="button"
          onClick={() => togglePassword(field)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
          aria-label={showPasswords[field] ? "Hide password" : "Show password"}
        >
          {showPasswords[field] ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
      </div>
    </div>
  );

  // Reusable response message
  const ResponseMessage = ({ message }) => {
    if (!message.text) return null;

    return (
      <div
        className={`flex items-start gap-2 rounded-xl p-3 text-sm ${
          message.type === "success"
            ? "bg-green-50 text-green-700"
            : "bg-red-50 text-red-700"
        }`}
      >
        {message.type === "success" ? (
          <CheckCircle2 size={18} className="shrink-0" />
        ) : (
          <AlertCircle size={18} className="shrink-0" />
        )}

        <span>{message.text}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Settings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your admin account and security preferences.
          </p>
        </div>

        {/* Security Overview */}
        <div className="mb-7 flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Account Security
            </h2>

            <p className="mt-1 text-sm text-gray-600">
              Manage your login credentials and keep your admin account secure.
            </p>
          </div>
        </div>

        {/* Settings Cards - Side by Side */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

          {/* CHANGE EMAIL CARD */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Mail size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">
                  Change Email
                </h2>

                <p className="text-xs text-gray-500">
                  Update your admin login email
                </p>
              </div>
            </div>

            <form
              onSubmit={handleEmailSubmit}
              className="space-y-6 p-6"
            >
              <div className="space-y-5">

                {/* New Email */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    New Email Address
                  </label>

                  <div className="relative">
                    <input
                      type="email"
                      name="newEmail"
                      value={emailForm.newEmail}
                      onChange={handleEmailChange}
                      placeholder="Enter new email address"
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-12 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <AtSign
                      size={19}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                </div>

                {/* Current Password */}
                {passwordField(
                  "Current Password",
                  "currentPassword",
                  "emailPassword",
                  "Enter current password",
                  emailForm.currentPassword,
                  handleEmailChange
                )}

              </div>

              <div className="flex items-start gap-2 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />

                <p>
                  Your current password is required to verify your identity
                  before changing your email address.
                </p>
              </div>

              <ResponseMessage message={emailMessage} />

              <div className="border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {emailLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Mail size={17} />
                      Update Email
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* CHANGE PASSWORD CARD */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                <LockKeyhole size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">
                  Change Password
                </h2>

                <p className="text-xs text-gray-500">
                  Update your admin login password
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 p-6"
            >

              <div className="space-y-5">

                {/* Current Password */}
                {passwordField(
                  "Current Password",
                  "currentPassword",
                  "current",
                  "Enter current password",
                  form.currentPassword,
                  handleChange
                )}

                <div className="border-t border-gray-100 pt-5">
                  <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    New Password
                  </p>

                  <div className="space-y-5">

                    {passwordField(
                      "New Password",
                      "newPassword",
                      "new",
                      "Enter new password",
                      form.newPassword,
                      handleChange
                    )}

                    {passwordField(
                      "Confirm New Password",
                      "confirmPassword",
                      "confirm",
                      "Re-enter new password",
                      form.confirmPassword,
                      handleChange
                    )}

                  </div>
                </div>

              </div>

              <div className="flex items-start gap-2 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />

                <p>
                  Your new password must contain at least 8 characters
                  and must be different from your current password.
                </p>
              </div>

              <ResponseMessage message={passwordMessage} />

              <div className="border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={17} />
                      Update Password
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Settings;
