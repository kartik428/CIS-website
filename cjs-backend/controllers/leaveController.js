
import mongoose from "mongoose";
import Leave from "../models/Leave model/leaveModel.js";
import LeaveBalance from "../models/Leave model/leaveBalanceModel.js";

// Calculate inclusive calendar days (weekends included).
const calculateLeaveDays = (fromDate, toDate) => {
  const start = Date.UTC(
    fromDate.getUTCFullYear(),
    fromDate.getUTCMonth(),
    fromDate.getUTCDate()
  );

  const end = Date.UTC(
    toDate.getUTCFullYear(),
    toDate.getUTCMonth(),
    toDate.getUTCDate()
  );

  return Math.floor((end - start) / 86400000) + 1;
};

const getBalanceField = (leaveType) => {
  const fields = {
    casual: "casual",
    sick: "sick",
    paid: "paid",
  };

  return fields[leaveType];
};

// Create or retrieve employee's annual balance.
const getOrCreateBalance = async (employeeId, year) => {
  return LeaveBalance.findOneAndUpdate(
    { employee: employeeId, year },
    {
      $setOnInsert: {
        employee: employeeId,
        year,
        casual: { total: 12, used: 0 },
        sick: { total: 6, used: 0 },
        paid: { total: 12, used: 0 },
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};


export const applyForLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    const allowedTypes = ["casual", "sick", "paid", "unpaid"];

    if (!allowedTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave type",
      });
    }

    if (!fromDate || !toDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "From date, to date and reason are required",
      });
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave date range",
      });
    }

    if (start.getUTCFullYear() !== end.getUTCFullYear()) {
      return res.status(400).json({
        success: false,
        message: "A leave request cannot cross calendar years",
      });
    }

    const totalDays = calculateLeaveDays(start, end);

    const isSuperAdmin = req.admin.isSuperAdmin === true;

    // Prevent overlapping pending or approved leave.
    const overlappingLeave = await Leave.findOne({
      employee: req.admin._id,
      status: { $in: ["pending", "approved"] },
      fromDate: { $lte: end },
      toDate: { $gte: start },
    });

    if (overlappingLeave) {
      return res.status(409).json({
        success: false,
        message: "You already have a leave request for these dates",
      });
    }

    let balance = null;
    let field = null;
    const year = start.getUTCFullYear();

    // Check leave balance.
    if (leaveType !== "unpaid") {
      balance = await getOrCreateBalance(req.admin._id, year);
      field = getBalanceField(leaveType);

      const remaining = balance[field].total - balance[field].used;

      if (totalDays > remaining) {
        return res.status(400).json({
          success: false,
          message: `Insufficient ${leaveType} leave balance. Available: ${remaining} days`,
        });
      }
    }

    // SuperAdmin leave is automatically approved.
    const leave = await Leave.create({
      employee: req.admin._id,
      leaveType,
      fromDate: start,
      toDate: end,
      totalDays,
      reason: reason.trim(),

      status: isSuperAdmin ? "approved" : "pending",

      ...(isSuperAdmin && {
        reviewedBy: req.admin._id,
        reviewedAt: new Date(),
        adminRemarks: "Auto-approved: SuperAdmin leave policy",
      }),
    });

    // Deduct balance immediately for SuperAdmin's approved leave.
    if (isSuperAdmin && leaveType !== "unpaid") {
      const updatedBalance = await LeaveBalance.findOneAndUpdate(
        {
          employee: req.admin._id,
          year,
          $expr: {
            $lte: [
              { $add: [`$${field}.used`, totalDays] },
              `$${field}.total`,
            ],
          },
        },
        {
          $inc: {
            [`${field}.used`]: totalDays,
          },
        },
        { returnDocument: "after" }
      );

      if (!updatedBalance) {
        await Leave.deleteOne({ _id: leave._id });

        return res.status(400).json({
          success: false,
          message: "Insufficient leave balance. Leave was not approved.",
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: isSuperAdmin
        ? "SuperAdmin leave automatically approved"
        : "Leave request submitted successfully",
      leave,
    });
  } catch (error) {
    console.error("Apply leave error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit leave request",
    });
  }
};


// Get logged-in employee's leave requests
export const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({
      employee: req.admin._id,
    })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    console.error("Get my leaves error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your leave requests",
    });
  }
};

// Get logged-in employee's leave balance
export const getMyLeaveBalance = async (req, res) => {
  try {
    const year = new Date().getFullYear();

    const balance = await getOrCreateBalance(req.admin._id, year);

    return res.status(200).json({
      success: true,
      year,
      balance,
      remaining: {
        casual: balance.casual.total - balance.casual.used,
        sick: balance.sick.total - balance.sick.used,
        paid: balance.paid.total - balance.paid.used,
      },
    });
  } catch (error) {
    console.error("Get leave balance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave balance",
    });
  }
};

// Get all employee leave requests
export const getAllLeaves = async (req, res) => {
  try {
    const { status, leaveType, search } = req.query;

    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (leaveType && leaveType !== "all") {
      filter.leaveType = leaveType;
    }

    let leaves = await Leave.find(filter)
      .populate("employee", "name email role")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    if (search) {
      const searchText = search.toLowerCase();

      leaves = leaves.filter((leave) => {
        const name = leave.employee?.name?.toLowerCase() || "";
        const email = leave.employee?.email?.toLowerCase() || "";

        return (
          name.includes(searchText) ||
          email.includes(searchText)
        );
      });
    }

    return res.status(200).json({
      success: true,
      total: leaves.length,
      leaves,
    });
  } catch (error) {
    console.error("Get all leaves error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave requests",
    });
  }
};

// Approve leave
export const approveLeave = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findOne({
      _id: id,
      status: "pending",
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Pending leave request not found",
      });
    }

    // Employees cannot approve their own leave.
    if (leave.employee.toString() === req.admin._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot approve your own leave request",
      });
    }

    // Change status only if it is still pending.
    const approvedLeave = await Leave.findOneAndUpdate(
      { _id: id, status: "pending" },
      {
        $set: {
          status: "approved",
          reviewedBy: req.admin._id,
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!approvedLeave) {
      return res.status(409).json({
        success: false,
        message: "This leave request has already been processed",
      });
    }

    // Unpaid leave does not consume a balance.
    if (leave.leaveType !== "unpaid") {
      const field = getBalanceField(leave.leaveType);
      const year = leave.fromDate.getUTCFullYear();

      const balance = await getOrCreateBalance(leave.employee, year);

      const updatedBalance = await LeaveBalance.findOneAndUpdate(
        {
          employee: leave.employee,
          year,
          $expr: {
            $lte: [
              { $add: [`$${field}.used`, leave.totalDays] },
              `$${field}.total`,
            ],
          },
        },
        {
          $inc: {
            [`${field}.used`]: leave.totalDays,
          },
        },
        { new: true }
      );

      if (!updatedBalance) {
        // Restore pending status if balance deduction is unsuccessful.
        await Leave.findOneAndUpdate(
          { _id: id, status: "approved" },
          {
            $set: {
              status: "pending",
              reviewedBy: null,
              reviewedAt: null,
            },
          }
        );

        return res.status(400).json({
          success: false,
          message: "Insufficient leave balance. Approval was not completed.",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Leave approved successfully",
      leave: approvedLeave,
    });
  } catch (error) {
    console.error("Approve leave error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve leave request",
    });
  }
};

// Reject leave

export const rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminRemarks = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    // Find pending request first.
    const existingLeave = await Leave.findOne({
      _id: id,
      status: "pending",
    });

    if (!existingLeave) {
      return res.status(404).json({
        success: false,
        message: "Pending leave request not found",
      });
    }

    // Prevent self-rejection before changing status.
    if (
      existingLeave.employee.toString() ===
      req.admin._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot reject your own leave request",
      });
    }

    const leave = await Leave.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          reviewedBy: req.admin._id,
          reviewedAt: new Date(),
          adminRemarks,
        },
      },
      { returnDocument: "after" }
    );

    if (!leave) {
      return res.status(409).json({
        success: false,
        message: "This leave request has already been processed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Leave rejected successfully",
      leave,
    });
  } catch (error) {
    console.error("Reject leave error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject leave request",
    });
  }
};


// Cancel own pending leave
export const cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findOneAndUpdate(
      {
        _id: id,
        employee: req.admin._id,
        status: "pending",
      },
      {
        $set: { status: "cancelled" },
      },
      { new: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Pending leave request not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Leave cancelled successfully",
      leave,
    });
  } catch (error) {
    console.error("Cancel leave error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel leave request",
    });
  }
};
