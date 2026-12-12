
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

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

  // Fetch product by ID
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

  // Product details according to Product schema
  const productName = product?.name || "Product";

  const productPrice = Number(product?.price || 0);

  const productImage = product?.image || "";

  const productAttributes = Array.isArray(product?.attributes)
    ? product.attributes
    : [];

  const totalPrice = productPrice * quantity;

  // Add product to quotation cart
  const handleAddToQuotation = () => {
    if (!product || quantity < 1) return;

    try {
      const cartItems = JSON.parse(
        localStorage.getItem("quotationItems") || "[]"
      );

      const existingIndex = cartItems.findIndex(
        (item) => item.productId === product._id
      );

      if (existingIndex !== -1) {
        cartItems[existingIndex].quantity += quantity;

        cartItems[existingIndex].total =
          cartItems[existingIndex].price *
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

      localStorage.setItem(
        "quotationItems",
        JSON.stringify(cartItems)
      );

      window.dispatchEvent(
        new Event("quotationCartUpdated")
      );

      setAdded(true);
    } catch (err) {
      console.error("Quotation cart error:", err);
      setError("Unable to add this product to quotation.");
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <Loader2
          size={35}
          className="mb-4 animate-spin text-blue-600"
        />

        <p className="text-slate-500">
          Loading product details...
        </p>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <Package
          size={50}
          className="mb-4 text-slate-400"
        />

        <h1 className="text-2xl font-bold text-slate-900">
          {error || "Product not found"}
        </h1>

        <p className="mt-2 text-center text-slate-500">
          We couldn't load this product. Please try again.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={fetchProduct}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

          <button
            onClick={() => navigate("/custom-booking")}
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Categories
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <button
          onClick={() =>
            navigate(`/custom-booking/${category}`)
          }
          className="mb-8 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Subcategories
        </button>

        {/* Product Preview */}
        <div className="grid gap-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">

          {/* Product Image */}
          <div>
            <div className="flex h-[350px] items-center justify-center overflow-hidden rounded-xl bg-slate-100 md:h-[480px]">
              {productImage ? (
                <img
                  src={productImage}
                  alt={productName}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Package
                  size={80}
                  className="text-slate-400"
                />
              )}
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">
              Product image for reference
            </p>
          </div>

          {/* Product Information */}
          <div className="flex flex-col">

            {/* Category */}
            <p className="text-sm font-semibold text-blue-600">
              {product.category?.title || "CCTV Products"}
            </p>

            {/* Product Name */}
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {productName}
            </h1>

            {/* Product Description */}
            <p className="mt-4 leading-7 text-slate-500">
              {product.description ||
                "Product details will be confirmed by our team."}
            </p>

            <div className="my-6 border-t border-slate-200" />

            {/* Product Information */}
            <div className="grid grid-cols-2 gap-4">

              {/* Category */}
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Layers size={16} />
                  <span className="text-xs">Category</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {product.category?.title || "N/A"}
                </p>
              </div>

              {/* Subcategory */}
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Package size={16} />
                  <span className="text-xs">Subcategory</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {product.subcategory?.title || "N/A"}
                </p>
              </div>

              {/* Brand */}
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Tag size={16} />
                  <span className="text-xs">Brand</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {product.brand?.title || "N/A"}
                </p>
              </div>

              {/* Availability */}
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Building2 size={16} />
                  <span className="text-xs">Availability</span>
                </div>

                <p className={`mt-2 text-sm font-semibold ${
                  product.isActive
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  {product.isActive ? "Available" : "Unavailable"}
                </p>
              </div>

            </div>

            {/* Product Attributes */}
            {productAttributes.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 text-base font-semibold text-slate-900">
                  Product Specifications
                </h2>

                <div className="rounded-lg border border-slate-200 px-4">
                  {productAttributes.map((attribute, index) => (
                    <div
                      key={attribute._id || index}
                      className={`flex items-start justify-between gap-4 py-3 ${
                        index !== productAttributes.length - 1
                          ? "border-b border-slate-100"
                          : ""
                      }`}
                    >
                      <span className="text-sm text-slate-500">
                        {attribute.name}
                      </span>

                      <span className="text-right text-sm font-semibold text-slate-900">
                        {attribute.value != null
                          ? String(attribute.value)
                          : "N/A"}

                        {attribute.unit
                          ? ` ${attribute.unit}`
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price */}
            <div className="my-6 border-t border-slate-200 pt-5">
              <p className="text-sm text-slate-500">
                Estimated unit price
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                ₹{productPrice.toLocaleString("en-IN")}

                <span className="ml-2 text-sm font-normal text-slate-500">
                  / item
                </span>
              </h2>
            </div>

            {/* Quantity */}
            <div className="mt-2">
              <label className="mb-3 block text-sm font-semibold text-slate-800">
                Select Quantity
              </label>

              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.max(1, prev - 1)
                    )
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Minus size={18} />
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
                  className="h-11 w-24 rounded-lg border border-slate-300 text-center outline-none focus:border-blue-500"
                />

                <button
                  onClick={() =>
                    setQuantity((prev) => prev + 1)
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Total */}
            <div className="mt-7 rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Estimated total</span>

                <span>
                  ₹{productPrice.toLocaleString("en-IN")} × {quantity}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  Total amount
                </span>

                <span className="text-2xl font-bold text-blue-600">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Add to Quotation */}
            <button
              onClick={handleAddToQuotation}
              disabled={!product.isActive}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {added ? (
                <Check size={20} />
              ) : (
                <ShoppingCart size={20} />
              )}

              {added
                ? "Added to Quotation"
                : product.isActive
                  ? "Add to Quotation"
                  : "Product Unavailable"}
            </button>

            {added && (
              <button
                onClick={() => navigate("/quotation-cart")}
                className="mt-3 text-sm font-medium text-blue-600 hover:underline"
              >
                View Quotation Cart
              </button>
            )}

            <p className="mt-4 text-xs leading-5 text-slate-400">
              This is an estimated price. Final pricing will be
              confirmed by the business after reviewing your
              requirements.
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

export default MaterialPreview;
