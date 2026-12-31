import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: function () {
        return this.authProvider === "local" || this.authProvider === "both";
      },
      minlength: 8,
      default: undefined,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },

    authProvider: {
      type: String,
      enum: ["local", "google", "both"],
      default: "local",
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
