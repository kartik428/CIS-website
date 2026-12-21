
import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function LoginSignup() {
    const navigate = useNavigate();
    const location = useLocation();

    const [authMode, setAuthMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError("");

        try {
            const endpoint =
                authMode === "signup"
                    ? "/user-auth/signup"
                    : "/user-auth/login";

            const payload =
                authMode === "signup"
                    ? { name: name.trim(), email: email.trim(), password }
                    : { email: email.trim(), password };

            const response = await axios.post(
                `${API_URL}${endpoint}`,
                payload
            );

            const token =
                response.data.token || response.data.accessToken;

            if (!token) {
                throw new Error(
                    response.data.message || "Authentication token not received."
                );
            }

            // Save customer token
            localStorage.setItem("userToken", token);

            // Update Navbar login state
            window.dispatchEvent(new Event("userLogin"));

            // Redirect after successful authentication
            const redirectTo = location.state?.from || "/";

            navigate(redirectTo, { replace: true });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Authentication failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9">

                {/* Logo */}
                <Link to="/" className="mb-7 flex items-center justify-center gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <ShieldCheck size={27} />
                    </div>

                    <span className="text-2xl font-black text-slate-900">
                        Secure<span className="text-blue-600">Cam</span>
                    </span>
                </Link>

                {/* Heading */}
                <div className="mb-7 text-center">
                    <h1 className="text-2xl font-bold text-slate-900">
                        {authMode === "login"
                            ? "Welcome Back!"
                            : "Create Your Account"}
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        {authMode === "login"
                            ? "Login to manage your bookings."
                            : "Create an account to get started with SecureCam."}
                    </p>
                </div>

                {/* Login / Signup Toggle */}
                <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => {
                            setAuthMode("login");
                            setError("");
                        }}
                        className={`rounded-lg py-3 text-sm font-semibold transition ${
                            authMode === "login"
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-slate-500"
                        }`}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setAuthMode("signup");
                            setError("");
                        }}
                        className={`rounded-lg py-3 text-sm font-semibold transition ${
                            authMode === "signup"
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-slate-500"
                        }`}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {authMode === "signup" && (
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                required
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    )}

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            autoComplete="email"
                            required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            autoComplete={
                                authMode === "login"
                                    ? "current-password"
                                    : "new-password"
                            }
                            minLength={8}
                            required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={19} className="animate-spin" />
                                Please wait...
                            </>
                        ) : (
                            <>
                                {authMode === "login" ? "Login" : "Create Account"}
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                {/* Toggle Link */}
                <p className="mt-6 text-center text-sm text-slate-500">
                    {authMode === "login"
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        onClick={() => {
                            setAuthMode(
                                authMode === "login" ? "signup" : "login"
                            );
                            setError("");
                        }}
                        className="ml-1 font-semibold text-blue-600 hover:underline"
                    >
                        {authMode === "login" ? "Sign Up" : "Login"}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default LoginSignup;
