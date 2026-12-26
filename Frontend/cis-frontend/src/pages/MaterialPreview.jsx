
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  getCartItems,
  saveCartItems,
} from "../utils/cart.js";

import {
  ArrowLeft,
  ShoppingCart,
  Check,
  Loader2,
  RefreshCw,
  Package,
  Minus,
  Plus,
  Tag,
  Layers,
  Building2,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function MaterialPreview() {
  const { category, productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError("");
      setProduct(null);

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await axios.get(
        `${API_URL.replace(/\/$/, "")}/products/${productId}`
      );

      const productData = response.data.product;

      if (!productData) {
        throw new Error("Product not found.");
      }

      setProduct(productData);
      setQuantity(1);
      setAdded(false);
    } catch (err) {
      console.error("Product fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load product details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const productName = product?.name || "Product";
  const productPrice = Number(product?.price || 0);
  const productImage = product?.image || "";

  const productAttributes = Array.isArray(product?.attributes)
    ? product.attributes
    : [];

  const totalPrice = productPrice * quantity;

  const handleAddToQuotation = () => {
    if (!product || quantity < 1) return;

    try {
      const cartItems = getCartItems();

      const existingIndex = cartItems.findIndex(
        (item) => String(item.productId) === String(product._id)
      );

      if (existingIndex !== -1) {
        cartItems[existingIndex].quantity += quantity;

        cartItems[existingIndex].total =
          Number(cartItems[existingIndex].price) *
          cartItems[existingIndex].quantity;
      } else {
        cartItems.push({
          productId: product._id,
          category: category,
          name: productName,
          image: productImage,
          price: productPrice,
          unit: "item",
          quantity,
          options: {},
          attributes: productAttributes,
          total: totalPrice,
        });
      }

      saveCartItems(cartItems);
      setAdded(true);
    } catch (err) {
      console.error("Quotation cart error:", err);
      setError("Unable to add this product to quotation.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f4f0]">
        <Loader2
          size={32}
          className="mb-4 animate-spin text-amber-600"
        />
        <p className="text-sm text-slate-500">
          Loading product details...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f4f0] px-4">
        <Package size={46} className="mb-4 text-slate-400" />

        <h1 className="text-xl font-bold text-slate-900">
          {error || "Product not found"}
        </h1>

        <p className="mt-2 text-center text-sm text-slate-500">
          We couldn't load this product. Please try again.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={fetchProduct}
            className="flex items-center gap-2 rounded-lg bg-[#202629] px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <button
            onClick={() => navigate("/custom-booking")}
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Back to Categories
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f4f0] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <button
          onClick={() => navigate(`/custom-booking/${category}`)}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-amber-700"
        >
          <ArrowLeft size={17} />
          Back to Subcategories
        </button>

        {/* Product Preview */}
        <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 md:gap-7 md:p-6">

          {/* Product Image */}
          <div>
            <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-xl bg-[#202629] p-5 md:h-[410px]">
              <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-amber-500/10 blur-[80px]" />
              <div className="absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-white/5 blur-[80px]" />

              {productImage ? (
                <img
                  src={productImage}
                  alt={productName}
                  className="relative z-10 h-full w-full object-contain"
                />
              ) : (
                <Package size={75} className="text-white/30" />
              )}

              <span className="absolute bottom-4 left-4 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/70 backdrop-blur-sm">
                Product Preview
              </span>
            </div>

            <p className="mt-2 text-center text-[11px] text-slate-400">
              Product image for reference
            </p>
          </div>

          {/* Product Information */}
          <div className="flex flex-col">

            {/* Category */}
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              {product.category?.title || "CCTV Products"}
            </p>

            {/* Product Name */}
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {productName}
            </h1>

            {/* Product Description */}
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {product.description ||
                "Product details will be confirmed by our team."}
            </p>

            <div className="my-4 border-t border-slate-200" />

            {/* Product Information */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-4">

              <div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Layers size={15} />
                  <span className="text-xs">Category</span>
                </div>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {product.category?.title || "N/A"}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Package size={15} />
                  <span className="text-xs">Subcategory</span>
                </div>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {product.subcategory?.title || "N/A"}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Tag size={15} />
                  <span className="text-xs">Brand</span>
                </div>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {product.brand?.title || "N/A"}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Building2 size={15} />
                  <span className="text-xs">Availability</span>
                </div>

                <p
                  className={`mt-1 text-sm font-semibold ${
                    product.isActive ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {product.isActive ? "Available" : "Unavailable"}
                </p>
              </div>
            </div>

            {/* Product Attributes */}
            {productAttributes.length > 0 && (
              <div className="mt-4">
                <h2 className="mb-2 text-sm font-bold text-slate-900">
                  Product Specifications
                </h2>

                <div className="rounded-lg border border-slate-200 px-3">
                  {productAttributes.map((attribute, index) => (
                    <div
                      key={attribute._id || index}
                      className={`flex items-center justify-between gap-4 py-2 ${
                        index !== productAttributes.length - 1
                          ? "border-b border-slate-100"
                          : ""
                      }`}
                    >
                      <span className="text-xs text-slate-500">
                        {attribute.name}
                      </span>

                      <span className="text-right text-xs font-semibold text-slate-900">
                        {attribute.value != null
                          ? String(attribute.value)
                          : "N/A"}
                        {attribute.unit ? ` ${attribute.unit}` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price */}
            <div className="my-4 border-t border-slate-200 pt-3">
              <p className="text-xs text-slate-500">
                Estimated unit price
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-950">
                ₹{productPrice.toLocaleString("en-IN")}
                <span className="ml-2 text-xs font-normal text-slate-500">
                  / item
                </span>
              </h2>
            </div>

            {/* Quantity */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Select Quantity
                </label>

                <div className="flex h-10 items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
                  <button
                    onClick={() =>
                      setQuantity((prev) => Math.max(1, prev - 1))
                    }
                    className="flex h-full w-10 items-center justify-center text-slate-600 transition hover:bg-amber-50 hover:text-amber-700"
                  >
                    <Minus size={15} />
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="h-full w-14 border-x border-slate-200 text-center text-sm font-semibold text-slate-900 outline-none"
                  />

                  <button
                    onClick={() =>
                      setQuantity((prev) => prev + 1)
                    }
                    className="flex h-full w-10 items-center justify-center text-slate-600 transition hover:bg-amber-50 hover:text-amber-700"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="text-right">
                <p className="text-xs text-slate-500">
                  Estimated total
                </p>

                <p className="mt-1 text-xl font-bold text-slate-950">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </p>

                <p className="text-[10px] text-slate-400">
                  ₹{productPrice.toLocaleString("en-IN")} × {quantity}
                </p>
              </div>
            </div>

            {/* Add to Quotation */}
            <button
              onClick={handleAddToQuotation}
              disabled={!product.isActive}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-slate-400 ${
                added
                  ? "bg-emerald-700 hover:bg-emerald-800"
                  : "bg-[#202629] hover:bg-amber-600"
              }`}
            >
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}

              {added
                ? "Added to Quotation"
                : product.isActive
                  ? "Add to Quotation"
                  : "Product Unavailable"}
            </button>

            {added && (
              <button
                onClick={() => navigate("/quotation-cart")}
                className="mt-2 text-center text-xs font-semibold text-amber-700 transition hover:text-amber-800 hover:underline"
              >
                View Quotation Cart
              </button>
            )}

            <p className="mt-3 text-[11px] leading-5 text-slate-400">
              This is an estimated price. Final pricing will be confirmed
              by the business after reviewing your requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MaterialPreview;
