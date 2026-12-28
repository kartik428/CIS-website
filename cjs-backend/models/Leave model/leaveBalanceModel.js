
import mongoose from "mongoose";

const leaveBalanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    casual: {
      total: { type: Number, default: 12 },
      used: { type: Number, default: 0 },
    },

    sick: {
      total: { type: Number, default: 6 },
      used: { type: Number, default: 0 },
    },

    paid: {
      total: { type: Number, default: 12 },
      used: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

leaveBalanceSchema.index(
  { employee: 1, year: 1 },
  { unique: true }
);

const LeaveBalance = mongoose.model(
  "LeaveBalance",
  leaveBalanceSchema
);

export default LeaveBalance;
