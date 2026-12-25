import User from "../models/userModel.js";
import Admin from "../models/adminModel.js"; // Verify your actual filename

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find()
      .select("-password")
      .populate("role", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error("Fetch admins error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch admins",
    });
  }
};