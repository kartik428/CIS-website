
import Expense from "../models/expenseModel.js";
import Booking from "../models/bookingModel.js";

// CREATE EXPENSE
export const createExpense = async (req, res) => {
  try {
    const {
      booking,
      expenseType,
      category,
      amount,
      description,
      paymentMethod,
      expenseDate,
    } = req.body;

    // Validate amount
    const expenseAmount = Number(amount);

    if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid expense amount",
      });
    }

    // Validate expense type
    if (!["installation", "business"].includes(expenseType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense type",
      });
    }

    // Validate booking reference if provided
    if (booking) {
      if (!booking.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking ID",
        });
      }

      const existingBooking = await Booking.findById(booking);

      if (!existingBooking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found",
        });
      }

      if (existingBooking.status === "cancelled") {
        return res.status(400).json({
          success: false,
          message: "Cannot add expenses to a cancelled booking",
        });
      }
    }

    // Create expense
    const expense = await Expense.create({
      booking: booking || null,
      expenseType,
      category,
      amount: expenseAmount,
      description,
      paymentMethod,
      expenseDate,
      recordedBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: "Expense recorded successfully",
      expense,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL EXPENSES
export const getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate("booking", "bookingId customerName")
      .populate("recordedBy", "name email")
      .sort({ expenseDate: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE EXPENSE
export const updateExpense = async (req, res) => {
  try {
    const {
      booking,
      expenseType,
      category,
      amount,
      description,
      paymentMethod,
      expenseDate,
    } = req.body;

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    // Validate amount if provided
    if (amount !== undefined) {
      const expenseAmount = Number(amount);

      if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid expense amount",
        });
      }

      expense.amount = expenseAmount;
    }

    // Validate expense type if provided
    if (
      expenseType !== undefined &&
      !["installation", "business"].includes(expenseType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense type",
      });
    }

    // Validate booking if provided
    if (booking !== undefined) {
      if (booking === null || booking === "") {
        expense.booking = null;
      } else {
        if (!booking.match(/^[0-9a-fA-F]{24}$/)) {
          return res.status(400).json({
            success: false,
            message: "Invalid booking ID",
          });
        }

        const existingBooking = await Booking.findById(booking);

        if (!existingBooking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found",
          });
        }

        if (existingBooking.status === "cancelled") {
          return res.status(400).json({
            success: false,
            message: "Cannot link expense to a cancelled booking",
          });
        }

        expense.booking = booking;
      }
    }

    if (expenseType !== undefined) expense.expenseType = expenseType;
    if (category !== undefined) expense.category = category;
    if (description !== undefined) expense.description = description;
    if (paymentMethod !== undefined) expense.paymentMethod = paymentMethod;
    if (expenseDate !== undefined) expense.expenseDate = expenseDate;

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE EXPENSE
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    await expense.deleteOne();

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
