
import Enquiry from "../models/enquiryModel.js";
import Notification from "../models/notificationModel.js";

// 1. Create enquiry (Guest or Logged-in Customer)
export const createEnquiry = async (req, res) => {
  try {
    const { name, phone, service, requirement } = req.body;

    if (!name || !phone || !service || !requirement) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required enquiry details.",
      });
    }

    const enquiryId = `ENQ-${Date.now()}`;

    const enquiry = await Enquiry.create({
      enquiryId,
      name,
      phone,
      service,
      requirement,
      user: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully.",
      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get all enquiries (Admin)
export const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get single enquiry (Admin)
export const getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Update enquiry status (Admin)
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "new",
      "contacted",
      "in_progress",
      "converted",
      "closed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }

    // Find enquiry
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const previousStatus = enquiry.status;

    // Update status
    enquiry.status = status;
    await enquiry.save();

    // Create notification only when status actually changes
    if (previousStatus !== status && enquiry.user) {
      try {
        const formattedStatus = status
          .replaceAll("_", " ")
          .replace(/\b\w/g, (char) => char.toUpperCase());

        const notification = await Notification.create({
          user: enquiry.user,
          title: "Enquiry Status Updated",
          message: `Your enquiry ${enquiry.enquiryId} status has been updated to ${formattedStatus}.`,
          type: "enquiry",
          actionUrl: "/notifications",
        });

        console.log("Enquiry notification created:", notification._id);
      } catch (notificationError) {
        console.error(
          "Enquiry notification creation failed:",
          notificationError
        );
      }
    } else if (!enquiry.user) {
      console.log(
        "Cannot create enquiry notification: No customer linked to this enquiry."
      );
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully.",
      enquiry,
    });
  } catch (error) {
    console.error("Update enquiry status error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
