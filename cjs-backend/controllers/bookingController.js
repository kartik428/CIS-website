
import Booking from "../models/bookingModel.js";
import Package from "../models/packageModel.js";
import Product from "../models/productModel.js";
import Notification from "../models/notificationModel.js";

const INSTALLATION_RATE = 350;

// Helper: Create notification without interrupting the main operation
const sendBookingNotification = async ({
  user,
  title,
  message,
  relatedBooking,
}) => {
  try {
    if (!user) return;

    await Notification.create({
      user,
      title,
      message,
      type: "booking",
      relatedBooking,
      actionUrl: "/my-bookings",
    });
  } catch (error) {
    console.error("Booking notification error:", error);
  }
};

// Customer creates a booking
export const createBooking = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      serviceAddress,
      city,
      state,
      pincode,
      preferredDate,
      preferredSlot,
      installationType,
      message,
      packageId,
      quotation,
    } = req.body;

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Please login before creating a booking",
      });
    }

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !serviceAddress ||
      !city ||
      !state ||
      !pincode ||
      !preferredDate ||
      !preferredSlot
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details",
      });
    }

    let packageDetails = {
      packageId: null,
      name: "",
      price: 0,
      cameras: 0,
    };

    let quotationItems = [];
    let productTotal = 0;
    let cameraCount = 0;

    // PACKAGE BOOKING
    if (packageId) {
      const selectedPackage = await Package.findOne({
        _id: packageId,
        isActive: true,
      });

      if (!selectedPackage) {
        return res.status(404).json({
          success: false,
          message: "Package not found or inactive",
        });
      }

      packageDetails = {
        packageId: selectedPackage._id,
        name: selectedPackage.name,
        price: selectedPackage.price,
        cameras: selectedPackage.cameras,
      };

      productTotal = selectedPackage.price;
      cameraCount = selectedPackage.cameras;
    } else {
      // CUSTOM PRODUCT BOOKING
      const requestedItems = quotation?.items || [];

      if (!requestedItems.length) {
        return res.status(400).json({
          success: false,
          message: "Please add products to your quotation",
        });
      }

      for (const item of requestedItems) {
        const quantity = Number(item.quantity);

        if (
          !item.productId ||
          !Number.isInteger(quantity) ||
          quantity < 1
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid quotation item",
          });
        }

        const product = await Product.findOne({
          _id: item.productId,
          isActive: true,
        }).populate("category", "title slug");

        if (!product) {
          return res.status(400).json({
            success: false,
            message: "A selected product was not found or is inactive",
          });
        }

        const price = Number(product.price);
        const subtotal = price * quantity;

        if (!Number.isFinite(price) || price < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid product price",
          });
        }

        const categorySlug = (
          product.category?.slug || ""
        ).toLowerCase();

        const categoryTitle = (
          product.category?.title || ""
        ).toLowerCase();

        const isCamera =
          categorySlug === "camera" ||
          categorySlug === "cameras" ||
          categoryTitle === "camera" ||
          categoryTitle === "cameras";

        quotationItems.push({
          productId: product._id.toString(),
          name: product.name,
          category: categorySlug || categoryTitle,
          unit: item.unit || "",
          price,
          quantity,
          subtotal,
        });

        productTotal += subtotal;

        if (isCamera) {
          cameraCount += quantity;
        }
      }
    }

    // Calculate installation charges
    const installationCharges =
      cameraCount * INSTALLATION_RATE;

    // Create booking
    const booking = await Booking.create({
      customer: req.user._id,

      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),

      serviceAddress: serviceAddress.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),

      preferredDate,
      preferredSlot,

      installationType: installationType || "",
      message: message?.trim() || "",

      package: packageDetails,

      quotation: {
        items: quotationItems,
        estimatedTotal: productTotal,
      },

      installation: {
        cameraCount,
        charges: installationCharges,
      },

      paymentStatus: "unpaid",
    });

    // Notify customer about successful booking creation
    await sendBookingNotification({
      user: req.user._id,
      title: "Booking Received",
      message: `Your booking ${booking.bookingId || booking._id} has been received successfully. We will contact you soon.`,
      relatedBooking: booking._id,
    });

    const totalAmount = productTotal + installationCharges;

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
      paymentSummary: {
        packageOrProductAmount: productTotal,
        cameraCount,
        installationCharges,
        totalAmount,
      },
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create booking",
    });
  }
};

// Admin gets all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customer", "name email phone")
      .populate("package.packageId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin gets a single booking
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("customer", "name email phone")
      .populate("package.packageId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin updates booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "new",
      "contact_pending",
      "contacted",
      "confirmed",
      "assigned",
      "in_progress",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    // Fetch existing booking to compare old and new status
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const previousStatus = booking.status;

    // Update only when the status actually changes
    if (previousStatus !== status) {
      booking.status = status;
      await booking.save();

      const statusLabels = {
        new: "New",
        contact_pending: "Contact Pending",
        contacted: "Contacted",
        confirmed: "Confirmed",
        assigned: "Technician Assigned",
        in_progress: "Installation In Progress",
        completed: "Completed",
        cancelled: "Cancelled",
      };

      // Notify the customer about the status change
      await sendBookingNotification({
        user: booking.customer,
        title: "Booking Status Updated",
        message: `Your booking ${booking.bookingId || booking._id} status has been updated to ${statusLabels[status]}.`,
        relatedBooking: booking._id,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        previousStatus === status
          ? "Booking status is already up to date"
          : "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Customer gets their own bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
