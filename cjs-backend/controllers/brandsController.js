
import Brand from "../models/brandsModel.js";
import Category from "../models/categoryModel.js";
import Subcategory from "../models/subcategoryModel.js";

// GET ALL BRANDS
export const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find()
      .populate("category", "title")
      .populate("subcategory", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      brands,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE BRAND
export const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id)
      .populate("category", "title")
      .populate("subcategory", "title");

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    res.status(200).json({
      success: true,
      brand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE BRAND
export const createBrand = async (req, res) => {
  try {
    const { title, category, subcategory, description } = req.body;

    if (!title?.trim() || !category || !subcategory) {
      return res.status(400).json({
        success: false,
        message: "Brand name, category and subcategory are required",
      });
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const subcategoryExists = await Subcategory.findById(subcategory);

    if (!subcategoryExists) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    const subcategoryCategoryId =
      subcategoryExists.category?._id ||
      subcategoryExists.category;

    if (String(subcategoryCategoryId) !== String(category)) {
      return res.status(400).json({
        success: false,
        message: "Subcategory does not belong to selected category",
      });
    }

    const existingBrand = await Brand.findOne({
      title: title.trim(),
      category,
      subcategory,
    });

    if (existingBrand) {
      return res.status(409).json({
        success: false,
        message: "Brand already exists in this subcategory",
      });
    }

    const brand = await Brand.create({
      title: title.trim(),
      category,
      subcategory,
      description,
    });

    const populatedBrand = await Brand.findById(brand._id)
      .populate("category", "title")
      .populate("subcategory", "title");

    res.status(201).json({
      success: true,
      message: "Brand created successfully",
      brand: populatedBrand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE BRAND
export const updateBrand = async (req, res) => {
  try {
    const { title, category, subcategory, description, isActive } = req.body;

    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    const updatedCategory = category || brand.category;
    const updatedSubcategory = subcategory || brand.subcategory;
    const updatedTitle = title?.trim() || brand.title;

    const categoryExists = await Category.findById(updatedCategory);

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const subcategoryExists = await Subcategory.findById(
      updatedSubcategory
    );

    if (!subcategoryExists) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    const subcategoryCategoryId =
      subcategoryExists.category?._id ||
      subcategoryExists.category;

    if (String(subcategoryCategoryId) !== String(updatedCategory)) {
      return res.status(400).json({
        success: false,
        message: "Subcategory does not belong to selected category",
      });
    }

    const duplicateBrand = await Brand.findOne({
      _id: { $ne: req.params.id },
      title: updatedTitle,
      category: updatedCategory,
      subcategory: updatedSubcategory,
    });

    if (duplicateBrand) {
      return res.status(409).json({
        success: false,
        message: "Brand already exists in this subcategory",
      });
    }

    brand.title = updatedTitle;
    brand.category = updatedCategory;
    brand.subcategory = updatedSubcategory;

    if (description !== undefined) {
      brand.description = description;
    }

    if (isActive !== undefined) {
      brand.isActive = isActive;
    }

    await brand.save();

    const updatedBrand = await Brand.findById(brand._id)
      .populate("category", "title")
      .populate("subcategory", "title");

    res.status(200).json({
      success: true,
      message: "Brand updated successfully",
      brand: updatedBrand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE BRAND
export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    await Brand.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Brand deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
