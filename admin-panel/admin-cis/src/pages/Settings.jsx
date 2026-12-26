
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
  KeyRound,
  ArrowRight,
  Check,
  X,
  Fingerprint,
  Info,
} from "lucide-react";

const API_URL = "https://cjs-backend.onrender.com/api/admin";

const initialPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialEmailForm = {
  newEmail: "",
  currentPassword: "",
};

const PasswordField = ({
  label,
  name,
  field,
  placeholder,
  value,
  onChange,
  showPasswords,
  togglePassword,
  autoComplete = "current-password",
}) => (
  <div className="space-y-2">
    <label
      htmlFor={name}
      className="block text-sm font-medium text-slate-700"
    >
      {label}
    </label>

    <div className="relative">
      <input
        id={name}
        type={showPasswords[field] ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
      />

      <button
        type="button"
        onClick={() => togglePassword(field)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
        aria-label={showPasswords[field] ? "Hide password" : "Show password"}
      >
        {showPasswords[field] ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}
      </button>
    </div>
  </div>
);

const SectionHeader = ({ icon, title, description, tag }) => (
  <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5 md:px-6">
    <div className="w-11 h-11 shrink-0 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
      {icon}
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {tag && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {tag}
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
    </div>
  </div>
);

const ResponseMessage = ({ message, onDismiss }) => {
  if (!message.text) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
        isSuccess
          ? "bg-green-50 border-green-200 text-green-800"
          : "bg-red-50 border-red-200 text-red-700"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
      ) : (
        <AlertCircle size={18} className="shrink-0 mt-0.5" />
      )}

      <span className="flex-1">{message.text}</span>

      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 opacity-60 hover:opacity-100"
        aria-label="Dismiss message"
      >
        <X size={16} />
      </button>
    </div>
  );
};

const PasswordStrength = ({ password }) => {
  if (!password) return null;

  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const score = checks.filter(Boolean).length;

  const strength =
    score <= 2
      ? { label: "Weak", color: "bg-red-500", text: "text-red-600" }
      : score <= 3
        ? { label: "Fair", color: "bg-amber-500", text: "text-amber-700" }
        : score === 4
          ? { label: "Good", color: "bg-lime-600", text: "text-lime-700" }
          : { label: "Strong", color: "bg-green-600", text: "text-green-700" };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">Password strength</span>
        <span className={`text-xs font-semibold ${strength.text}`}>
          {strength.label}
        </span>
      </div>

      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className={`h-1.5 flex-1 rounded-full ${
              item <= score ? strength.color : "bg-slate-100"
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
        {[
          ["At least 8 characters", checks[0]],
          ["Uppercase letter", checks[1]],
          ["Lowercase letter", checks[2]],
          ["At least one number", checks[3]],
          ["Special character", checks[4]],
        ].map(([label, passed]) => (
          <div key={label} className="flex items-center gap-1.5">
            {passed ? (
              <Check size={12} className="text-green-600" />
            ) : (
              <X size={12} className="text-slate-300" />
            )}
            <span className={`text-[11px] ${passed ? "text-green-700" : "text-slate-400"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Settings = () => {
  const [form, setForm] = useState(initialPasswordForm);
  const [emailForm, setEmailForm] = useState(initialEmailForm);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
    emailPassword: false,
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const [emailMessage, setEmailMessage] = useState({
    type: "",
    text: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setPasswordMessage({ type: "", text: "" });
  };

  const handleEmailChange = (e) => {
    setEmailForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setEmailMessage({ type: "", text: "" });
  };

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

      setForm(initialPasswordForm);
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

      setEmailForm(initialEmailForm);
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

  const passwordsMatch =
    form.confirmPassword.length > 0 &&
    form.newPassword === form.confirmPassword;

  const passwordsDoNotMatch =
    form.confirmPassword.length > 0 &&
    form.newPassword !== form.confirmPassword;

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">

      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-slate-600">Settings</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Account Settings
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Manage your login credentials and administrator account security.
        </p>
      </div>

      {/* Security Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-amber-50 blur-2xl opacity-80" />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Fingerprint size={26} />
          </div>

          <div className="flex-1">
            <h2 className="font-semibold text-slate-900">
              Protect your administrator account
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">
              Keep your credentials private and use a strong, unique password.
              Changes are verified using your current password.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-full px-3 py-2 w-fit">
            <ShieldCheck size={15} />
            Account security
          </div>
        </div>
      </div>

      {/* Main Settings */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

        {/* Change Email */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <SectionHeader
            icon={<Mail size={20} />}
            title="Email Address"
            description="Change the email used to sign in to your admin account."
            tag="Account"
          />

          <form onSubmit={handleEmailSubmit} className="p-5 md:p-6 space-y-5">

            <div className="space-y-2">
              <label
                htmlFor="newEmail"
                className="block text-sm font-medium text-slate-700"
              >
                New Email Address
              </label>

              <div className="relative">
                <input
                  id="newEmail"
                  type="email"
                  name="newEmail"
                  value={emailForm.newEmail}
                  onChange={handleEmailChange}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                />

                <AtSign
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              <p className="text-xs text-slate-400">
                Enter the email address you want to use for future logins.
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <PasswordField
                label="Confirm with Current Password"
                name="currentPassword"
                field="emailPassword"
                placeholder="Enter your current password"
                value={emailForm.currentPassword}
                onChange={handleEmailChange}
                showPasswords={showPasswords}
                togglePassword={togglePassword}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/70 border border-amber-100 p-4 text-sm text-amber-900">
              <Info size={17} className="mt-0.5 shrink-0 text-amber-700" />
              <p>
                Your current password is required to verify your identity before updating your email.
              </p>
            </div>

            <ResponseMessage
              message={emailMessage}
              onDismiss={() => setEmailMessage({ type: "", text: "" })}
            />

            <div className="border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={emailLoading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {emailLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Updating email...
                  </>
                ) : (
                  <>
                    <Mail size={17} />
                    Update Email
                    <ArrowRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <SectionHeader
            icon={<LockKeyhole size={20} />}
            title="Password & Authentication"
            description="Change your administrator account password."
            tag="Security"
          />

          <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-5">

            <PasswordField
              label="Current Password"
              name="currentPassword"
              field="current"
              placeholder="Enter current password"
              value={form.currentPassword}
              onChange={handleChange}
              showPasswords={showPasswords}
              togglePassword={togglePassword}
            />

            <div className="border-t border-slate-100 pt-5 space-y-5">
              <div className="flex items-center gap-2">
                <KeyRound size={16} className="text-amber-700" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Create New Password
                </p>
              </div>

              <PasswordField
                label="New Password"
                name="newPassword"
                field="new"
                placeholder="Create a strong password"
                value={form.newPassword}
                onChange={handleChange}
                showPasswords={showPasswords}
                togglePassword={togglePassword}
                autoComplete="new-password"
              />

              <PasswordStrength password={form.newPassword} />

              <PasswordField
                label="Confirm New Password"
                name="confirmPassword"
                field="confirm"
                placeholder="Enter new password again"
                value={form.confirmPassword}
                onChange={handleChange}
                showPasswords={showPasswords}
                togglePassword={togglePassword}
                autoComplete="new-password"
              />

              {passwordsMatch && (
                <p className="flex items-center gap-1.5 text-xs text-green-700">
                  <CheckCircle2 size={14} />
                  Passwords match.
                </p>
              )}

              {passwordsDoNotMatch && (
                <p className="flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} />
                  Passwords do not match yet.
                </p>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-4 text-sm text-slate-500">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-slate-400" />
              <p>
                Choose a password that is unique to this account. Avoid reusing passwords from other websites.
              </p>
            </div>

            <ResponseMessage
              message={passwordMessage}
              onDismiss={() => setPasswordMessage({ type: "", text: "" })}
            />

            <div className="border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={
                  passwordLoading ||
                  (form.confirmPassword.length > 0 && !passwordsMatch)
                }
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {passwordLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Updating password...
                  </>
                ) : (
                  <>
                    <LockKeyhole size={17} />
                    Update Password
                    <ArrowRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Security Tips */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>

          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">
              Security Best Practices
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              A few simple steps to keep your admin account protected.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              {[
                {
                  title: "Use unique passwords",
                  description: "Don't reuse passwords from other accounts.",
                },
                {
                  title: "Protect your credentials",
                  description: "Never share your administrator login details.",
                },
                {
                  title: "Review employee access",
                  description: "Assign employees only the permissions they need.",
                },
              ].map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={15} className="text-green-600" />
                    <p className="text-sm font-medium text-slate-800">
                      {tip.title}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {tip.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Settings;
