import mongoose from "mongoose";
import Review from "../models/reviewModel.js";
import Notification from "../models/notificationModel.js";

// Helper: Create review notification
const sendReviewNotification = async ({ user, status, reviewId }) => {
  try {
    if (!user) return;

    const isApproved = status === "approved";

    await Notification.create({
      user,
      title: isApproved ? "Review Approved" : "Review Rejected",

      message: isApproved
        ? "Your review has been approved and is now visible on our website. Thank you for sharing your experience!"
        : "Your review was not approved for publication. Please contact our support team if you need assistance.",

      type: "review",
      // actionUrl: "/my-reviews",
      actionUrl: "/notifications",
    });
  } catch (error) {
    // Notification failure should not affect review moderation
    console.error("Review notification error:", error);
  }
};

// Get all reviews with search, status filter and pagination
export const getAllReviews = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const { status, search } = req.query;

    const filter = {};

    // Status filter
    const allowedStatuses = ["pending", "approved", "rejected"];

    if (status && status !== "all") {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review status",
        });
      }

      filter.status = status;
    }

    // Search customer name, email and booking ID
    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      const matchingCustomers = await mongoose
        .model("User")
        .find({
          $or: [{ name: searchRegex }, { email: searchRegex }],
        })
        .select("_id")
        .lean();

      const matchingBookings = await mongoose
        .model("Booking")
        .find({
          bookingId: searchRegex,
        })
        .select("_id")
        .lean();

      filter.$or = [
        { title: searchRegex },
        { comment: searchRegex },
        {
          customer: {
            $in: matchingCustomers.map((user) => user._id),
          },
        },
        {
          booking: {
            $in: matchingBookings.map((booking) => booking._id),
          },
        },
      ];
    }

    const [reviews, totalReviews] = await Promise.all([
      Review.find(filter)
        .populate("customer", "name email")
        .populate("booking", "bookingId status")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews,
        limit,
      },
    });
  } catch (error) {
    console.error("Get all reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};

// Approve or reject a review
export const updateReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    // Find existing review before updating
    const existingReview = await Review.findById(id);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const previousStatus = existingReview.status;

    // Update review status
    existingReview.status = status;
    await existingReview.save();

    // Create notification only when status actually changes
    if (previousStatus !== status) {
      await sendReviewNotification({
        user: existingReview.customer,
        status,
        reviewId: existingReview._id,
      });
    }

    // Populate response data
    const review = await Review.findById(id)
      .populate("customer", "name email")
      .populate("booking", "bookingId status");

    return res.status(200).json({
      success: true,
      message:
        previousStatus === status
          ? `Review is already ${status}`
          : `Review ${status} successfully`,
      review,
    });
  } catch (error) {
    console.error("Update review status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update review status",
    });
  }
};

// Delete a review
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};
