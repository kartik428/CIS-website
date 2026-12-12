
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
  Loader2
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const categoryIcons = {
  cameras: Camera,
  camera: Camera,
  "dvr / nvr": Monitor,
  "hard disk": HardDrive,
  "wire / cable": Cable,
  "power supply": Plug,
  accessories: Package
};

const getCategoryIcon = (title = "") => {
  return categoryIcons[title.toLowerCase()] || Package;
};

function CustomBooking() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch categories using Axios
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/categories`);

      const categoryData = response.data.categories || [];

      const activeCategories = categoryData
        .filter((category) => category.isActive)
        .sort(
          (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
        );

      setCategories(activeCategories);

    } catch (err) {
      console.error("Category fetch error:", err);

      setError(
        err.response?.data?.message || "Failed to load categories."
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
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">

        <button
          onClick={() => navigate("/")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Build Your CCTV Package
          </h1>

          <p className="mt-3 text-slate-500">
            Select the materials you need and request a customized quotation.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchCategories}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && categories.length === 0 && (
          <div className="py-16 text-center">
            <Package
              size={40}
              className="mx-auto mb-3 text-slate-400"
            />

            <p className="text-slate-500">
              No categories available right now.
            </p>
          </div>
        )}

        {/* Category Cards */}
        {!loading && !error && categories.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.title);

              return (
                <div
                  key={category._id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-48 overflow-hidden">
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-slate-100">
                        <Icon size={55} className="text-slate-400" />
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-lg bg-white text-blue-600 shadow-md">
                      <Icon size={24} />
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {category.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {category.metaDescription ||
                        "Explore our CCTV products and materials."}
                    </p>

                    <button
                      onClick={() => handleCategoryClick(category)}
                      className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      View More →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

export default CustomBooking;
