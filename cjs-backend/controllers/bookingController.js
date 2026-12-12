import Booking from "../models/bookingModel.js";

// 1. Customer creates a booking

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
      customerNote,
      quotation,
    } = req.body;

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

    const quotationItems = (quotation?.items || []).map((item) => {
      const price = Number(item.price);
      const quantity = Number(item.quantity);

      if (
        !item.name ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        throw new Error("Invalid quotation item");
      }

      return {
        productId: item.productId || "",
        name: item.name,
        category: item.category || "",
        unit: item.unit || "",
        price,
        quantity,
        subtotal: price * quantity,
      };
    });

    const estimatedTotal = quotationItems.reduce(
      (total, item) => total + item.subtotal,
      0,
    );

    const booking = await Booking.create({
      customer: req.user ? req.user._id : null,
      customerName,
      customerEmail,
      customerPhone,
      serviceAddress,
      city,
      state,
      pincode,
      quotation: {
        items: quotationItems,
        estimatedTotal,
      },
      preferredDate,
      preferredSlot,
      customerNote,
    });

    res.status(201).json({
      success: true,
      message: "Booking request submitted successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Admin gets all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Admin gets a single booking
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(
      "customer",
      "name email phone",
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Admin updates booking status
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

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Customer gets their own bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
