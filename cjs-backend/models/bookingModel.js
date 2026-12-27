
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      trim: true,
    },

    package: {
      packageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Package",
        default: null,
      },
      name: {
        type: String,
        default: "",
      },
      price: {
        type: Number,
        default: 0,
        min: 0,
      },
      cameras: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    quotation: {
      items: [
        {
          productId: {
            type: String,
            default: "",
          },
          name: {
            type: String,
            required: true,
          },
          category: {
            type: String,
            default: "",
          },
          unit: {
            type: String,
            default: "",
          },
          price: {
            type: Number,
            required: true,
            min: 0,
          },
          quantity: {
            type: Number,
            required: true,
            min: 1,
          },
          subtotal: {
            type: Number,
            required: true,
            min: 0,
          },
        },
      ],
      estimatedTotal: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    installation: {
      charges: {
        type: Number,
        default: 0,
        min: 0,
      },
      cameraCount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    serviceAddress: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    preferredDate: {
      type: Date,
      required: true,
    },

    preferredSlot: {
      type: String,
      required: true,
      enum: [
        "Morning (9 AM - 12 PM)",
        "Afternoon (12 PM - 3 PM)",
        "Evening (3 PM - 6 PM)",
      ],
    },

    // New separate fields
    installationType: {
      type: String,
      default: "",
      trim: true,
    },

    message: {
      type: String,
      default: "",
      trim: true,
    },

    // Keep for compatibility with older bookings
    customerNote: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "new",
        "contact_pending",
        "contacted",
        "confirmed",
        "assigned",
        "in_progress",
        "completed",
        "cancelled",
      ],
      default: "new",
    },

    adminNote: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.pre("validate", function () {
  if (!this.bookingId) {
    this.bookingId = `BK-${Date.now()}`;
  }
});

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
