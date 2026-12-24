
import Booking from "../models/bookingModel.js";
import Transaction from "../models/transactionModel.js";

// 1. Admin records a manual payment
export const createTransaction = async (req, res) => {
  try {
    const { amount, paymentMethod, transactionReference } = req.body;
    const { id } = req.params;

    // Validate amount
    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid payment amount",
      });
    }

    // Validate manual payment methods
    const allowedMethods = ["cash", "upi", "bank_transfer"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid manual payment method",
      });
    }

    // Find booking
    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot record payment for a cancelled booking",
      });
    }

    // Calculate total booking amount
    const equipmentAmount = booking.quotation.estimatedTotal || 0;
    const installationAmount = booking.installation?.charges || 0;

    const totalAmount = equipmentAmount + installationAmount;

    // Calculate already received payments
    const previousPayments = await Transaction.aggregate([
      {
        $match: {
          booking: booking._id,
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalPaid: { $sum: "$amount" },
        },
      },
    ]);

    const totalPaid = previousPayments[0]?.totalPaid || 0;
    const remainingAmount = totalAmount - totalPaid;

    if (remainingAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "This booking is already fully paid",
      });
    }

    if (paymentAmount > remainingAmount) {
      return res.status(400).json({
        success: false,
        message: `Maximum payable amount is ₹${remainingAmount}`,
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      booking: booking._id,
      bookingId: booking.bookingId,
      amount: paymentAmount,
      paymentMethod,
      paymentType: "manual",
      status: "completed",
      transactionReference: transactionReference || "",
      recordedBy: req.admin._id,
    });

    const updatedTotalPaid = totalPaid + paymentAmount;
    const updatedRemaining = totalAmount - updatedTotalPaid;

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      transaction,
      paymentSummary: {
        totalAmount,
        totalPaid: updatedTotalPaid,
        remainingAmount: updatedRemaining,
        paymentStatus:
          updatedRemaining === 0 ? "paid" : "partially_paid",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get all transactions for a booking
export const getBookingTransactions = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const transactions = await Transaction.find({
      booking: booking._id,
    })
      .populate("recordedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get all transactions
export const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("booking", "bookingId customerName")
      .populate("recordedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Get payment summary for a booking
export const getPaymentSummary = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const totalAmount =
      (booking.quotation.estimatedTotal || 0) +
      (booking.installation.charges || 0);

    const payments = await Transaction.aggregate([
      {
        $match: {
          booking: booking._id,
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalPaid: { $sum: "$amount" },
        },
      },
    ]);

    const totalPaid = payments[0]?.totalPaid || 0;

    return res.status(200).json({
      success: true,
      paymentSummary: {
        totalAmount,
        totalPaid,
        remainingAmount: totalAmount - totalPaid,
        paymentStatus:
          totalPaid === 0
            ? "unpaid"
            : totalPaid >= totalAmount
              ? "paid"
              : "partially_paid",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
