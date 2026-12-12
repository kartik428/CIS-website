
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Video,
  Phone,
} from "lucide-react";
import { packages } from "../data/packages.js";


function PackageDetails() {
  const { packageId } = useParams();

  const selectedPackage = packages.find(
    (pkg) => pkg.id === packageId
  );
 console.log("URL package ID:", packageId);
console.log("Imported packages:", packages);
console.log("Package IDs:", packages.map((pkg) => pkg.id));


console.log("Selected package:", selectedPackage);

  if (!selectedPackage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Package Not Found
        </h1>
        <Link
          to="/"
          className="mt-5 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          Browse Packages
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Hero */}
      <section className="bg-slate-950 px-5 py-16 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Packages
          </Link>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="rounded-full bg-blue-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                {selectedPackage.property}
              </span>

              <h1 className="mt-6 text-4xl font-black leading-tight sm:text-5xl">
                {selectedPackage.name}
              </h1>

              <p className="mt-5 max-w-xl leading-7 text-slate-300">
                {selectedPackage.description}
              </p>

              <div className="mt-8 flex items-center gap-3">
                <Video className="text-blue-400" size={24} />
                <span className="text-lg font-bold">
                  {selectedPackage.cameras}
                </span>
              </div>

              <Link
                to="/booking-form-request"
                state={{ selectedPackage: selectedPackage }}
                className="mt-9 inline-flex items-center gap-3 rounded-full bg-blue-600 px-7 py-4 font-bold text-white transition hover:bg-blue-500"
              >
                Request This Package - Free
                <ArrowRight size={19} />
              </Link>

              <p className="mt-4 text-sm text-slate-400">
                No advance payment. No online payment required.
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl">
              <img
                src={selectedPackage.image}
                alt={selectedPackage.name}
                className="h-80 w-full object-cover lg:h-[420px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Package Equipment */}
      <section className="px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Package Breakdown
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
              What's Included?
            </h2>

            <p className="mt-3 leading-7 text-slate-500">
              Here's an overview of the equipment included in this
              example configuration. Final specifications will be
              discussed before confirming your order.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {selectedPackage.equipment.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.name}
                  </h3>

                  <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {item.quantity}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {item.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-slate-900">
            Installation & Services
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {selectedPackage.features.map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <CheckCircle2 className="shrink-0 text-blue-600" size={21} />
                <span className="font-medium text-slate-700">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Booking */}
      <section className="px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-blue-600 p-8 text-white sm:p-12">
          <div className="flex flex-col items-center text-center">
            <ShieldCheck size={42} />

            <h2 className="mt-5 text-3xl font-extrabold">
              Ready to Secure Your Property?
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-blue-100">
              Submit a free booking request. Our team will contact you
              to discuss camera placement, equipment and final pricing.
            </p>

            <Link
              to="/booking-form-request"
              state={{ selectedPackage: selectedPackage }}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-bold text-blue-700 transition hover:bg-blue-50"
            >
              Book This Package for Free
              <ArrowRight size={18} />
            </Link>

            <p className="mt-4 text-sm text-blue-100">
              <Phone size={14} className="mr-1 inline" />
              No payment required to submit your request.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PackageDetails;
