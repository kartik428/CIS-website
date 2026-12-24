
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !selectedPackage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <Camera size={42} className="text-slate-400" />
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          {error || "No packages available"}
        </h2>
        <Link
          to="/"
          className="mt-5 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const features = Array.isArray(selectedPackage.features)
    ? selectedPackage.features
    : [];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl">

        {/* Back navigation */}
        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Package preview */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid lg:grid-cols-2">

            {/* Package image */}
            <div className="relative min-h-[260px] bg-slate-100 lg:min-h-[480px]">
              {selectedPackage.image ? (
                <img
                  src={selectedPackage.image}
                  alt={selectedPackage.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center">
                  <Camera size={70} className="text-slate-300" />
                </div>
              )}

              <div className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-blue-700 shadow-sm">
                CCTV SECURITY PACKAGE
              </div>
            </div>

            {/* Package information */}
            <div className="flex flex-col p-6 sm:p-9 lg:p-10">

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                  Package Details
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {selectedPackage.name}
                </h1>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {selectedPackage.description}
                </p>
              </div>

              {/* Price and camera information */}
              <div className="mt-7 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Video size={19} />
                    <span className="text-xs font-semibold">Cameras</span>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {selectedPackage.cameras || 0}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Package Price
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {formatPrice(selectedPackage.price)}
                  </p>
                </div>
              </div>

              {/* Features */}
              <div className="mt-8">
                <h2 className="text-base font-bold text-slate-900">
                  What's Included
                </h2>

                {features.length > 0 ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {features.map((feature, index) => (
                      <div
                        key={`${selectedPackage._id}-${index}`}
                        className="flex items-start gap-2.5 text-sm text-slate-600"
                      >
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 shrink-0 text-blue-600"
                        />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-400">
                    Package features will be updated soon.
                  </p>
                )}
              </div>

              {/* Booking button */}
              <div className="mt-auto pt-9">
                <button
                  onClick={handleBooking}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
                >
                  Book This Package
                  <ArrowRight size={18} />
                </button>

                <p className="mt-3 text-center text-xs text-slate-400">
                  Submit a booking request and our team will contact you.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Other packages */}
        {packages.length > 1 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Explore Other Packages
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Compare and choose another setup.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => scrollPackages("prev")}
                  aria-label="Previous packages"
                  className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-blue-600 hover:text-blue-600"
                >
                  <ChevronLeft size={19} />
                </button>

                <button
                  onClick={() => scrollPackages("next")}
                  aria-label="Next packages"
                  className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-blue-600 hover:text-blue-600"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div
              ref={sliderRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
            >
              {packages
                .filter((pkg) => pkg._id !== selectedPackage._id)
                .map((pkg) => (
                  <button
                    key={pkg._id}
                    type="button"
                    onClick={() => handlePackageSelect(pkg)}
                    className="flex w-[250px] shrink-0 snap-start items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-400 hover:shadow-md sm:w-[290px]"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {pkg.image ? (
                        <img
                          src={pkg.image}
                          alt={pkg.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Camera size={28} className="text-slate-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {pkg.name}
                      </h3>
                      <p className="mt-1 text-sm font-bold text-blue-600">
                        {formatPrice(pkg.price)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {pkg.cameras || 0} Cameras
                      </p>
                    </div>

                    <ArrowRight
                      size={17}
                      className="shrink-0 text-slate-400"
                    />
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
