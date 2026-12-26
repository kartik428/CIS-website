
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Package,
  Camera,
  RefreshCw,
  ShieldCheck,
  Layers3,
  Sparkles,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function SubCategories() {
  const navigate = useNavigate();
  const { category: categorySlug } = useParams();

  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories and subcategories
  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoryResponse, subcategoryResponse] =
        await Promise.all([
          axios.get(`${API_URL}/categories`),
          axios.get(`${API_URL}/subcategories`),
        ]);

      const categoryData = categoryResponse.data.categories || [];

      const selectedCategory = categoryData.find(
        (item) =>
          item.slug?.trim().toLowerCase() ===
          categorySlug?.trim().toLowerCase()
      );

      if (!selectedCategory) {
        setCategory(null);
        setSubcategories([]);
        setError("Category not found.");
        return;
      }

      setCategory(selectedCategory);

      const subcategoryData =
        subcategoryResponse.data.subcategories || [];

      const filteredSubcategories = subcategoryData
        .filter(
          (subcategory) =>
            subcategory.isActive &&
            subcategory.category?.slug === selectedCategory.slug
        )
        .sort(
          (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
        );

      setSubcategories(filteredSubcategories);
    } catch (err) {
      console.error("Subcategory fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load subcategories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, [categorySlug]);

  // Fetch products belonging to selected subcategory
  const handleSubcategoryClick = async (subcategory) => {
    try {
      setProductsLoading(true);
      setError("");
      setProducts([]);
      setSelectedSubcategory(subcategory);

      const response = await axios.get(`${API_URL}/products`);

      const productData = response.data.products || [];

      const filteredProducts = productData.filter((product) => {
        const productSubcategoryId =
          typeof product.subcategory === "object"
            ? product.subcategory?._id
            : product.subcategory;

        return (
          productSubcategoryId?.toString() ===
            subcategory._id.toString() &&
          product.isActive
        );
      });

      setProducts(filteredProducts);
    } catch (err) {
      console.error("Product fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load products."
      );
    } finally {
      setProductsLoading(false);
    }
  };

  // Back to subcategories
  const handleBackToSubcategories = () => {
    setSelectedSubcategory(null);
    setProducts([]);
    setError("");
  };

  // Navigate using actual Product ID
  const handleProductClick = (product) => {
    navigate(`/custom-booking/${categorySlug}/${product._id}`);
  };

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f4f0] text-slate-900">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-amber-200/30 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-[700px] h-96 w-96 rounded-full bg-stone-300/40 blur-[120px]" />

      {/* Navigation */}
      <header className="relative z-10 border-b border-slate-200/70 bg-[#f5f4f0]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">

          <button
            onClick={
              selectedSubcategory
                ? handleBackToSubcategories
                : () => navigate("/custom-booking")
            }
            className="group flex items-center gap-3 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:-translate-x-1 group-hover:border-amber-300">
              <ArrowLeft size={17} />
            </span>

            {selectedSubcategory
              ? "Back to Subcategories"
              : "Back to Categories"}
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
        <section className="relative mb-12 overflow-hidden rounded-[2rem] bg-[#171a1c] shadow-2xl shadow-slate-900/10">

          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=2000&q=90')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#111719] via-[#171a1c]/90 to-[#171a1c]/40" />
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-amber-500/15 blur-[100px]" />

          <div className="relative grid items-center gap-8 px-7 py-12 md:grid-cols-[1.3fr_0.7fr] md:px-12 md:py-16">

            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
                <Sparkles size={14} className="text-amber-300" />
                <span className="text-xs font-medium tracking-widest text-white/80">
                  CUSTOM CCTV CONFIGURATION
                </span>
              </div>

              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-white md:text-5xl">
                {selectedSubcategory
                  ? "Choose your equipment."
                  : "Find the right components."}

                <span className="mt-1 block text-amber-300">
                  Build it your way.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
                {selectedSubcategory
                  ? `Explore available ${selectedSubcategory.title} products and choose the equipment that fits your security requirements.`
                  : "Explore equipment collections, compare available components and create a CCTV setup that works for your space."}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <span className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-md">
                  <ShieldCheck size={16} className="text-amber-300" />
                  Quality equipment
                </span>

                <span className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-md">
                  <Layers3 size={16} className="text-amber-300" />
                  Custom selection
                </span>
              </div>
            </div>

            <div className="hidden justify-end md:flex">
              <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300 text-slate-950">
                  {selectedSubcategory ? (
                    <ShoppingBag size={27} />
                  ) : (
                    <Camera size={27} />
                  )}
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  {selectedSubcategory
                    ? "Selected collection"
                    : "Your next step"}
                </p>

                <h3 className="mt-2 text-2xl font-semibold text-white">
                  {selectedSubcategory
                    ? selectedSubcategory.title
                    : category?.title || "Choose a collection"}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  {selectedSubcategory
                    ? "Discover available products and their details."
                    : "Browse components to start building your CCTV package."}
                </p>

                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-amber-300 transition-all ${
                      selectedSubcategory ? "w-full" : "w-1/2"
                    }`}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Custom security configuration
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <button
            onClick={() => navigate("/custom-booking")}
            className="font-medium text-slate-500 transition hover:text-amber-700"
          >
            Categories
          </button>

          <ChevronRight size={15} className="text-slate-400" />

          <span className="font-medium text-slate-700">
            {category?.title || "Collection"}
          </span>

          {selectedSubcategory && (
            <>
              <ChevronRight size={15} className="text-slate-400" />
              <span className="font-semibold text-amber-700">
                {selectedSubcategory.title}
              </span>
            </>
          )}
        </div>

        {/* Section heading */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              <span className="h-px w-8 bg-amber-600" />
              {selectedSubcategory
                ? "PRODUCT COLLECTION"
                : "COMPONENT COLLECTION"}
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              {selectedSubcategory
                ? selectedSubcategory.title
                : "Explore subcategories"}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
              {selectedSubcategory
                ? "Choose a product to view its specifications and continue your custom quotation."
                : "Select a component type to explore the products available for your CCTV installation."}
            </p>
          </div>

          {!loading && !productsLoading && !error && (
            <div className="flex w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                {selectedSubcategory ? (
                  <ShoppingBag size={19} />
                ) : (
                  <Layers3 size={19} />
                )}
              </div>

              <div>
                <p className="text-xl font-bold leading-none text-slate-900">
                  {(selectedSubcategory
                    ? products.length
                    : subcategories.length
                  )
                    .toString()
                    .padStart(2, "0")}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedSubcategory
                    ? "Available products"
                    : "Available collections"}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Initial loading */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
              >
                <div className="h-56 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                  <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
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
              Something went wrong
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {error}
            </p>

            <button
              onClick={
                selectedSubcategory
                  ? () => handleSubcategoryClick(selectedSubcategory)
                  : fetchSubcategories
              }
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {/* Subcategory cards - all equal size */}
        {!loading &&
          !error &&
          !selectedSubcategory &&
          subcategories.length > 0 && (
            <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {subcategories.map((subcategory, index) => (
                <button
                  key={subcategory._id}
                  onClick={() => handleSubcategoryClick(subcategory)}
                  className="group flex min-h-[390px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white text-left shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-amber-300 hover:shadow-2xl hover:shadow-slate-900/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
                >
                  {/* Image */}
                  <div className="relative h-56 w-full shrink-0 overflow-hidden bg-[#252a2c]">
                    {subcategory.image ? (
                      <img
                        src={subcategory.image}
                        alt={subcategory.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-110 group-hover:opacity-100"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-950">
                        <Camera
                          size={75}
                          strokeWidth={1}
                          className="text-amber-200/70 transition duration-500 group-hover:scale-110"
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111719] via-[#111719]/20 to-transparent" />

                    <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-white backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                      COLLECTION {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition group-hover:rotate-12 group-hover:bg-amber-300 group-hover:text-slate-950">
                      <Package size={20} />
                    </div>

                    <div className="absolute bottom-5 left-6 right-6">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                        Explore collection
                      </p>

                      <h3 className="line-clamp-1 text-2xl font-semibold tracking-tight text-white">
                        {subcategory.title}
                      </h3>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col justify-between gap-6 p-6">
                    <p className="line-clamp-2 min-h-[48px] text-sm leading-6 text-slate-500">
                      {subcategory.description ||
                        "Explore our CCTV products and materials for your security installation."}
                    </p>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          SecureCam collection
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          Explore products
                        </p>
                      </div>

                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f4f1e9] text-slate-800 transition group-hover:bg-amber-300 group-hover:text-slate-950">
                        <ArrowUpRight size={20} />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

        {/* No subcategories */}
        {!loading &&
          !error &&
          !selectedSubcategory &&
          subcategories.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Package size={28} />
              </div>

              <h3 className="mt-5 text-xl font-semibold text-slate-900">
                No collections available
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                There are currently no subcategories in this category.
              </p>
            </div>
          )}

        {/* Products loading */}
        {selectedSubcategory && productsLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
              >
                <div className="h-56 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-6">
                  <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Products */}
        {selectedSubcategory &&
          !productsLoading &&
          !error &&
          products.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product, index) => (
                <div
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-amber-300 hover:shadow-2xl hover:shadow-slate-900/10"
                >
                  {/* Product image */}
                  <div className="relative h-64 overflow-hidden bg-[#252a2c]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-110 group-hover:opacity-100"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-950">
                        <Camera
                          size={75}
                          strokeWidth={1}
                          className="text-amber-200/70 transition duration-500 group-hover:scale-110"
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111719]/80 via-transparent to-black/10" />

                    <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-white backdrop-blur-md">
                      PRODUCT {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md">
                      <ShoppingBag size={18} />
                    </div>

                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                        {selectedSubcategory.title}
                      </p>

                      <h3 className="mt-2 line-clamp-2 text-2xl font-semibold text-white">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  {/* Product details */}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
                      {product.description ||
                        "Explore product details and specifications."}
                    </p>

                    <div className="my-5 flex items-end justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Product price
                        </p>

                        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                          <span className="mr-0.5 text-lg font-medium text-amber-700">
                            ₹
                          </span>
                          {formatCurrency(product.price)}
                        </p>
                      </div>

                      <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                        Available
                      </span>
                    </div>

                    <button
                      onClick={() => handleProductClick(product)}
                      className="mt-auto flex w-full items-center justify-between rounded-xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-amber-400 hover:text-slate-950"
                    >
                      <span>View product details</span>
                      <ArrowUpRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* No products */}
        {selectedSubcategory &&
          !productsLoading &&
          !error &&
          products.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <ShoppingBag size={28} />
              </div>

              <h3 className="mt-5 text-xl font-semibold text-slate-900">
                No products available
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                There are currently no products in this collection.
              </p>

              <button
                onClick={handleBackToSubcategories}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                <ArrowLeft size={16} />
                Browse other collections
              </button>
            </div>
          )}

        {/* Bottom assistance section */}
        {!loading && !error && (
          <div className="mt-12 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/70 p-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">
                  Need help choosing your equipment?
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Find the right components for your installation.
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
}

export default SubCategories;
