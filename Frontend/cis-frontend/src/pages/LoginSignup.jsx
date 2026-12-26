
import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    ArrowRight,
    Loader2,
    LockKeyhole,
    Mail,
    UserRound,
    Camera,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";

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

            localStorage.setItem("userToken", token);
            window.dispatchEvent(new Event("userLogin"));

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
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#eae8e1] px-4 py-8 sm:px-6">

            {/* Soft blurred background */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#f8f6ef] via-[#eeece5] to-[#e8e4da]" />

            <div className="pointer-events-none absolute -left-24 top-0 h-[380px] w-[380px] rounded-full bg-amber-300/30 blur-[110px]" />
            <div className="pointer-events-none absolute -right-24 bottom-0 h-[400px] w-[400px] rounded-full bg-orange-200/35 blur-[120px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50 blur-[100px]" />

            {/* Main container */}
            <div className="relative z-10 mx-auto grid w-full max-w-[820px] overflow-hidden rounded-[26px] border border-white/70 bg-white/65 shadow-[0_25px_80px_rgba(50,43,30,0.12)] backdrop-blur-2xl lg:grid-cols-[0.9fr_1.1fr]">

                {/* Left branding panel */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-[#202520]/95 p-8 text-white lg:flex">

                    <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/20 blur-[80px]" />
                    <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-orange-500/15 blur-[80px]" />

                    <div className="relative">
                        <Link to="/" className="inline-flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-[#202520]">
                                <ShieldCheck size={23} />
                            </div>
                            <span className="text-xl font-black tracking-tight">
                                Secure<span className="text-amber-400">Cam</span>
                            </span>
                        </Link>

                        <div className="mt-20">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-amber-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                Smart Security
                            </div>

                            <h2 className="max-w-[260px] text-[30px] font-extrabold leading-[1.2] tracking-tight">
                                Security that starts with
                                <span className="text-amber-400"> trust.</span>
                            </h2>

                            <p className="mt-4 max-w-[260px] text-xs leading-6 text-stone-300">
                                Manage your CCTV installation bookings and
                                keep your property protected with SecureCam.
                            </p>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-lg">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                                <Camera size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-white">
                                    Complete CCTV Solutions
                                </p>
                                <p className="mt-1 text-[10px] text-stone-400">
                                    Home, shop and business security.
                                </p>
                            </div>
                        </div>

                        <p className="mt-5 flex items-center gap-2 text-[10px] text-stone-400">
                            <ShieldCheck size={13} className="text-amber-400" />
                            Secure customer authentication
                        </p>
                    </div>
                </div>

                {/* Form panel */}
                <div className="flex flex-col justify-center px-6 py-7 sm:px-9 sm:py-9">

                    {/* Logo for mobile */}
                    <div className="mb-7 flex justify-center lg:hidden">
                        <Link to="/" className="inline-flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#252923] text-amber-400">
                                <ShieldCheck size={21} />
                            </div>
                            <span className="text-xl font-black text-[#252923]">
                                Secure<span className="text-amber-700">Cam</span>
                            </span>
                        </Link>
                    </div>

                    {/* Heading */}
                    <div className="mb-6">
                        <div className="mb-2 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-amber-700">
                            <span className="h-px w-5 bg-amber-600" />
                            Welcome to SecureCam
                        </div>

                        <h1 className="text-[28px] font-extrabold tracking-tight text-[#252923]">
                            {authMode === "login"
                                ? "Welcome Back!"
                                : "Create Account"}
                        </h1>

                        <p className="mt-2 text-xs leading-5 text-stone-500">
                            {authMode === "login"
                                ? "Login to access your account and manage your bookings."
                                : "Create your account to get started with SecureCam."}
                        </p>
                    </div>

                    {/* Mode toggle */}
                    <div className="mb-6 grid grid-cols-2 rounded-xl border border-stone-200/80 bg-stone-100/80 p-1">
                        <button
                            type="button"
                            onClick={() => {
                                setAuthMode("login");
                                setError("");
                            }}
                            className={`rounded-lg py-2.5 text-xs font-bold transition-all ${
                                authMode === "login"
                                    ? "bg-white text-amber-800 shadow-sm"
                                    : "text-stone-500 hover:text-stone-800"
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
                            className={`rounded-lg py-2.5 text-xs font-bold transition-all ${
                                authMode === "signup"
                                    ? "bg-white text-amber-800 shadow-sm"
                                    : "text-stone-500 hover:text-stone-800"
                            }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {authMode === "signup" && (
                            <div>
                                <label className="mb-1.5 block text-[11px] font-bold text-stone-700">
                                    Full Name
                                </label>

                                <div className="relative">
                                    <UserRound
                                        size={15}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                                    />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter your full name"
                                        required
                                        className="w-full rounded-xl border border-stone-200/90 bg-white/70 py-3 pl-10 pr-3.5 text-xs text-[#252923] outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100/80"
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-[11px] font-bold text-stone-700">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={15}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                                />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-stone-200/90 bg-white/70 py-3 pl-10 pr-3.5 text-xs text-[#252923] outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100/80"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] font-bold text-stone-700">
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={15}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                                />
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
                                    className="w-full rounded-xl border border-stone-200/90 bg-white/70 py-3 pl-10 pr-3.5 text-xs text-[#252923] outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100/80"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs leading-5 text-red-600">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#252923] py-3.5 text-xs font-bold text-white shadow-md shadow-stone-900/10 transition duration-300 hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-amber-800/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Please wait...
                                </>
                            ) : (
                                <>
                                    {authMode === "login"
                                        ? "Login to Account"
                                        : "Create Account"}
                                    <ArrowRight
                                        size={16}
                                        className="transition group-hover:translate-x-1"
                                    />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-stone-200/90" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white px-3 text-[9px] font-bold uppercase tracking-[0.15em] text-stone-400">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    {/* Google login */}
                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={async (credentialResponse) => {
                                try {
                                    setLoading(true);
                                    setError("");

                                    if (!credentialResponse.credential) {
                                        throw new Error("Google credential not received.");
                                    }

                                    const response = await axios.post(
                                        `${API_URL}/user-auth/google`,
                                        {
                                            credential: credentialResponse.credential
                                        }
                                    );

                                    if (!response.data.token) {
                                        throw new Error("Authentication token not received.");
                                    }

                                    localStorage.setItem("userToken", response.data.token);

                                    window.dispatchEvent(new Event("userLogin"));

                                    const redirectTo = location.state?.from || "/";
                                    navigate(redirectTo, { replace: true });

                                } catch (err) {
                                    setError(
                                        err.response?.data?.message ||
                                        "Google login failed."
                                    );
                                } finally {
                                    setLoading(false);
                                }
                            }}
                            onError={() => {
                                setError("Google authentication failed.");
                            }}
                            theme="outline"
                            size="large"
                            text="continue_with"
                            shape="rectangular"
                            width="300"
                        />
                    </div>

                    {/* Bottom toggle */}
                    <p className="mt-6 text-center text-xs text-stone-500">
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
                            className="ml-1 font-bold text-amber-800 transition hover:text-amber-600 hover:underline"
                        >
                            {authMode === "login" ? "Sign Up" : "Login"}
                        </button>
                    </p>

                    <div className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-stone-400">
                        <ShieldCheck size={13} className="text-amber-700" />
                        Secure customer authentication
                    </div>
                </div>
            </div>
        </main>
    );
}

export default LoginSignup;
