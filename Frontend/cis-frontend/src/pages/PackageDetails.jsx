
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Video,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function PackageDetails() {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/packages`);

        const packageData = response.data?.packages || [];

        const activePackages = packageData.filter(
          (pkg) => pkg.isActive !== false
        );

        setPackages(activePackages);

        const selected = activePackages.find(
          (pkg) => pkg._id === packageId
        );

        if (packageId && !selected) {
          setSelectedPackage(null);
          setError("Package not found or currently unavailable.");
          return;
        }

        setSelectedPackage(selected || activePackages[0] || null);
      } catch (err) {
        console.error("Package fetching error:", err);
        setError("Unable to load package details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (!API_URL) {
      setError("API configuration is missing.");
      setLoading(false);
      return;
    }

    fetchPackages();
  }, [packageId]);

  const handlePackageSelect = (pkg) => {
    if (!pkg?._id) return;
    navigate(`/packages/${pkg._id}`);
  };

  const handleBooking = () => {
    if (!selectedPackage) return;

    navigate("/booking-form-request", {
      state: {
        selectedPackage,
      },
    });
  };

  const scrollPackages = (direction) => {
    sliderRef.current?.scrollBy({
      left: direction === "next" ? 320 : -320,
      behavior: "smooth",
    });
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f6f2]">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />
        <div className="absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-orange-200/30 blur-[100px]" />
        <div className="relative flex flex-col items-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-amber-200 border-t-amber-600" />
          <p className="text-sm font-medium text-stone-500">
            Loading package details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !selectedPackage) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f7f6f2] px-5 text-center">
        <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-stone-200 bg-white shadow-sm">
          <Camera size={34} className="text-stone-400" />
        </div>
        <h2 className="relative mt-6 max-w-md text-xl font-bold text-[#252823]">
          {error || "No packages available"}
        </h2>
        <Link
          to="/"
          className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-[#242824] px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>
    );
  }

  const features = Array.isArray(selectedPackage.features)
    ? selectedPackage.features
    : [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f6f2] px-4 py-8 sm:px-6 lg:py-12">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-32 top-20 h-[420px] w-[420px] rounded-full bg-amber-200/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-[35%] h-[420px] w-[420px] rounded-full bg-orange-200/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-stone-300/20 blur-[110px]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Back navigation */}
        <div className="mb-7 flex items-center justify-between">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-amber-700"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white transition group-hover:border-amber-300 group-hover:bg-amber-50">
              <ArrowLeft size={16} />
            </span>
            Back to Home
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-xs font-semibold text-stone-500 sm:flex">
            <ShieldCheck size={15} className="text-amber-700" />
            Secure CCTV Solutions
          </div>
        </div>

        {/* Main package section */}
        <div className="overflow-hidden rounded-[2rem] border border-[#e9e4da] bg-white shadow-[0_24px_80px_rgba(45,38,25,0.07)]">
          <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
            {/* Image section */}
            <div className="relative min-h-[320px] overflow-hidden bg-[#eae6dc] sm:min-h-[440px] lg:min-h-[620px]">
              {selectedPackage.image ? (
                <img
                  src={selectedPackage.image}
                  alt={selectedPackage.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/60 bg-white/50 backdrop-blur-md">
                    <Camera size={42} className="text-stone-400" />
                  </div>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#171b18]/80 via-[#171b18]/10 to-black/10" />

              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-2.5 text-[10px] font-bold tracking-[0.16em] text-white backdrop-blur-md sm:left-7 sm:top-7">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                CCTV SECURITY PACKAGE
              </div>

              <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-9 sm:left-9">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  <Sparkles size={14} />
                  Complete security setup
                </div>
                <h2 className="max-w-md text-2xl font-bold leading-tight sm:text-3xl">
                  Protect what matters most.
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/75">
                  Reliable CCTV installation solutions for your home and
                  business.
                </p>
              </div>
            </div>

            {/* Package information */}
            <div className="flex flex-col p-6 sm:p-9 lg:p-10">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
                  <span className="h-px w-6 bg-amber-600" />
                  Package Details
                </div>

                <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#242824] sm:text-4xl">
                  {selectedPackage.name}
                </h1>

                <p className="mt-4 text-sm leading-7 text-stone-500">
                  {selectedPackage.description}
                </p>
              </div>

              {/* Package highlights */}
              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-amber-100 bg-[#fbf7ed] p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-amber-800">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100">
                      <Video size={17} />
                    </div>
                    <span className="text-xs font-semibold text-stone-600">
                      Cameras
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#252923]">
                    {selectedPackage.cameras || 0}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    Included in package
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-[#f8f8f6] p-4 sm:p-5">
                  <p className="text-xs font-semibold text-stone-500">
                    Package Price
                  </p>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#252923] sm:text-3xl">
                    {formatPrice(selectedPackage.price)}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    Package estimate
                  </p>
                </div>
              </div>

              {/* Features */}
              <div className="mt-8">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[#252923]">
                    What's Included
                  </h2>
                  {features.length > 0 && (
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-800">
                      {features.length} FEATURES
                    </span>
                  )}
                </div>

                {features.length > 0 ? (
                  <div className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                    {features.map((feature, index) => (
                      <div
                        key={`${selectedPackage._id}-${index}`}
                        className="flex items-start gap-2.5 text-sm leading-6 text-stone-600"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-1 shrink-0 text-amber-700"
                        />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-stone-400">
                    Package features will be updated soon.
                  </p>
                )}
              </div>

              {/* Booking action */}
              <div className="mt-auto pt-9">
                <button
                  onClick={handleBooking}
                  className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-[#242824] px-6 py-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(36,40,36,0.15)] transition duration-300 hover:-translate-y-0.5 hover:bg-amber-700 hover:shadow-[0_12px_28px_rgba(180,110,25,0.2)]"
                >
                  Book This Package
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition group-hover:translate-x-1 group-hover:bg-white/20">
                    <ArrowRight size={16} />
                  </span>
                </button>

                <p className="mt-3 text-center text-xs leading-5 text-stone-400">
                  Submit a booking request and our team will contact you.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Other packages */}
        {packages.length > 1 && (
          <section className="mt-12 pb-5">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
                  <span className="h-px w-5 bg-amber-600" />
                  Find your setup
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#252923] sm:text-2xl">
                  Explore Other Packages
                </h2>
                <p className="mt-1.5 text-sm text-stone-500">
                  Compare and choose another setup.
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => scrollPackages("prev")}
                  aria-label="Previous packages"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                >
                  <ChevronLeft size={19} />
                </button>

                <button
                  onClick={() => scrollPackages("next")}
                  aria-label="Next packages"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div
              ref={sliderRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {packages
                .filter((pkg) => pkg._id !== selectedPackage._id)
                .map((pkg) => (
                  <button
                    key={pkg._id}
                    type="button"
                    onClick={() => handlePackageSelect(pkg)}
                    className="group flex w-[270px] shrink-0 snap-start items-center gap-4 rounded-2xl border border-stone-200/90 bg-white p-3.5 text-left shadow-[0_5px_20px_rgba(40,35,25,0.03)] transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[0_12px_30px_rgba(40,35,25,0.08)] sm:w-[300px]"
                  >
                    <div className="relative h-[82px] w-[82px] shrink-0 overflow-hidden rounded-xl bg-[#f0eee8]">
                      {pkg.image ? (
                        <img
                          src={pkg.image}
                          alt={pkg.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Camera size={28} className="text-stone-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-[#252923] transition group-hover:text-amber-800">
                        {pkg.name}
                      </h3>
                      <p className="mt-1.5 text-sm font-extrabold text-amber-800">
                        {formatPrice(pkg.price)}
                      </p>
                      <p className="mt-1 text-xs text-stone-400">
                        {pkg.cameras || 0} Cameras
                      </p>
                    </div>

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-50 text-stone-400 transition group-hover:bg-amber-100 group-hover:text-amber-800">
                      <ArrowRight size={16} />
                    </div>
                  </button>
                ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default PackageDetails;
