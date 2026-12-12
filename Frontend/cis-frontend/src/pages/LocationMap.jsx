
const LocationMap = () => {
  const latitude = 26.1759759;
  const longitude = 78.1265510;

  const mapUrl =
    `https://www.google.com/maps?q=${latitude},${longitude}&z=12&output=embed`;

  const directionsUrl =
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Find Us
          </p>

          <h2 className="text-3xl font-bold text-slate-900">
            Our Location in Gwalior
          </h2>

          <p className="mt-3 text-slate-500">
            Visit us for reliable CCTV and security solutions.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Gwalior City Map */}
          <iframe
            title="SecureCam Location in Gwalior"
            src={mapUrl}
            width="100%"
            height="500"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />

          <div className="flex flex-col items-center justify-between gap-4 p-5 sm:flex-row">
            <div>
              <h3 className="font-semibold text-slate-900">
                SecureCam
              </h3>
              <p className="text-sm text-slate-500">
                Gwalior, Madhya Pradesh, India
              </p>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Get Directions
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};

export default LocationMap;
