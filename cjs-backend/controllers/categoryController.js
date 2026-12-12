
import Category from "../models/categoryModel.js";

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const {
      title,
      slug,
      metaTitle,
      metaKeywords,
      metaDescription,
      image,
      sortOrder,
    } = req.body;

    if (!title || !slug) {
      return res.status(400).json({
        success: false,
        message: "Category title and slug are required",
      });
    }

    const existingCategory = await Category.findOne({ slug });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category slug already exists",
      });
    }

    const category = await Category.create({
      title,
      slug,
      metaTitle,
      metaKeywords: Array.isArray(metaKeywords)
        ? metaKeywords
        : (metaKeywords || "").split(",").map((item) => item.trim()).filter(Boolean),
      metaDescription,
      image,
      sortOrder,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      sortOrder: 1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE CATEGORY
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const allowedFields = [
      "title",
      "slug",
      "metaTitle",
      "metaKeywords",
      "metaDescription",
      "image",
      "sortOrder",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        category[field] =
          field === "metaKeywords" && !Array.isArray(req.body[field])
            ? req.body[field].split(",").map((item) => item.trim()).filter(Boolean)
            : req.body[field];
      }
    });

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
