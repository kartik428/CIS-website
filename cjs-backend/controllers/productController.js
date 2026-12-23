import Product from "../models/productModel.js";
import Category from "../models/categoryModel.js";
import Subcategory from "../models/subcategoryModel.js";
import Brand from "../models/brandsModel.js";
import { deleteCacheByPattern } from "../utils/cacheUtils.js";

// Create Product
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      subcategory,
      brand,
      price,
      description,
      image,
      isActive,
      attributes,
    } = req.body;

    // Required field validation
    if (
      !name ||
      !category ||
      !subcategory ||
      !brand ||
      price === undefined ||
      price === null ||
      price === "" ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, category, subcategory, brand, price and description are required",
      });
    }

    // Validate price
    const productPrice = Number(price);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    // Check Category
    const parentCategory = await Category.findById(category);

    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Check Subcategory
    const childSubcategory = await Subcategory.findById(subcategory);

    if (!childSubcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    // Ensure Subcategory belongs to Category
    if (childSubcategory.category.toString() !== category) {
      return res.status(400).json({
        success: false,
        message: "Selected subcategory does not belong to this category",
      });
    }

    // Check Brand
    const selectedBrand = await Brand.findById(brand);

    if (!selectedBrand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    // Ensure Brand belongs to Category and Subcategory
    if (
      selectedBrand.category.toString() !== category ||
      selectedBrand.subcategory.toString() !== subcategory
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Selected brand does not belong to this category and subcategory",
      });
    }

    // Create Product
    const product = await Product.create({
      name,
      category,
      subcategory,
      brand,
      price: productPrice,
      description,
      image: image || "",
      isActive: isActive !== undefined ? isActive : true,
      attributes: Array.isArray(attributes) ? attributes : [],
    });

    // Clear cached product lists
    await deleteCacheByPattern("products:/api/products*");

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "title slug")
      .populate("subcategory", "title slug")
      .populate("brand", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Product
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "title slug")
      .populate("subcategory", "title slug")
      .populate("brand", "title");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { category, subcategory, brand, price, attributes } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const newCategory = category || product.category.toString();
    const newSubcategory = subcategory || product.subcategory.toString();
    const newBrand = brand || product.brand?.toString();

    // Check Category
    const parentCategory = await Category.findById(newCategory);

    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Check Subcategory
    const childSubcategory = await Subcategory.findById(newSubcategory);

    if (!childSubcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    // Ensure Subcategory belongs to Category
    if (childSubcategory.category.toString() !== newCategory) {
      return res.status(400).json({
        success: false,
        message: "Selected subcategory does not belong to this category",
      });
    }

    // Check Brand
    if (!newBrand) {
      return res.status(400).json({
        success: false,
        message: "Brand is required",
      });
    }

    const selectedBrand = await Brand.findById(newBrand);

    if (!selectedBrand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    // Ensure Brand belongs to Category and Subcategory
    if (
      selectedBrand.category.toString() !== newCategory ||
      selectedBrand.subcategory.toString() !== newSubcategory
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Selected brand does not belong to this category and subcategory",
      });
    }

    // Validate price if provided
    if (price !== undefined) {
      const productPrice = Number(price);

      if (
        price === "" ||
        price === null ||
        !Number.isFinite(productPrice) ||
        productPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number",
        });
      }

      product.price = productPrice;
    }

    // Update allowed fields
    const allowedFields = [
      "name",
      "category",
      "subcategory",
      "brand",
      "description",
      "image",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    // Update dynamic attributes
    if (attributes !== undefined) {
      if (!Array.isArray(attributes)) {
        return res.status(400).json({
          success: false,
          message: "Attributes must be an array",
        });
      }

      product.attributes = attributes;
    }

    await product.save();

    // Clear cached product lists
    await deleteCacheByPattern("products:/api/products*");
    await deleteCacheByPattern(`product:/api/products/${req.params.id}`);

    // Return populated product
    await product.populate([
      { path: "category", select: "title slug" },
      { path: "subcategory", select: "title slug" },
      { path: "brand", select: "title" },
    ]);

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    // Clear Redis cache
    await deleteCacheByPattern("products:/api/products*");
    await deleteCacheByPattern(`product:/api/products/${req.params.id}`);
    
    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
