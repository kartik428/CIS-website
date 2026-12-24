
import Package from "../models/packageModel.js";
import redisClient from "../config/redis.js";

// Clear cached package list and individual package responses
const clearPackageCache = async () => {
  try {
    if (!redisClient.isReady) {
      console.log("Redis unavailable. Skipping package cache invalidation.");
      return;
    }

    const patterns = ["packages:*", "package:*"];

    for (const pattern of patterns) {
      for await (const key of redisClient.scanIterator({
        MATCH: pattern,
        COUNT: 100,
      })) {
        await redisClient.del(key);
        console.log(`Deleted Redis cache: ${key}`);
      }
    }

    console.log("Package cache cleared successfully.");
  } catch (error) {
    // Do not fail a successful MongoDB operation because of Redis.
    console.error("Package cache invalidation failed:", error.message);
  }
};

// @desc Add a new package
// @route POST /api/packages
export const createPackage = async (req, res) => {
  try {
    const newPackage = await Package.create(req.body);

    await clearPackageCache();

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      package: newPackage,
    });
  } catch (error) {
    console.error("Create package error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Get all packages
// @route GET /api/packages
export const getPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      packages,
    });
  } catch (error) {
    console.error("Get packages error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Get single package
// @route GET /api/packages/:id
export const getPackageById = async (req, res) => {
  try {
    const packageItem = await Package.findById(req.params.id);

    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      package: packageItem,
    });
  } catch (error) {
    console.error("Get package error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Update package
// @route PUT /api/packages/:id
export const updatePackage = async (req, res) => {
  try {
    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    await clearPackageCache();

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      package: updatedPackage,
    });
  } catch (error) {
    console.error("Update package error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc Delete package
// @route DELETE /api/packages/:id
export const deletePackage = async (req, res) => {
  try {
    const deletedPackage = await Package.findByIdAndDelete(req.params.id);

    if (!deletedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    await clearPackageCache();

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    console.error("Delete package error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
