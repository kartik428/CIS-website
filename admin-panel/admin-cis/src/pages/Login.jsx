import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B1120] p-4">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-[320px] w-[420px] rounded-full bg-slate-700/20 blur-[100px]" />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Brand Card */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827]/90 shadow-2xl shadow-black/50 backdrop-blur-xl">
          {/* Top Accent Line */}
          <div className="h-1 w-full bg-gradient-to-r from-amber-500/40 via-amber-400 to-amber-500/40" />

          <div className="p-7 sm:p-8">
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20 ring-1 ring-amber-300/40">
                <Camera size={26} strokeWidth={2.3} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white">
                Secure<span className="text-amber-400">Cam</span>
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">
                Camera Installation Management Portal
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Error Banner */}
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-300">
                  <AlertCircle size={17} className="mt-0.5 shrink-0 text-rose-400" />
                  <span className="leading-snug">{error}</span>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <Input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl border-white/[0.08] bg-[#0B1120]/80 pl-10 text-sm text-white placeholder:text-slate-600 focus-visible:border-amber-500/60 focus-visible:ring-2 focus-visible:ring-amber-500/20"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl border-white/[0.08] bg-[#0B1120]/80 pl-10 pr-10 text-sm text-white placeholder:text-slate-600 focus-visible:border-amber-500/60 focus-visible:ring-2 focus-visible:ring-amber-500/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="group h-11 w-full rounded-xl bg-amber-500 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/15 transition-all hover:bg-amber-400 disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Sign In
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                )}
              </Button>
            </form>
          </div>

          {/* Card Footer */}
          <div className="flex items-center justify-center gap-2 border-t border-white/[0.06] bg-white/[0.015] px-6 py-3.5 text-xs text-slate-500">
            <ShieldCheck size={14} className="text-amber-500/80" />
            <span>Authorized administrators only</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;