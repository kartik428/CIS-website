
import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    leaveType: {
      type: String,
      enum: ["casual", "sick", "paid", "unpaid"],
      required: true,
    },

    fromDate: {
      type: Date,
      required: true,
    },

    toDate: {
      type: Date,
      required: true,
    },

    totalDays: {
      type: Number,
      required: true,
      min: 1,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    adminRemarks: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

// Employee leave history
leaveSchema.index({ employee: 1, createdAt: -1 });

// Admin leave requests filtering
leaveSchema.index({ status: 1, fromDate: 1 });

// Prevent invalid date ranges
leaveSchema.pre("validate", function () {
  if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
    this.invalidate(
      "toDate",
      "End date cannot be before start date."
    );
  }
});
const Leave = mongoose.model("Leave", leaveSchema);

export default Leave;
