
import mongoose from "mongoose";
import Review from "../models/reviewModel.js";
import Booking from "../models/bookingModel.js";

// ========================================
// CUSTOMER: SUBMIT REVIEW
// ========================================

export const createReview = async (req, res) => {
  try {
    const { bookingId, rating, title, comment } = req.body;

    const customerId = req.user._id;

    // Validate booking ID
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    // Validate rating
    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Validate title and comment
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid review title",
      });
    }

    if (
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid review feedback",
      });
    }

    // Find booking
    const booking = await Booking.findOne({
      _id: bookingId,
      customer: customerId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or does not belong to you",
      });
    }

    // Only completed bookings can receive reviews
    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can review only completed bookings",
      });
    }

    // Check existing review
    const existingReview = await Review.findOne({
      booking: booking._id,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a review for this booking",
      });
    }

    // Create review
    const review = await Review.create({
      customer: customerId,
      booking: booking._id,
      rating: numericRating,
      title: title.trim(),
      comment: comment.trim(),
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully. Waiting for admin approval.",
      review,
    });

  } catch (error) {
    // Handles duplicate submissions and unique index conflicts
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A review already exists for this booking",
      });
    }

    console.error("Create Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};


// ========================================
// CUSTOMER: GET MY REVIEWS
// ========================================

export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      customer: req.user._id,
    })
      .populate("booking", "bookingId status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });

  } catch (error) {
    console.error("Get My Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your reviews",
    });
  }
};


// ========================================
// PUBLIC: GET APPROVED REVIEWS
// ========================================

export const getApprovedReviews = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      20,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ status: "approved" })
        .populate("customer", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Review.countDocuments({ status: "approved" }),
    ]);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      reviews,
    });

  } catch (error) {
    console.error("Get Approved Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};
