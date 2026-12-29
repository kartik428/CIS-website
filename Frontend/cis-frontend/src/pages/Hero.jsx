
import {
    ShieldCheck,
    Camera,
    ArrowRight,
    CheckCircle2,
    Phone,
    MessageCircle,
    MapPin,
    Clock,
    Home,
    Building2,
    Store,
    Wrench,
    Settings,
    Headphones,
    Award,
    Users,
    Star,
    ChevronRight,
    Send,
    Mail,
    Zap,
    Lock,
    Video,
    ChevronLeft,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/ComponentsMain/Navbar";
import LocationMap from "./LocationMap";
import { useEffect, useState, useRef } from "react";
import axios from "axios";


import { motion } from "framer-motion";
import Chatbot from "@/ComponentsMain/Chatbot";


const API_URL = import.meta.env.VITE_API_URL;

const products = [
    {
        code: "01",
        name: "Dome CCTV Camera",
        category: "Indoor Security",
        description: "Ideal for homes, offices and indoor spaces.",
        image: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=700",
    },
    {
        code: "02",
        name: "Bullet CCTV Camera",
        category: "Outdoor Security",
        description: "Reliable outdoor monitoring for your property.",
        image: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=700",
    },
    {
        code: "03",
        name: "Network Video Recorder",
        category: "Recording System",
        description: "Manage and store your CCTV camera footage.",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=700",
    },
];

const services = [
    {
        icon: Camera,
        title: "CCTV Installation",
        description: "Professional camera installation with proper positioning and coverage.",
    },
    {
        icon: Wrench,
        title: "Repair & Maintenance",
        description: "Troubleshooting, maintenance and support for existing CCTV systems.",
    },
    {
        icon: Settings,
        title: "System Configuration",
        description: "DVR, NVR, mobile viewing and remote monitoring configuration.",
    },
    {
        icon: Headphones,
        title: "Technical Support",
        description: "Assistance with connectivity, recording and camera-related issues.",
    },
];

const testimonials = [
    {
        name: "Customer Name",
        location: "Gwalior",
        review: "Replace this sample with a genuine customer review about your installation service.",
    },
    {
        name: "Customer Name",
        location: "Gwalior",
        review: "Replace this sample with feedback from a real customer who used your service.",
    },
    {
        name: "Customer Name",
        location: "Gwalior",
        review: "Add a genuine testimonial describing the customer's experience.",
    },
];

function SectionHeading({ eyebrow, title, description, dark = false, center = true }) {
    return (
        <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
            <p className={`mb-3 text-[11px] font-bold uppercase tracking-[0.25em] ${dark ? "text-amber-400" : "text-amber-700"}`}>
                <span className="mr-2 inline-block h-px w-6 -translate-y-1 bg-current" />
                {eyebrow}
            </p>
            <h2 className={`text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[44px] ${dark ? "text-white" : "text-[#171916]"}`}>
                {title}
            </h2>
            <p className={`mt-4 text-sm leading-7 sm:text-base ${dark ? "text-white/60" : "text-[#686b63]"}`}>
                {description}
            </p>
        </div>
    );
}

// HERO
function Hero() {
    const navigate = useNavigate();

    return (
        <section id="home" className="relative isolate overflow-hidden bg-[#141713] text-white">
            <div className="absolute inset-0 -z-20">
                <img
                    src="https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1800"
                    alt=""
                    className="h-full w-full object-cover opacity-[0.22]"
                />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10130f] via-[#151812]/95 to-[#171914]/75" />
            <div className="absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-amber-500/15 blur-[120px]" />
            <div className="absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-orange-400/10 blur-[110px]" />

            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-28">
                <div className="lg:col-span-7">
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-white/[0.06] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300 backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24]" />
                        Gwalior Field Operations
                    </div>

                    <h1 className="max-w-2xl text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-[72px]">
                        Protect what
                        <span className="mt-2 block bg-gradient-to-r from-amber-200 via-amber-400 to-orange-300 bg-clip-text font-semibold italic text-transparent">
                            matters most.
                        </span>
                        <span className="mt-2 block text-white/90">Every moment.</span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-white/65 sm:text-lg">
                        Smart CCTV camera installation and security solutions for homes,
                        shops and businesses. Keep an eye on what matters, wherever you are.
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-4">
                        <a
                            href="#contact"
                            className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-7 py-4 text-sm font-bold text-[#171916] shadow-lg shadow-amber-900/20 transition duration-300 hover:-translate-y-1 hover:shadow-amber-500/20"
                        >
                            Get Free Consultation
                            <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                        </a>

                        <button
                            onClick={() => navigate("/custom-booking")}
                            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-amber-400/60 hover:bg-amber-400/10"
                        >
                            <Camera size={17} className="text-amber-400" />
                            Build Your Setup
                        </button>
                    </div>

                    <div className="mt-14 grid max-w-xl grid-cols-3 border-t border-white/15 pt-7">
                        {[
                            ["01", "Residential", "Home"],
                            ["02", "Workplace", "Office"],
                            ["03", "Commercial", "Business"],
                        ].map(([number, label, value], index) => (
                            <div key={number} className={`${index === 1 ? "border-x border-white/15 px-5" : index === 2 ? "pl-5" : "pr-5"}`}>
                                <span className="font-mono text-[10px] text-amber-400">{number}</span>
                                <p className="mt-2 text-[10px] uppercase tracking-[0.15em] text-white/45">{label}</p>
                                <p className="mt-1 text-lg font-semibold text-white">{value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative lg:col-span-5">
                    <div className="absolute -inset-5 rounded-[2.5rem] bg-amber-400/10 blur-3xl" />
                    <div className="relative rotate-1 overflow-hidden rounded-[2rem] border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/40 backdrop-blur-sm transition duration-500 hover:rotate-0">
                        <div className="relative overflow-hidden rounded-[1.5rem]">
                            <img
                                src="https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1200"
                                alt="CCTV security camera"
                                className="h-[340px] w-full object-cover sm:h-[430px]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#10130f]/90 via-transparent to-black/20" />

                            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-[10px] font-semibold tracking-wider text-white backdrop-blur-lg">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
                                CAMERA SYSTEM
                            </div>

                            <div className="absolute bottom-5 left-5 right-5">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">SECURITY THAT WORKS FOR YOU</p>
                                <h3 className="mt-2 text-2xl font-bold text-white">Stay aware. Stay protected.</h3>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">Your Safety, Our Priority</p>
                                    <p className="text-xs text-white/50">Professional security solutions</p>
                                </div>
                            </div>
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-300">
                                READY
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// NEED HELP
function NeedHelp() {
    return (
        <section className="relative overflow-hidden bg-[#f5f3ec] px-5 py-10 lg:px-8">
            <div className="absolute -right-20 top-0 h-56 w-56 rounded-full bg-amber-300/20 blur-[90px]" />
            <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-6 overflow-hidden rounded-[2rem] border border-[#e5dfd1] bg-white p-7 shadow-[0_15px_50px_rgba(40,35,20,0.05)] sm:flex-row sm:items-center sm:p-9">
                <div className="absolute -right-10 -top-20 h-52 w-52 rounded-full bg-amber-100/70 blur-3xl" />
                <div className="relative">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">Need Help Choosing?</p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#171916] sm:text-3xl">
                        Not sure what you need?
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#686b63]">
                        Explore our ready-made CCTV packages for homes, shops and offices.
                        Find the right security solution without selecting every item individually.
                    </p>
                </div>
                <a
                    href="#packages"
                    className="relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#171916] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-500 hover:text-[#171916]"
                >
                    Explore Packages <ArrowRight size={17} />
                </a>
            </div>
        </section>
    );
}

// TRUSTED SERVICES
function TrustedServices() {
    const items = [
        { icon: Home, title: "Home Security", text: "Protect your family and home." },
        { icon: Building2, title: "Office Security", text: "Monitor your workplace." },
        { icon: Store, title: "Commercial Security", text: "Secure shops and businesses." },
    ];

    return (
        <section className="border-y border-[#e6e0d3] bg-[#eeece4] py-8">
            <div className="mx-auto grid max-w-7xl gap-6 px-5 md:grid-cols-3 md:divide-x md:divide-[#d8d1c3] lg:px-8">
                {items.map(({ icon: Icon, title, text }, idx) => (
                    <div key={title} className={`flex items-center gap-4 ${idx > 0 ? "md:pl-8" : ""}`}>
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-700 shadow-sm">
                            <Icon size={21} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-[#171916]">{title}</h3>
                            <p className="mt-1 text-xs text-[#77796f]">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// POPULAR PRODUCTS
function PopularProducts() {
    const navigate = useNavigate();

    return (
        <section id="products" className="relative overflow-hidden bg-[#f8f7f2] px-5 py-20 lg:px-8">
            <div className="absolute -left-32 top-40 h-80 w-80 rounded-full bg-amber-200/20 blur-[110px]" />
            <div className="relative mx-auto max-w-7xl">
                <SectionHeading
                    eyebrow="Our Products"
                    title="Explore Our Security Equipment"
                    description="Explore CCTV cameras and recording equipment suitable for different security requirements."
                />

                <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {products.map((product) => (
                        <article
                            key={product.name}
                            onClick={() => navigate("/custom-booking")}
                            className="group cursor-pointer overflow-hidden rounded-[1.7rem] border border-[#e8e2d6] bg-white shadow-[0_10px_35px_rgba(30,30,20,0.04)] transition duration-300 hover:-translate-y-2 hover:border-amber-300 hover:shadow-[0_20px_45px_rgba(50,40,10,0.10)]"
                        >
                            <div className="relative m-2 h-56 overflow-hidden rounded-[1.3rem] bg-[#e7e2d8]">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 font-mono text-[10px] text-white backdrop-blur-md">
                                    {product.code} / {product.category}
                                </span>
                                <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#171916] opacity-0 transition group-hover:opacity-100">
                                    <ArrowRight size={18} />
                                </span>
                            </div>

                            <div className="p-6 pt-4">
                                <h3 className="text-lg font-bold text-[#171916]">{product.name}</h3>
                                <p className="mt-2 text-sm leading-6 text-[#77796f]">{product.description}</p>
                                <a
                                    href="#contact"
                                    onClick={(e) => e.stopPropagation()}
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-amber-800 transition hover:gap-3"
                                >
                                    Enquire Now <ArrowRight size={16} />
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

// OUR SERVICES
function OurServices() {
    return (
        <section id="services" className="relative overflow-hidden border-y border-[#e8e2d6] bg-white px-5 py-20 lg:px-8">
            <div className="absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-amber-100/50 blur-[100px]" />
            <div className="relative mx-auto max-w-7xl">
                <SectionHeading
                    eyebrow="What We Do"
                    title="Complete CCTV Security Services"
                    description="From selecting the right equipment to installation and maintenance, get assistance throughout your security setup."
                />

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {services.map(({ icon: Icon, title, description }, index) => (
                        <div
                            key={title}
                            className="group flex flex-col rounded-[1.6rem] border border-[#eae5da] bg-[#faf9f5] p-6 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:bg-white hover:shadow-xl hover:shadow-amber-900/5"
                        >
                            <div className="mb-6 flex items-center justify-between">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#191c16] text-amber-400 transition group-hover:bg-amber-400 group-hover:text-[#191c16]">
                                    <Icon size={21} />
                                </div>
                                <span className="font-mono text-xs text-[#b0aa9c]">0{index + 1}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#171916]">{title}</h3>
                            <p className="mt-2.5 flex-1 text-sm leading-6 text-[#77796f]">{description}</p>
                            <a
                                href="#contact"
                                className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-800 transition group-hover:gap-3"
                            >
                                Learn More <ChevronRight size={15} />
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// CCTV PACKAGES
function Packages() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const sliderRef = useRef(null);

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/packages`);

                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data.packages || response.data.data || [];

                setPackages(data.filter((pkg) => pkg.isActive !== false));
            } catch (err) {
                console.error("Packages fetching error:", err);
                setError("Unable to load packages. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchPackages();
    }, []);

    const scrollSlider = (direction) => {
        if (!sliderRef.current) return;
        sliderRef.current.scrollBy({
            left: direction === "next" ? 380 : -380,
            behavior: "smooth",
        });
    };

    const cleanFeature = (feature) =>
        String(feature).replace(/^["']|["']$/g, "").replace(/,+$/g, "").trim();

    if (loading) {
        return (
            <section id="packages" className="bg-[#f8f7f2] px-5 py-20 lg:px-8">
                <div className="mx-auto max-w-7xl text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-amber-600 border-t-transparent" />
                    <p className="mt-4 text-sm text-[#77796f]">Loading security packages...</p>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section id="packages" className="bg-[#f8f7f2] px-5 py-20 lg:px-8">
                <div className="mx-auto max-w-7xl text-center">
                    <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
            </section>
        );
    }

    return (
        <section id="packages" className="relative overflow-hidden bg-[#f5f3ec] px-5 py-20 lg:px-8">
            <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-amber-200/25 blur-[120px]" />
            <div className="relative mx-auto max-w-7xl">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <SectionHeading
                        center={false}
                        eyebrow="Security Packages"
                        title="Choose the Right Setup"
                        description="Explore CCTV packages for homes, offices and businesses. Compare the equipment and choose a setup that suits your security needs."
                    />

                    {packages.length > 1 && (
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                onClick={() => scrollSlider("prev")}
                                aria-label="Previous packages"
                                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ded7c9] bg-white text-[#171916] shadow-sm transition hover:border-amber-400 hover:bg-amber-400"
                            >
                                <ChevronLeft size={19} />
                            </button>
                            <button
                                onClick={() => scrollSlider("next")}
                                aria-label="Next packages"
                                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ded7c9] bg-white text-[#171916] shadow-sm transition hover:border-amber-400 hover:bg-amber-400"
                            >
                                <ChevronRight size={19} />
                            </button>
                        </div>
                    )}
                </div>

                {packages.length === 0 ? (
                    <div className="mt-12 rounded-[1.7rem] border border-dashed border-[#d4cbbb] bg-white p-12 text-center">
                        <Video size={32} className="mx-auto text-[#999487]" />
                        <p className="mt-3 font-medium text-[#686b63]">No packages available right now.</p>
                    </div>
                ) : (
                    <>
                        <div
                            ref={sliderRef}
                            className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-6"
                            style={{ scrollbarWidth: "thin", scrollbarColor: "#b8b0a0 transparent" }}
                        >
                            {packages.map((pkg, index) => {
                                const isPopular = pkg.isPopular === true;
                                const cardWidth = packages.length <= 2
                                    ? "lg:basis-[calc((100%-1.25rem)/2)]"
                                    : "lg:basis-[calc((100%-2.5rem)/3)]";

                                return (
                                    <div
                                        key={pkg._id}
                                        className={`relative flex min-h-[540px] w-[88%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.8rem] border p-7 shadow-sm transition duration-300 hover:-translate-y-1 sm:w-[65%] lg:w-auto ${cardWidth} ${isPopular
                                            ? "border-amber-500/50 bg-[#191c16] text-white shadow-xl shadow-amber-950/10"
                                            : "border-[#e4ded2] bg-white text-[#171916]"
                                            }`}
                                    >
                                        {isPopular && (
                                            <div className="absolute -right-12 top-7 rotate-45 bg-gradient-to-r from-amber-400 to-orange-400 px-14 py-1 text-[9px] font-black uppercase tracking-widest text-[#171916]">
                                                Popular
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`font-mono text-xs ${isPopular ? "text-amber-400" : "text-[#aaa495]"}`}>
                                                PACKAGE / 0{index + 1}
                                            </span>
                                            {/* {isPopular && (
                                                <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                                                    Popular Choice
                                                </span>
                                            )} */}
                                        </div>

                                        <div className="mt-6 flex items-center gap-3">
                                            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isPopular ? "bg-amber-400/15 text-amber-400" : "bg-[#f5f2e9] text-amber-800"}`}>
                                                <Video size={21} />
                                            </div>
                                            <h3 className="text-xl font-bold">{pkg.name}</h3>
                                        </div>

                                        <p className={`mt-3 min-h-[48px] text-sm leading-6 ${isPopular ? "text-white/55" : "text-[#77796f]"}`}>
                                            {pkg.description}
                                        </p>

                                        <div className={`my-6 rounded-2xl border p-4 ${isPopular ? "border-white/10 bg-white/[0.04]" : "border-[#eee8dc] bg-[#faf9f5]"}`}>
                                            <p className="text-2xl font-bold tracking-tight">{pkg.cameras} CCTV Cameras</p>
                                            <p className={`mt-1 text-xs ${isPopular ? "text-white/45" : "text-[#999487]"}`}>
                                                Package configuration
                                            </p>
                                        </div>

                                        <div className="flex-1 space-y-3">
                                            {pkg.features?.map((feature, i) => (
                                                <div key={`${pkg._id}-${i}`} className="flex items-start gap-2.5">
                                                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-amber-500" />
                                                    <span className={`text-sm leading-5 ${isPopular ? "text-white/75" : "text-[#565950]"}`}>
                                                        {cleanFeature(feature)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <Link
                                            to={`/packages/${pkg._id}`}
                                            className={`mt-8 flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition ${isPopular
                                                ? "bg-gradient-to-r from-amber-400 to-orange-400 text-[#171916] hover:brightness-110"
                                                : "bg-[#191c16] text-white hover:bg-amber-500 hover:text-[#171916]"
                                                }`}
                                        >
                                            View Package Details <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-1 flex items-center justify-between text-xs">
                            <p className="text-[#898678]">Showing {packages.length} available packages</p>
                            <p className="font-semibold text-amber-800">Swipe or scroll to explore →</p>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

// WHY CHOOSE US
function WhyChooseUs() {
    const benefits = [
        { icon: Award, title: "Professional Installation", text: "Careful camera placement and system setup." },
        { icon: Users, title: "Customer-Focused Service", text: "Solutions based on your property and needs." },
        { icon: Zap, title: "Reliable Support", text: "Assistance with installation and troubleshooting." },
        { icon: Lock, title: "Security-Focused Setup", text: "Help configure your CCTV system for your requirements." },
    ];

    return (
        <section className="relative isolate overflow-hidden bg-[#171a14] px-5 py-20 text-white lg:px-8">
            <div className="absolute inset-0 -z-10 opacity-[0.12]">
                <img
                    src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600"
                    alt=""
                    className="h-full w-full object-cover"
                />
            </div>
            <div className="absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-amber-500/15 blur-[120px]" />
            <div className="absolute bottom-0 right-0 -z-10 h-80 w-80 rounded-full bg-orange-400/10 blur-[100px]" />

            <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <SectionHeading
                        dark
                        center={false}
                        eyebrow="Why Choose Us"
                        title="Security Solutions That Put You First"
                        description="We focus on understanding your security requirements and helping you choose a suitable CCTV setup."
                    />
                    <a
                        href="#contact"
                        className="mt-8 inline-flex items-center gap-3 rounded-full bg-amber-400 px-7 py-4 text-sm font-bold text-[#171916] transition hover:-translate-y-1 hover:bg-amber-300"
                    >
                        Talk to Our Team <ArrowRight size={17} />
                    </a>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    {benefits.map(({ icon: Icon, title, text }, index) => (
                        <div
                            key={title}
                            className="rounded-[1.6rem] border border-white/10 bg-white/[0.055] p-6 backdrop-blur-md transition hover:border-amber-400/30 hover:bg-white/[0.09]"
                        >
                            <div className="flex items-center justify-between">
                                <Icon size={23} className="text-amber-400" />
                                <span className="font-mono text-[10px] text-white/30">0{index + 1}</span>
                            </div>
                            <h3 className="mt-5 text-base font-bold text-white">{title}</h3>
                            <p className="mt-2 text-sm leading-6 text-white/55">{text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// TESTIMONIALS


function Testimonials() {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);

    // Change this number to control cards per row
    const CARDS_PER_ROW = 3;

    // Change this number to control rows
    const ROWS = 2;

    const REVIEWS_PER_PAGE = CARDS_PER_ROW * ROWS;

    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                setLoading(true);
                setError(false);

                const response = await axios.get(`${API_URL}/reviews`);

                setTestimonials(response.data.reviews || []);
                setCurrentPage(0);
            } catch (err) {
                console.error("Error fetching testimonials:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchTestimonials();
    }, []);

    const totalPages = Math.ceil(
        testimonials.length / REVIEWS_PER_PAGE
    );

    const currentReviews = testimonials.slice(
        currentPage * REVIEWS_PER_PAGE,
        (currentPage + 1) * REVIEWS_PER_PAGE
    );

    const changePage = (direction) => {
        setCurrentPage((prev) =>
            Math.max(0, Math.min(totalPages - 1, prev + direction))
        );
    };

    const cardVariants = {
        hidden: {
            opacity: 0,
            y: 30,
        },
        visible: {
            opacity: 1,
            y: 0,
        },
    };

    return (
        <section className="relative overflow-hidden border-b border-[#e5dfd1] bg-[#eeece4] px-5 py-20 lg:px-8">

            <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />

            <div className="relative mx-auto max-w-7xl">

                {/* Heading + Navigation */}
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                    <div className="flex-1">
                        <SectionHeading
                            eyebrow="Customer Feedback"
                            title="What Our Customers Say"
                            description="Customer experiences help others make informed decisions about their security setup."
                        />
                    </div>

                    {totalPages > 1 && !loading && !error && (
                        <div className="flex shrink-0 items-center gap-3">

                            <motion.button
                                whileHover={{ y: -3, scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={() => changePage(-1)}
                                disabled={currentPage === 0}
                                aria-label="Previous reviews"
                                className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#e5dfd1] bg-white text-[#191c16] shadow-sm transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={21} strokeWidth={2} />
                            </motion.button>

                            <motion.button
                                whileHover={{ y: -3, scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={() => changePage(1)}
                                disabled={currentPage === totalPages - 1}
                                aria-label="Next reviews"
                                className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#e5dfd1] bg-white text-[#191c16] shadow-sm transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={21} strokeWidth={2} />
                            </motion.button>

                        </div>
                    )}
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="mt-12 py-16 text-center">
                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
                        <p className="mt-4 text-sm text-[#77776d]">
                            Loading customer reviews...
                        </p>
                    </div>
                ) : error ? (
                    <div className="mt-12 py-16 text-center">
                        <p className="text-sm text-[#77776d]">
                            Unable to load customer reviews right now.
                        </p>
                    </div>
                ) : testimonials.length === 0 ? (
                    <div className="mt-12 rounded-2xl border border-[#dfd9cc] bg-white px-6 py-14 text-center">
                        <Star className="mx-auto text-amber-500" size={30} />

                        <h3 className="mt-4 text-lg font-bold text-[#171916]">
                            No Reviews Yet
                        </h3>

                        <p className="mt-2 text-sm text-[#77776d]">
                            Customer reviews will appear here once they are approved.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Animated 3 x 2 Grid */}
                        <motion.div
                            key={currentPage}
                            initial="hidden"
                            animate="visible"
                            variants={{
                                visible: {
                                    transition: {
                                        staggerChildren: 0.1,
                                    },
                                },
                            }}
                            className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {currentReviews.map((item) => {
                                const customerName =
                                    item.customer?.name || "Verified Customer";

                                const location =
                                    item.booking?.city || item.location || "";

                                return (
                                    <motion.article
                                        key={item._id}
                                        variants={cardVariants}
                                        transition={{
                                            duration: 0.5,
                                            ease: "easeOut",
                                        }}
                                        whileHover={{ y: -7 }}
                                        className="flex flex-col justify-between rounded-[1.7rem] border border-[#dfd9cc] bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-amber-950/5"
                                    >
                                        <div>
                                            <div className="flex gap-1 text-amber-500">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        size={15}
                                                        fill={
                                                            star <= item.rating
                                                                ? "currentColor"
                                                                : "none"
                                                        }
                                                    />
                                                ))}
                                            </div>

                                            <h3 className="mt-5 text-base font-bold text-[#171916]">
                                                {item.title}
                                            </h3>

                                            <p className="mt-2 text-sm leading-7 text-[#565950]">
                                                &ldquo;{item.comment}&rdquo;
                                            </p>
                                        </div>

                                        <div className="mt-7 flex items-center gap-3 border-t border-[#eee9df] pt-5">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#191c16] text-sm font-bold text-amber-400">
                                                {customerName.charAt(0).toUpperCase()}
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-[#171916]">
                                                    {customerName}
                                                </h3>

                                                {location && (
                                                    <p className="mt-0.5 text-xs text-[#999487]">
                                                        {location}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </motion.div>

                        {/* Page Indicator */}
                        {totalPages > 1 && (
                            <p className="mt-7 text-center text-xs text-[#999487]">
                                Page {currentPage + 1} of {totalPages}
                            </p>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}


// CONTACT
function Contact() {
    const [form, setForm] = useState({
        name: "",
        phone: "",
        service: "",
        message: "",
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

 
const handleSubmit = async (e) => {
    e.preventDefault();

    const whatsappTab = window.open("about:blank", "_blank");

    try {
        setLoading(true);

        // Get logged-in customer token
        const token = localStorage.getItem("userToken");

        // Submit enquiry with optional authentication
        await axios.post(
            `${API_URL}/enquiries`,
            {
                name: form.name,
                phone: form.phone,
                service: form.service,
                requirement: form.message,
            },
            {
                headers: {
                    ...(token && {
                        Authorization: `Bearer ${token}`,
                    }),
                },
            }
        );

        const whatsappMessage = `Hello, I want a CCTV enquiry.

Name: ${form.name}
Phone: ${form.phone}
Required Service: ${form.service}
Message: ${form.message || "Not provided"}`;

        const whatsappNumber = "919893166964";

        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            whatsappMessage
        )}`;

        if (whatsappTab) {
            whatsappTab.location.href = whatsappURL;
        } else {
            alert("Enquiry saved successfully. Please allow pop-ups to open WhatsApp.");
        }

        setForm({
            name: "",
            phone: "",
            service: "",
            message: "",
        });

    } catch (error) {
        if (whatsappTab) whatsappTab.close();

        console.error("Enquiry submission failed:", error);

        alert(
            error.response?.data?.message ||
            "Unable to submit enquiry. Please try again."
        );
    } finally {
        setLoading(false);
    }
};


    return (
        <section id="contact" className="relative isolate overflow-hidden bg-[#f8f7f2] px-5 py-20 lg:px-8">
            <div className="absolute -left-28 top-20 -z-10 h-96 w-96 rounded-full bg-amber-200/30 blur-[120px]" />
            <div className="absolute -right-28 bottom-0 -z-10 h-96 w-96 rounded-full bg-orange-100/50 blur-[120px]" />

            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <SectionHeading
                        center={false}
                        eyebrow="Contact Us"
                        title="Let's Secure Your Property"
                        description="Tell us what you need. Our team can help you explore a suitable CCTV solution for your home, office or business."
                    />

                    <div className="mt-9 space-y-3">
                        <div className="flex items-center gap-4 rounded-2xl border border-[#e8e2d6] bg-white p-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-0 text-amber-800">
                                <Phone size={19} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#999487]">Call Us</p>
                                <p className="mt-1 text-sm font-bold text-[#171916]">+91 9876543210</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-[#e8e2d6] bg-white p-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-0 text-amber-800">
                                <MapPin size={19} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#999487]">Service Location</p>
                                <p className="mt-1 text-sm font-bold text-[#171916]">Gwalior, Madhya Pradesh</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-[#e8e2d6] bg-white p-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-0 text-amber-800">
                                <Clock size={19} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#999487]">Working Hours</p>
                                <p className="mt-1 text-sm font-bold text-[#171916]">Update business timings</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-7 flex items-center gap-3 text-sm text-[#77796f]">
                        {/* <ShieldCheck size={19} className="text-amber-700" /> */}
                        Your enquiry details are submitted securely.
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="relative overflow-hidden rounded-[2rem] border border-[#e8e2d6] bg-white p-6 shadow-[0_20px_70px_rgba(40,35,20,0.07)] sm:p-9 lg:col-span-7"
                >
                    <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-100/70 blur-[80px]" />

                    <div className="relative">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">Let's Talk</p>
                                <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#171916] sm:text-3xl">
                                    Request a Free Quote
                                </h3>
                                <p className="mt-2 text-sm text-[#77796f]">
                                    Submit your details and continue to WhatsApp.
                                </p>
                            </div>
                            <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#191c16] text-amber-400 sm:flex">
                                <MessageCircle size={22} />
                            </div>
                        </div>

                        <div className="mt-8 space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#55594f]">
                                        Full Name
                                    </label>
                                    <input
                                        required
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        className="w-full rounded-2xl border border-[#e5dfd3] bg-[#faf9f5] px-4 py-3.5 text-sm text-[#171916] outline-none transition placeholder:text-[#aaa596] focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#55594f]">
                                        Phone Number
                                    </label>
                                    <input
                                        required
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        pattern="[0-9+\-\s]{10,15}"
                                        placeholder="Enter your phone number"
                                        className="w-full rounded-2xl border border-[#e5dfd3] bg-[#faf9f5] px-4 py-3.5 text-sm text-[#171916] outline-none transition placeholder:text-[#aaa596] focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#55594f]">
                                    Required Service
                                </label>
                                <select
                                    required
                                    name="service"
                                    value={form.service}
                                    onChange={handleChange}
                                    className="w-full rounded-2xl border border-[#e5dfd3] bg-[#faf9f5] px-4 py-3.5 text-sm text-[#171916] outline-none transition focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                                >
                                    <option value="">Select a service</option>
                                    <option>New CCTV Installation</option>
                                    <option>CCTV Repair</option>
                                    <option>Maintenance</option>
                                    <option>Camera and Equipment Enquiry</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#55594f]">
                                    Your Requirement
                                </label>
                                <textarea
                                    name="message"
                                    value={form.message}
                                    onChange={handleChange}
                                    rows="4"
                                    placeholder="Tell us about your requirement..."
                                    className="w-full resize-none rounded-2xl border border-[#e5dfd3] bg-[#faf9f5] px-4 py-3.5 text-sm text-[#171916] outline-none transition placeholder:text-[#aaa596] focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-400/10"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#191c16] to-[#303326] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-400 hover:text-[#171916] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Submitting..." : "Send Enquiry on WhatsApp"}
                                {!loading && <Send size={17} className="transition group-hover:translate-x-1" />}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </section>
    );
}

// FOOTER
function Footer() {
    return (
        <footer className="relative isolate overflow-hidden bg-[#151812] px-5 pb-8 pt-16 text-white lg:px-8">
            <div className="absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />

            <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
                <div>
                    <a href="#home" className="inline-flex items-center gap-3">
                        <div className="rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 p-2.5 text-[#171916]">
                            <ShieldCheck size={21} />
                        </div>
                        <span className="text-xl font-bold tracking-tight">
                            Secure<span className="text-amber-400">Cam</span>
                        </span>
                    </a>
                    <p className="mt-5 max-w-xs text-sm leading-7 text-white/50">
                        CCTV installation, repair and security solutions for homes, offices
                        and businesses in Gwalior.
                    </p>
                </div>

                <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">Quick Links</h3>
                    <div className="mt-5 flex flex-col gap-3 text-sm text-white/55">
                        <a className="transition hover:translate-x-1 hover:text-amber-300" href="#home">Home</a>
                        <a className="transition hover:translate-x-1 hover:text-amber-300" href="#products">Products</a>
                        <a className="transition hover:translate-x-1 hover:text-amber-300" href="#services">Services</a>
                        <a className="transition hover:translate-x-1 hover:text-amber-300" href="#packages">Packages</a>
                        <a className="transition hover:translate-x-1 hover:text-amber-300" href="#contact">Contact</a>
                    </div>
                </div>

                <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">Our Services</h3>
                    <div className="mt-5 flex flex-col gap-3 text-sm text-white/55">
                        <span>CCTV Installation</span>
                        <span>CCTV Repair</span>
                        <span>Camera Maintenance</span>
                        <span>Remote Viewing Setup</span>
                    </div>
                </div>

                <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">Get In Touch</h3>
                    <div className="mt-5 space-y-4 text-sm text-white/55">
                        <p className="flex items-center gap-3">
                            <MapPin size={17} className="shrink-0 text-amber-400" />
                            Gwalior, Madhya Pradesh
                        </p>
                        <p className="flex items-center gap-3">
                            <Phone size={17} className="shrink-0 text-amber-400" />
                            +91 9876543210
                        </p>
                        <p className="flex items-center gap-3">
                            <Mail size={17} className="shrink-0 text-amber-400" />
                            example@gmail.com
                        </p>
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-14 max-w-7xl border-t border-white/10 pt-7 text-center text-xs text-white/35">
                © {new Date().getFullYear()} SecureCam Security Solutions. All rights reserved.
            </div>
        </footer>
    );
}

// MAIN APP
export default function App() {
    return (
        <>
            <Navbar />
            <main>
                <Hero />
                <TrustedServices />
                <NeedHelp />
                <PopularProducts />
                <OurServices />
                <Packages />
                <WhyChooseUs />
                <Testimonials />
                <Contact />
                <LocationMap />
            </main>
            <Footer />

                {/* AI Chatbot */}
            <Chatbot />

            <a
                href="https://wa.me/919893166964"
                target="_blank"
                rel="noreferrer"
                aria-label="Hi welcome toSmart india security solutions! How can we assist you?"
                className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/40 bg-gradient-to-br from-amber-400 to-orange-400 text-[#171916] shadow-xl shadow-amber-950/20 transition duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-2xl"
            >
                <MessageCircle size={24} />
            </a>
        </>
    );
}
