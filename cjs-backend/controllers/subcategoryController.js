
import Subcategory from "../models/subcategoryModel.js";
import Category from "../models/categoryModel.js";

// Create Subcategory
export const createSubcategory = async (req, res) => {
  try {
    const { title, slug, category } = req.body;

    if (!title || !slug || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, slug and category are required"
      });
    }

    const parentCategory = await Category.findById(category);

    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: "Parent category not found"
      });
    }

    const existingSubcategory = await Subcategory.findOne({ slug });

    if (existingSubcategory) {
      return res.status(400).json({
        success: false,
        message: "Subcategory slug already exists"
      });
    }

    const subcategory = await Subcategory.create(req.body);

    res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      subcategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Subcategories
export const getSubcategories = async (req, res) => {
  try {
    const subcategories = await Subcategory.find()
      .populate("category", "title slug")
      .sort({ sortOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: subcategories.length,
      subcategories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Single Subcategory
export const getSubcategoryById = async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id)
      .populate("category", "title slug");

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found"
      });
    }

    res.status(200).json({
      success: true,
      subcategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Subcategory
export const updateSubcategory = async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found"
      });
    }

    const allowedFields = [
      "title",
      "slug",
      "category",
      "description",
      "image",
      "sortOrder",
      "isActive"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        subcategory[field] = req.body[field];
      }
    }

    if (req.body.category) {
      const parentCategory = await Category.findById(req.body.category);

      if (!parentCategory) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found"
        });
      }
    }

    await subcategory.save();

    res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      subcategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Subcategory
export const deleteSubcategory = async (req, res) => {
  try {
    const subcategory = await Subcategory.findByIdAndDelete(req.params.id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
