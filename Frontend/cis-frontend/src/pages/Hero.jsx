import {
    ShieldCheck,
    Camera,
    X,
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
import { useNavigate } from "react-router-dom";
import Navbar from "@/ComponentsMain/Navbar";
import { Link } from "react-router-dom";
import { packages } from "../data/packages";
import LocationMap from "./LocationMap";
import { useEffect, useState, useRef } from "react";
import axios from "axios";


const API_URL = import.meta.env.VITE_API_URL;

const products = [
    {
        name: "Dome CCTV Camera",
        category: "Indoor Security",
        description: "Ideal for homes, offices and indoor spaces.",
        image:
            "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=700",
    },
    {
        name: "Bullet CCTV Camera",
        category: "Outdoor Security",
        description: "Reliable outdoor monitoring for your property.",
        image:
            "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=700",
    },
    {
        name: "Network Video Recorder",
        category: "Recording System",
        description: "Manage and store your CCTV camera footage.",
        image:
            "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=700",
    },
];

const services = [
    {
        icon: Camera,
        title: "CCTV Installation",
        description:
            "Professional camera installation with proper positioning and coverage.",
    },
    {
        icon: Wrench,
        title: "Repair & Maintenance",
        description:
            "Troubleshooting, maintenance and support for existing CCTV systems.",
    },
    {
        icon: Settings,
        title: "System Configuration",
        description:
            "DVR, NVR, mobile viewing and remote monitoring configuration.",
    },
    {
        icon: Headphones,
        title: "Technical Support",
        description:
            "Assistance with connectivity, recording and camera-related issues.",
    },
];


const testimonials = [
    {
        name: "Customer Name",
        location: "Gwalior",
        review:
            "Replace this sample with a genuine customer review about your installation service.",
    },
    {
        name: "Customer Name",
        location: "Gwalior",
        review:
            "Replace this sample with feedback from a real customer who used your service.",
    },
    {
        name: "Customer Name",
        location: "Gwalior",
        review:
            "Add a genuine testimonial describing the customer's experience.",
    },
];

function SectionHeading({ eyebrow, title, description, titleClassName = "", center = true }) {
    return (
        <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                {eyebrow}
            </p>
            <h2 className={`text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl ${titleClassName}`}>
                {title}
            </h2>
            <p className="mt-5 leading-7 text-slate-500">{description}</p>
        </div>
    );
}

// 2. HERO SECTION
function Hero() {
    const navigate = useNavigate();

    return (
        <section id="home" className="overflow-hidden bg-slate-950">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
                <div>
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm font-semibold text-blue-300">
                        <span className="h-2 w-2 rounded-full bg-blue-400" />
                        Your Local CCTV Security Partner
                    </div>

                    <h1 className="max-w-2xl text-4xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                        Protect What
                        <span className="block text-blue-400">Matters Most.</span>
                        Every Moment.
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                        Smart CCTV camera installation and security solutions for homes,
                        shops and businesses. Keep an eye on what matters, wherever you are.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <a
                            href="#contact"
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-4 font-bold text-white transition hover:bg-blue-500"
                        >
                            Get Free Consultation <ArrowRight size={19} />
                        </a>
                        {/* <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-full border border-slate-600 px-7 py-4 font-bold text-white transition hover:border-white"
            >
              Explore Services
            </a> */}
                        <button
                            onClick={() => navigate("/custom-booking")}
                            className="rounded-lg bg-blue-600 px-6 py-3
      font-semibold text-white hover:bg-blue-700"
                        >
                            Book Custom
                        </button>
                    </div>

                    <div className="mt-12 flex flex-wrap gap-7 border-t border-slate-800 pt-8">
                        <div>
                            <p className="text-2xl font-extrabold text-white">Home</p>
                            <p className="mt-1 text-sm text-slate-400">Security</p>
                        </div>
                        <div>
                            <p className="text-2xl font-extrabold text-white">Office</p>
                            <p className="mt-1 text-sm text-slate-400">Monitoring</p>
                        </div>
                        <div>
                            <p className="text-2xl font-extrabold text-white">Business</p>
                            <p className="mt-1 text-sm text-slate-400">Protection</p>
                        </div>
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute -inset-5 rounded-full bg-blue-600/20 blur-3xl" />
                    <div className="relative overflow-hidden rounded-3xl border border-slate-700 shadow-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1200"
                            alt="CCTV security camera"
                            className="h-[400px] w-full object-cover sm:h-[500px]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                        <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/20 bg-slate-900/80 p-5 backdrop-blur">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-600 p-3 text-white">
                                    <ShieldCheck size={25} />
                                </div>
                                <div>
                                    <p className="font-bold text-white">Your Safety, Our Priority</p>
                                    <p className="mt-1 text-sm text-slate-300">
                                        Professional security solutions
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// 2.1 NEED HELP SECTION
function NeedHelp() {
    return (
        <section className="px-5 pt-10 pb-12 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:p-8">
                <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
                        Need Help Choosing?
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                        Not sure what you need?
                    </h3>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                        Explore our ready-made CCTV packages for homes, shops and offices.
                        Find the right security solution without selecting every item individually.
                    </p>
                </div>

                <a
                    href="#packages"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700"
                >
                    Explore Packages
                    <ArrowRight size={18} />
                </a>
            </div>
        </section>
    );
}



// 3. TRUSTED SERVICES
function TrustedServices() {
    const items = [
        { icon: Home, title: "Home Security", text: "Protect your family and home." },
        { icon: Building2, title: "Office Security", text: "Monitor your workplace." },
        { icon: Store, title: "Commercial Security", text: "Secure shops and businesses." },
    ];

    return (
        <section className="bg-blue-600 py-12">
            <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-3 lg:px-8">
                {items.map(({ icon: Icon, title, text }) => (
                    <div key={title} className="flex items-center gap-4 text-white">
                        <div className="rounded-2xl bg-white/15 p-4">
                            <Icon size={30} />
                        </div>
                        <div>
                            <h3 className="font-bold">{title}</h3>
                            <p className="mt-1 text-sm text-blue-100">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// 4. POPULAR PRODUCTS
function PopularProducts() {
    const navigate = useNavigate();
    return (
        <section id="products" className="bg-white px-5 py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <SectionHeading
                    eyebrow="Our Products"
                    title="Explore Our Security Equipment"
                    description="Explore CCTV cameras and recording equipment suitable for different security requirements."
                />

                <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3" >
                    {products.map((product) => (
                        <article
                            key={product.name}
                            className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-2 hover:shadow-xl"
                            onClick={() => navigate("/custom-booking")}
                        >
                            <div className="relative h-64 overflow-hidden bg-slate-100" >
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow">
                                    {product.category}
                                </span>
                            </div>

                            <div className="p-7">
                                <h3 className="text-xl font-extrabold text-slate-900">
                                    {product.name}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                    {product.description}
                                </p>
                                <a
                                    href="#contact"
                                    className="mt-6 inline-flex items-center gap-2 font-bold text-blue-600 hover:text-blue-800"
                                >
                                    Enquire Now <ArrowRight size={17} />
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

// 5. OUR SERVICES
function OurServices() {
    return (
        <section id="services" className="bg-slate-50 px-5 py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <SectionHeading
                    eyebrow="What We Do"
                    title="Complete CCTV Security Services"
                    description="From selecting the right equipment to installation and maintenance, get assistance throughout your security setup."
                />

                <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {services.map(({ icon: Icon, title, description }) => (
                        <div
                            key={title}
                            className="rounded-3xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
                        >
                            <div className="mb-6 inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600">
                                <Icon size={29} />
                            </div>
                            <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-500">
                                {description}
                            </p>
                            <a
                                href="#contact"
                                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600"
                            >
                                Learn More <ChevronRight size={17} />
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}


// 6. CCTV PACKAGES

function Packages() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const sliderRef = useRef(null);

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const response = await axios.get(
                    `${import.meta.env.VITE_API_URL}/packages`
                );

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

    const cleanFeature = (feature) => {
        return String(feature)
            .replace(/^["']|["']$/g, "")
            .replace(/,+$/g, "")
            .trim();
    };

    if (loading) {
        return (
            <section id="packages" className="bg-white px-5 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                    <p className="mt-4 text-sm text-slate-500">
                        Loading security packages...
                    </p>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section id="packages" className="bg-white px-5 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl text-center">
                    <p className="font-medium text-red-600">{error}</p>
                </div>
            </section>
        );
    }

    return (
        <section id="packages" className="overflow-hidden bg-white px-5 py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Section Heading */}
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

                    <div className="max-w-2xl text-left [&_*]:text-left">
                        <SectionHeading
                            eyebrow="Security Packages"
                            title="Choose the Right Setup"
                            description="Explore CCTV packages for homes, offices and businesses. Compare the equipment and choose a setup that suits your security needs."
                        />
                    </div>

                    {/* Slider Controls */}
                    {packages.length > 1 && (
                        <div className="flex shrink-0 items-center gap-3">
                            <button
                                onClick={() => scrollSlider("prev")}
                                aria-label="Previous packages"
                                className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                            >
                                <ChevronLeft size={21} />
                            </button>

                            <button
                                onClick={() => scrollSlider("next")}
                                aria-label="Next packages"
                                className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                            >
                                <ChevronRight size={21} />
                            </button>
                        </div>
                    )}
                </div>

                {packages.length === 0 ? (
                    <div className="mt-14 rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                        <Video size={36} className="mx-auto text-slate-400" />
                        <p className="mt-4 font-semibold text-slate-600">
                            No packages available right now.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Package Slider */}
                        <div
                            ref={sliderRef}
                            className="mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-8 sm:gap-6 lg:gap-7"
                            style={{
                                scrollbarWidth: "thin",
                                scrollbarColor: "#cbd5e1 transparent",
                            }}
                        >
                            {packages.map((pkg, index) => {
                                const isPopular = pkg.isPopular === true;

                                const cardWidth =
                                    packages.length <= 2
                                        ? "lg:basis-[calc((100%-1.75rem)/2)]"
                                        : "lg:basis-[calc((100%-3.5rem)/3)]";

                                return (
                                    <div
                                        key={pkg._id}
                                        className={`relative flex min-h-[570px] w-[88%] shrink-0 snap-start flex-col rounded-3xl border p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-[65%] sm:p-8 lg:w-auto ${cardWidth} ${isPopular
                                            ? "border-blue-600 bg-slate-950 text-white shadow-lg shadow-blue-100"
                                            : "border-slate-200 bg-white text-slate-900 shadow-sm"
                                            }`}
                                    >
                                        {/* Popular Badge */}
                                        {isPopular && (
                                            <span className="absolute left-64 top-5 rounded-full bg-blue-600 px-4 py-2 text-[11px] font-extrabold tracking-wider text-white">
                                                POPULAR CHOICE
                                            </span>
                                        )}

                                        {/* Icon */}
                                        <div className={`mb-7 flex h-14 w-14 items-center justify-center rounded-2xl ${isPopular
                                            ? "bg-blue-100 text-blue-700"
                                            : "bg-blue-50 text-blue-600"
                                            }`}>
                                            <Video size={28} />
                                        </div>

                                        {/* Name */}
                                        <h3 className="text-2xl font-extrabold leading-tight">
                                            {pkg.name}
                                        </h3>

                                        {/* Description */}
                                        <p className={`mt-3 min-h-[60px] text-sm leading-6 ${isPopular
                                            ? "text-slate-300"
                                            : "text-slate-500"
                                            }`}>
                                            {pkg.description}
                                        </p>

                                        {/* Camera Count */}
                                        <div className="my-7 border-y border-slate-200/20 py-6">
                                            <p className="text-3xl font-black leading-tight">
                                                {pkg.cameras} CCTV Cameras
                                            </p>

                                            <p className={`mt-2 text-xs ${isPopular
                                                ? "text-slate-400"
                                                : "text-slate-500"
                                                }`}>
                                                Package configuration
                                            </p>
                                        </div>

                                        {/* Features */}
                                        <div className="flex-1 space-y-4">
                                            {pkg.features?.map((feature, i) => (
                                                <div
                                                    key={`${pkg._id}-${i}`}
                                                    className="flex items-start gap-3"
                                                >
                                                    <CheckCircle2
                                                        size={19}
                                                        className="mt-0.5 shrink-0 text-blue-500"
                                                    />

                                                    <span className={`text-sm leading-6 ${isPopular
                                                        ? "text-slate-200"
                                                        : "text-slate-600"
                                                        }`}>
                                                        {cleanFeature(feature)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Button */}
                                        <Link
                                            to={`/packages/${pkg._id}`}
                                            className={`mt-9 flex items-center justify-center gap-3 rounded-full px-5 py-4 text-sm font-bold transition ${isPopular
                                                ? "bg-blue-600 text-white hover:bg-blue-500"
                                                : "bg-slate-900 text-white hover:bg-blue-600"
                                                }`}
                                        >
                                            View Package Details
                                            <ArrowRight size={18} />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Scroll Indicator */}
                        <div className="mt-2 flex items-center justify-between">
                            <p className="text-xs text-slate-400">
                                Showing {packages.length} available packages
                            </p>

                            <p className="text-xs font-medium text-blue-600">
                                Swipe or scroll to explore →
                            </p>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}



// 7. WHY CHOOSE US
function WhyChooseUs() {
    const benefits = [
        {
            icon: Award,
            title: "Professional Installation",
            text: "Careful camera placement and system setup.",
        },
        {
            icon: Users,
            title: "Customer-Focused Service",
            text: "Solutions based on your property and needs.",
        },
        {
            icon: Zap,
            title: "Reliable Support",
            text: "Assistance with installation and troubleshooting.",
        },
        {
            icon: Lock,
            title: "Security-Focused Setup",
            text: "Help configure your CCTV system for your requirements.",
        },
    ];

    return (
        <section className="bg-slate-950 px-5 py-24 text-white lg:px-8">
            <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
                <div>
                    <SectionHeading
                        center={false}
                        eyebrow="Why Choose Us"
                        title="Security Solutions That Put You First"
                        titleClassName="!text-slate-300"
                        description="We focus on understanding your security requirements and helping you choose a suitable CCTV setup."
                    />

                    <a
                        href="#contact"
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-4 font-bold text-white hover:bg-blue-500"
                    >
                        Talk to Our Team <ArrowRight size={18} />
                    </a>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    {benefits.map(({ icon: Icon, title, text }) => (
                        <div
                            key={title}
                            className="rounded-2xl border border-slate-700 bg-slate-900 p-6"
                        >
                            <div className="mb-5 inline-flex rounded-xl bg-blue-600/15 p-3 text-blue-400">
                                <Icon size={27} />
                            </div>
                            <h3 className="font-bold">{title}</h3>
                            <p className="mt-3 text-sm leading-6 text-slate-400">{text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// 8. TESTIMONIALS
function Testimonials() {
    return (
        <section className="bg-slate-50 px-5 py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <SectionHeading
                    eyebrow="Customer Feedback"
                    title="What Our Customers Say"
                    description="Customer experiences help others make informed decisions about their security setup."
                />

                <div className="mt-14 grid gap-7 md:grid-cols-3">
                    {testimonials.map((item, index) => (
                        <article
                            key={index}
                            className="rounded-3xl border border-slate-200 bg-white p-8"
                        >
                            <div className="flex gap-1 text-amber-400">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star key={star} size={17} fill="currentColor" />
                                ))}
                            </div>

                            <p className="mt-6 leading-7 text-slate-600">"{item.review}"</p>

                            <div className="mt-7 flex items-center gap-3 border-t border-slate-100 pt-5">
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                                    {item.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                                    <p className="text-xs text-slate-500">{item.location}</p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                <p className="mt-5 text-center text-xs text-slate-400">
                    Sample testimonial cards – replace with genuine customer feedback before publishing.
                </p>
            </div>
        </section>
    );
}

// 9. CONTACT AND ENQUIRY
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

            // Save enquiry in MongoDB
            await axios.post(`${API_URL}/enquiries`, {
                name: form.name,
                phone: form.phone,
                service: form.service,
                requirement: form.message,
            });

            // Prepare WhatsApp message
            const whatsappMessage = `Hello, I want a CCTV enquiry.

Name: ${form.name}
Phone: ${form.phone}
Required Service: ${form.service}
Details: ${form.message || "Not provided"}`;

            const whatsappNumber = "919818504139";

            const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                whatsappMessage
            )}`;

            // Redirect the already-opened tab to WhatsApp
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
        <section id="contact" className="bg-white px-5 py-24 lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
                <div>
                    <SectionHeading
                        center={false}
                        eyebrow="Contact Us"
                        title="Let's Secure Your Property"
                        description="Tell us what you need. Our team can help you explore a suitable CCTV solution for your home, office or business."
                    />

                    <div className="mt-10 space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                                <Phone size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Call Us</p>
                                <p className="font-bold text-slate-900">
                                    +91 9876543210
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                                <MapPin size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Service Location</p>
                                <p className="font-bold text-slate-900">
                                    Gwalior, Madhya Pradesh
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                                <Clock size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Working Hours</p>
                                <p className="font-bold text-slate-900">
                                    Update business timings
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-3xl border border-slate-200 bg-slate-50 p-7 shadow-sm sm:p-9"
                >
                    <h3 className="text-2xl font-extrabold text-slate-900">
                        Request a Free Quote
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Submit your details and continue to WhatsApp.
                    </p>

                    <div className="mt-7 space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Full Name
                            </label>
                            <input
                                required
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter your name"
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Required Service
                            </label>
                            <select
                                required
                                name="service"
                                value={form.service}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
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
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Your Requirement
                            </label>
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Tell us about your requirement..."
                                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Submitting..."
                                : "Send Enquiry on WhatsApp"}
                            {!loading && <Send size={18} />}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}

// 10. FOOTER
function Footer() {
    return (
        <footer className="bg-slate-950 px-5 pb-8 pt-16 text-white lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 lg:grid-cols-4">
                <div>
                    <a href="#home" className="flex items-center gap-2">
                        <div className="rounded-xl bg-blue-600 p-3">
                            <ShieldCheck size={25} />
                        </div>
                        <span className="text-xl font-black">
                            Secure<span className="text-blue-400">Cam</span>
                        </span>
                    </a>
                    <p className="mt-6 max-w-xs text-sm leading-7 text-slate-400">
                        CCTV installation, repair and security solutions for homes, offices
                        and businesses in Gwalior.
                    </p>
                </div>

                <div>
                    <h3 className="font-bold">Quick Links</h3>
                    <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
                        <a className="hover:text-blue-400" href="#home">Home</a>
                        <a className="hover:text-blue-400" href="#products">Products</a>
                        <a className="hover:text-blue-400" href="#services">Services</a>
                        <a className="hover:text-blue-400" href="#packages">Packages</a>
                        <a className="hover:text-blue-400" href="#contact">Contact</a>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold">Our Services</h3>
                    <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
                        <span>CCTV Installation</span>
                        <span>CCTV Repair</span>
                        <span>Camera Maintenance</span>
                        <span>Remote Viewing Setup</span>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold">Get In Touch</h3>
                    <div className="mt-6 space-y-4 text-sm text-slate-400">
                        <p className="flex items-center gap-3">
                            <MapPin size={18} className="text-blue-400" />
                            Gwalior, Madhya Pradesh
                        </p>
                        <p className="flex items-center gap-3">
                            <Phone size={18} className="text-blue-400" />
                            +91 9876543210
                        </p>
                        <p className="flex items-center gap-3">
                            <Mail size={18} className="text-blue-400" />
                            example@gmail.com
                        </p>
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-14 max-w-7xl border-t border-slate-800 pt-7 text-center text-xs text-slate-500">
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

            {/* Floating WhatsApp shortcut – replace with actual number */}
            <a
                href="https://wa.me/919893166964"
                target="_blank"
                rel="noreferrer"
                aria-label="Hi welcome toSmart india security solutions! How can we assist you?"
                className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-xl transition hover:scale-110 hover:bg-green-600"
            >
                <MessageCircle size={27} />
            </a>
        </>
    );
}
