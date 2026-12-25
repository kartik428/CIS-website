import Role from "../models/roleModel.js";


export const createRole = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: "Role name and description are required",
      });
    }

    // Check if role already exists
    const existingRole = await Role.findOne({
      name: name.trim(),
    });

    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: "Role already exists",
      });
    }

    // Create role
    const role = await Role.create({
      name: name.trim(),
      description: description.trim(),
      permissions: permissions || [],
    });

    return res.status(201).json({
      success: true,
      message: "Role created successfully",
      role,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getRoles = async (req, res) => {
  try {
    const roles = await Role.find().sort({
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: roles.length,
      roles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateRoles = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions, isActive } = req.body;

    const updatedRole = await Role.findByIdAndUpdate(
      id,
      {
        name,
        description,
        permissions,
        isActive,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedRole) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Role updated successfully",
      role: updatedRole,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findById(id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    const Admin = (await import("../models/adminModel.js")).default;

    const assignedAdmin = await Admin.findOne({
      role: id,
    });

    if (assignedAdmin) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a role assigned to admins",
      });
    }

    await Role.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Role deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
