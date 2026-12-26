
const LocationMap = () => {
  const latitude = 26.1759759;
  const longitude = 78.1265510;

  const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}&z=12&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <section className="relative overflow-hidden bg-[#f7f6f2] py-20 sm:py-24">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-amber-200/30 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-orange-200/30 blur-[110px]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/70 px-4 py-2 shadow-sm backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              Find Us
            </span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-[#24251f] sm:text-4xl lg:text-5xl">
            We're Here in{" "}
            <span className="text-amber-600">Gwalior.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#77776e] sm:text-base">
            Looking for reliable CCTV installation and security solutions?
            Find our location and get directions to reach us.
          </p>
        </div>

        {/* Map container */}
        <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white/60 p-2 shadow-[0_25px_80px_-30px_rgba(50,40,20,0.2)] backdrop-blur-xl sm:p-3">

          {/* Map */}
          <div className="relative overflow-hidden rounded-[22px] bg-[#e9e7df]">
            <iframe
              title="SecureCam Location in Gwalior"
              src={mapUrl}
              width="100%"
              height="460"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full grayscale-[15%] sm:h-[500px]"
            />

            {/* Map label */}
            {/* <div className="absolute left-4 top-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-lg backdrop-blur-xl sm:left-6 sm:top-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </div>

              <div>
                <p className="text-sm font-bold text-[#292a24]">
                  SecureCam
                </p>
                <p className="text-xs text-[#85847b]">
                  Gwalior, Madhya Pradesh
                </p>
              </div>
            </div> */}

          </div>

          {/* Bottom information */}
          <div className="flex flex-col justify-between gap-5 px-4 py-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
            <div className="flex items-center gap-4">
              {/* <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#292a24] text-amber-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-6 w-6"
                >
                  <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div> */}

              <div>
                <h3 className="text-base font-bold text-[#292a24]">
                  SecureCam
                </h3>
                <p className="mt-1 text-sm text-[#85847b]">
                  CCTV & Security Solutions · Gwalior, India
                </p>
              </div>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#292a24] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-0.5 hover:bg-amber-600"
            >
              Get Directions

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>

        <p className="mt-5 text-center text-xs tracking-wide text-[#99988f]">
          Serving Gwalior with reliable surveillance and security solutions.
        </p>
      </div>
    </section>
  );
};

export default LocationMap;
