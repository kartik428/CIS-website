import Transaction from "../models/transactionModel.js";
import Booking from "../models/bookingModel.js";
import { getDateRange } from "./financeController.js";

// Get Payment History
export const getPaymentHistory = async (req, res) => {
  try {
    const {
      period = "all_time",
      from,
      to,
      startDate,
      endDate,
      page = 1,
      limit = 10,
      search = "",
      status = "all",
      paymentMethod = "all",
    } = req.query;

    // Support both from/to and startDate/endDate
    const dateRange = getDateRange(
      period,
      from || startDate,
      to || endDate
    );

    const dateFilter = dateRange
      ? {
          createdAt: {
            $gte: dateRange.startDate,
            $lt: dateRange.endDate,
          },
        }
      : {};

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (currentPage - 1) * pageLimit;

    // Escape special regex characters in search
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    // Summary is based on the selected date period
    const summaryResult = await Transaction.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: {
            status: "$status",
            method: "$paymentMethod",
          },
          count: { $sum: 1 },
          amount: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]);

    const summary = {
      totalTransactions: 0,
      completed: 0,
      pending: 0,
      failed: 0,
      refunded: 0,
      totalAmount: 0,
      paymentMethods: {
        cash: { amount: 0, count: 0 },
        upi: { amount: 0, count: 0 },
        bank_transfer: { amount: 0, count: 0 },
        online: { amount: 0, count: 0 },
      },
    };

    summaryResult.forEach((item) => {
      const transactionStatus = item._id.status;
      const method = item._id.method;

      summary.totalTransactions += item.count;

      if (transactionStatus === "completed") {
        summary.completed += item.count;
        summary.totalAmount += item.amount;

        if (summary.paymentMethods[method]) {
          summary.paymentMethods[method].amount += item.amount;
          summary.paymentMethods[method].count += item.count;
        }
      }

      if (transactionStatus === "pending") {
        summary.pending += item.count;
      }

      if (transactionStatus === "failed") {
        summary.failed += item.count;
      }

      if (transactionStatus === "refunded") {
        summary.refunded += item.count;
      }
    });

    // Filters for the transaction table
    const tableMatch = {
      ...dateFilter,
    };

    if (status !== "all") {
      tableMatch.status = status;
    }

    if (paymentMethod !== "all") {
      tableMatch.paymentMethod = paymentMethod;
    }

    const pipeline = [
      {
        $match: tableMatch,
      },
      {
        $lookup: {
          from: Booking.collection.name,
          localField: "booking",
          foreignField: "_id",
          as: "bookingDetails",
        },
      },
      {
        $unwind: {
          path: "$bookingDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (escapedSearch) {
      const searchRegex = new RegExp(escapedSearch, "i");

      pipeline.push({
        $match: {
          $or: [
            { bookingId: searchRegex },
            { transactionReference: searchRegex },
            { "bookingDetails.customerName": searchRegex },
            { "bookingDetails.customerEmail": searchRegex },
            { "bookingDetails.customerPhone": searchRegex },
          ],
        },
      });
    }

    const [result] = await Transaction.aggregate([
      ...pipeline,
      {
        $facet: {
          transactions: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: pageLimit },
            {
              $project: {
                bookingId: 1,
                amount: 1,
                paymentMethod: 1,
                paymentType: 1,
                status: 1,
                transactionReference: 1,
                createdAt: 1,
                booking: {
                  _id: "$bookingDetails._id",
                  bookingId: "$bookingDetails.bookingId",
                  customerName: "$bookingDetails.customerName",
                  customerEmail: "$bookingDetails.customerEmail",
                  customerPhone: "$bookingDetails.customerPhone",
                },
              },
            },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    const totalRecords = result.total[0]?.count || 0;

    return res.status(200).json({
      success: true,
      transactions: result.transactions,
      summary,
      pagination: {
        currentPage,
        limit: pageLimit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / pageLimit),
      },
    });
  } catch (error) {
    console.error("Payment history error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch payment history",
    });
  }
};
