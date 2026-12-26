
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Camera,
  HardDrive,
  Cable,
  Monitor,
  Plug,
  Package,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  Layers3,
  Sparkles,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const categoryIcons = {
  cameras: Camera,
  camera: Camera,
  "dvr / nvr": Monitor,
  "hard disk": HardDrive,
  "wire / cable": Cable,
  "power supply": Plug,
  accessories: Package,
};

const getCategoryIcon = (title = "") => {
  const normalizedTitle = title.toLowerCase();

  const matchedKey = Object.keys(categoryIcons).find((key) =>
    normalizedTitle.includes(key)
  );

  return matchedKey ? categoryIcons[matchedKey] : Package;
};

const categoryImages = {
  cameras:
    "https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=1200&q=85",
  camera:
    "https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=1200&q=85",
  "dvr / nvr":
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85",
  "hard disk":
    "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=85",
  "wire / cable":
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=85",
  "power supply":
    "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&q=85",
  accessories:
    "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=85",
};

const getCategoryImage = (title = "", image = "") => {
  if (image) return image;

  const normalizedTitle = title.toLowerCase();

  const matchedKey = Object.keys(categoryImages).find((key) =>
    normalizedTitle.includes(key)
  );

  return matchedKey ? categoryImages[matchedKey] : null;
};

const CustomBooking = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/categories`);

      const categoryData = response.data.categories || [];

      const activeCategories = categoryData
        .filter((category) => category.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder);

      setCategories(activeCategories);
    } catch (err) {
      console.error("Category fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCategoryClick = (category) => {
    navigate(`/custom-booking/${category.slug}`);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f4f0] text-slate-900">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-amber-200/30 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-[650px] h-96 w-96 rounded-full bg-stone-300/40 blur-[120px]" />

      {/* Navigation */}
      <header className="relative z-10 border-b border-slate-200/70 bg-[#f5f4f0]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">

          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-3 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:-translate-x-1 group-hover:border-amber-300">
              <ArrowLeft size={17} />
            </span>
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-4 py-2">
            <ShieldCheck size={15} className="text-amber-700" />
            <span className="text-xs font-semibold tracking-wide text-amber-800">
              SECURECAM CONFIGURATOR
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-8 md:px-8 md:pt-12">

        {/* Hero */}
        <section className="relative mb-16 overflow-hidden rounded-[2rem] bg-[#171a1c] shadow-2xl shadow-slate-900/10">

          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=2000&q=90')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#111719] via-[#171a1c]/90 to-[#171a1c]/40" />
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-amber-500/15 blur-[100px]" />

          <div className="relative grid items-center gap-10 px-7 py-14 md:grid-cols-[1.3fr_0.7fr] md:px-14 md:py-20">

            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
                <Sparkles size={14} className="text-amber-300" />
                <span className="text-xs font-medium tracking-widest text-white/80">
                  BUILD YOUR OWN SECURITY SYSTEM
                </span>
              </div>

              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-white md:text-6xl">
                Build a security
                <span className="block text-amber-300">
                  system your way.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
                Choose the components you need, explore available products
                and create a CCTV setup designed around your space.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm text-white backdrop-blur-md">
                  <Camera size={17} className="text-amber-300" />
                  Choose components
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm text-white backdrop-blur-md">
                  <Layers3 size={17} className="text-amber-300" />
                  Customize your setup
                </div>
              </div>
            </div>

            <div className="hidden md:flex md:justify-end">
              <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300 text-slate-950">
                  <ShieldCheck size={27} />
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  Your security
                </p>

                <h3 className="mt-2 text-2xl font-semibold text-white">
                  Starts here.
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Select the right equipment for your home, shop or office.
                </p>

                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full bg-amber-300" />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Explore components to get started
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Section heading */}
        <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              <span className="h-px w-8 bg-amber-600" />
              COMPONENT COLLECTION
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Explore categories
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Start with a category below. Find the equipment you need and
              build your custom CCTV quotation.
            </p>
          </div>

          {!loading && !error && (
            <div className="flex w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Layers3 size={19} />
              </div>
              <div>
                <p className="text-xl font-bold leading-none text-slate-900">
                  {categories.length.toString().padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Available categories
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
              >
                <div className="h-56 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                  <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <RefreshCw size={25} />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-slate-900">
              Categories couldn't be loaded
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {error}
            </p>

            <button
              onClick={fetchCategories}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Package size={28} />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-slate-900">
              No categories available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Please check back later for available CCTV components.
            </p>
          </div>
        )}

        {/* Category cards */}
        {!loading && !error && categories.length > 0 && (
          <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {categories.map((category, index) => {
              const Icon = getCategoryIcon(category.title);
              const image = getCategoryImage(
                category.title,
                category.image
              );

              const isFeatured = index === 0;

              return (
                <button
                  key={category._id}
                  onClick={() => handleCategoryClick(category)}
                  className={`group relative flex min-h-[390px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white text-left shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-amber-300 hover:shadow-2xl hover:shadow-slate-900/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50 ${
                    isFeatured ? "lg:col-span-2" : ""
                  }`}
                >
                  {/* Image area */}
                  <div
                    className={`relative w-full overflow-hidden bg-[#252a2c] ${
                      isFeatured ? "h-64 md:h-80" : "h-56"
                    }`}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={category.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-110 group-hover:opacity-95"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-950">
                        <Icon
                          size={isFeatured ? 90 : 72}
                          strokeWidth={1}
                          className="text-amber-200/70 transition duration-500 group-hover:scale-110 group-hover:text-amber-300"
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111719] via-[#111719]/25 to-transparent" />

                    <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-white backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                      CATEGORY {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition duration-300 group-hover:rotate-12 group-hover:bg-amber-300 group-hover:text-slate-950">
                      <Icon size={20} />
                    </div>

                    <div className="absolute bottom-5 left-6 right-6">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                        {isFeatured ? "Featured collection" : "Explore collection"}
                      </p>

                      <h3 className={`font-semibold tracking-tight text-white ${
                        isFeatured ? "text-3xl md:text-4xl" : "text-2xl"
                      }`}>
                        {category.title}
                      </h3>
                    </div>
                  </div>

                  {/* Card content */}
                  <div className="flex flex-1 flex-col justify-between gap-6 p-6 md:p-7">
                    <div>
                      <p className="line-clamp-2 text-sm leading-6 text-slate-500">
                        {category.metaDescription ||
                          `Explore our ${category.title} collection and find the right components for your CCTV installation.`}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          SecureCam collection
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          Explore category
                        </p>
                      </div>

                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f4f1e9] text-slate-800 transition duration-300 group-hover:bg-amber-300 group-hover:text-slate-950">
                        <ArrowUpRight size={20} />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom note */}
        {!loading && !error && categories.length > 0 && (
          <div className="mt-12 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/70 p-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <ShieldCheck size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Need help choosing your components?
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Our team can help you plan the right CCTV setup.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/")}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Back to Home
              <ArrowRight size={16} />
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default CustomBooking;
