
import Admin from "../models/adminModel.js";
import Role from "../models/roleModel.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// CREATE ADMIN / EMPLOYEE
export const createAdmin = async (req, res) => {
  try {
    const { name, email, password, roleId } = req.body;

    // Only Super Admin can create employees
    if (!req.admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can create employees",
      });
    }

    // Validate required fields
    if (!name || !email || !password || !roleId) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and role are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Validate role ID
    if (!mongoose.Types.ObjectId.isValid(roleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID",
      });
    }

    // Check existing email
    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Find assigned role
    const role = await Role.findById(roleId);

    if (!role || !role.isActive) {
      return res.status(400).json({
        success: false,
        message: "Role not found or inactive",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create employee
    const admin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role._id,
      isSuperAdmin: false,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: {
          id: role._id,
          name: role.name,
        },
        isActive: admin.isActive,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create employee",
      error: error.message,
    });
  }
};


// GET ALL ADMINS / EMPLOYEES
export const getAllAdmins = async (req, res) => {
  try {
    if (!req.admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can view employees",
      });
    }

    const admins = await Admin.find()
      .select("-password")
      .populate("role", "name permissions")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: admins.length,
      admins,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
      error: error.message,
    });
  }
};


// UPDATE ADMIN / EMPLOYEE
export const updateAdmin = async (req, res) => {
  try {
    if (!req.admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can update employees",
      });
    }

    const { id } = req.params;
    const { name, email, roleId, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID",
      });
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Prevent changing Super Admin account through employee API
    if (admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Super Admin account cannot be modified here",
      });
    }

    // Update name
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      admin.name = name.trim();
    }

    // Update email
    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }

      const existingAdmin = await Admin.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (existingAdmin) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered",
        });
      }

      admin.email = normalizedEmail;
    }

    // Change assigned role
    if (roleId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(roleId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role ID",
        });
      }

      const role = await Role.findById(roleId);

      if (!role || !role.isActive) {
        return res.status(400).json({
          success: false,
          message: "Role not found or inactive",
        });
      }

      admin.role = role._id;
    }

    // Activate / deactivate employee
    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      admin.isActive = isActive;
    }

    await admin.save();

    const updatedAdmin = await Admin.findById(admin._id)
      .select("-password")
      .populate("role", "name permissions");

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      admin: updatedAdmin,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update employee",
      error: error.message,
    });
  }
};


// DEACTIVATE ADMIN / EMPLOYEE
export const deactivateAdmin = async (req, res) => {
  try {
    if (!req.admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can deactivate employees",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID",
      });
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (admin.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Super Admin cannot be deactivated here",
      });
    }

    admin.isActive = false;
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to deactivate employee",
      error: error.message,
    });
  }
};


