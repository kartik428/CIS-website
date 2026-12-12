import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      trim: true,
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
  },
);

bookingSchema.pre("validate", function () {
  if (!this.bookingId) {
    this.bookingId = `BK-${Date.now()}`;
  }
});

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
