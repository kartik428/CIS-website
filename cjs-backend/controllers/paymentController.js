
import crypto from "crypto";
import razorpayInstance from "../config/razorpay.js";
import Booking from "../models/bookingModel.js";
import Transaction from "../models/transactionModel.js";
import Notification from "../models/notificationModel.js";

const getBookingTotal = (booking) => {
  let productOrPackageAmount = 0;

  if (booking.package?.packageId) {
    // Package booking
    productOrPackageAmount = Number(booking.package.price || 0);
  } else {
    // Custom product booking
    productOrPackageAmount = Number(
      booking.quotation?.estimatedTotal || 0
    );
  }

  const installationCharges = Number(
    booking.installation?.charges || 0
  );

  return productOrPackageAmount + installationCharges;
};

// Create payment notification
const sendPaymentNotification = async ({
  user,
  booking,
  amount,
}) => {
  try {
    await Notification.create({
      user,
      title: "Payment Successful",
      message: `Your payment of ₹${amount.toLocaleString("en-IN")} for booking ${booking.bookingId || booking._id} was completed successfully.`,
      type: "payment",
      relatedBooking: booking._id,
      actionUrl: "/my-bookings",
    });
  } catch (error) {
    // Notification failure should not affect successful payment
    console.error("Payment notification error:", error);
  }
};

// Create Razorpay order
export const createRazorpayOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID is required",
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      !booking.customer ||
      booking.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to pay for this booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled booking cannot be paid",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "This booking is already paid",
      });
    }

    const existingPayment = await Transaction.findOne({
      booking: booking._id,
      status: "completed",
    });

    if (existingPayment) {
      await Booking.findByIdAndUpdate(booking._id, {
        paymentStatus: "paid",
      });

      return res.status(400).json({
        success: false,
        message: "Payment has already been recorded",
      });
    }

    const totalAmount = getBookingTotal(booking);

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking amount",
      });
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `bk_${booking._id}_${Date.now()}`,
      notes: {
        bookingId: booking._id.toString(),
        customerId: req.user._id.toString(),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Payment order created",
      key: process.env.RAZORPAY_KEY_ID,
      order,
      amount: totalAmount,
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

// Verify Razorpay payment
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (
      !bookingId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment details",
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      !booking.customer ||
      booking.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled booking cannot be paid",
      });
    }

    // Check whether this payment was already recorded
    const existingTransaction = await Transaction.findOne({
      transactionReference: razorpay_payment_id,
    });

    if (existingTransaction) {
      if (
        existingTransaction.booking.toString() !==
        booking._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment reference belongs to another booking",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const generatedBuffer = Buffer.from(
      generatedSignature,
      "hex"
    );

    const receivedBuffer = Buffer.from(
      razorpay_signature,
      "hex"
    );

    if (
      generatedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(
        generatedBuffer,
        receivedBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Fetch order directly from Razorpay
    const order = await razorpayInstance.orders.fetch(
      razorpay_order_id
    );

    const expectedAmount = Math.round(
      getBookingTotal(booking) * 100
    );

    if (
      order.notes?.bookingId !== booking._id.toString() ||
      order.notes?.customerId !== req.user._id.toString() ||
      order.amount !== expectedAmount ||
      order.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment order does not match booking",
      });
    }

    // Fetch actual payment from Razorpay
    const payment = await razorpayInstance.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment has not been successfully captured",
      });
    }

    // Prevent multiple completed payments for one booking
    const completedTransaction = await Transaction.findOne({
      booking: booking._id,
      status: "completed",
    });

    if (completedTransaction) {
      return res.status(400).json({
        success: false,
        message: "This booking already has a completed payment",
      });
    }

    // Save transaction in Finance Dashboard collection
    await Transaction.create({
      booking: booking._id,
      bookingId: booking.bookingId,
      amount: payment.amount / 100,
      paymentMethod: "online",
      paymentType: "gateway",
      status: "completed",
      transactionReference: razorpay_payment_id,
    });

    // Update booking payment status
    booking.paymentStatus = "paid";
    await booking.save();

    // Create customer notification after successful verification
    await sendPaymentNotification({
      user: req.user._id,
      booking,
      amount: payment.amount / 100,
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      bookingId: booking.bookingId,
      amount: payment.amount / 100,
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};
