import Booking from "../models/bookingModel.js";
import Transaction from "../models/transactionModel.js";
import Expense from "../models/expenseModel.js";

export const getDateRange = (period, from, to) => {
  const IST_OFFSET = 330 * 60 * 1000;

  const now = new Date(Date.now() + IST_OFFSET);
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  const istBoundary = (y, m, d) => new Date(Date.UTC(y, m, d) - IST_OFFSET);

  if (period === "all_time") {
    return null;
  }

  if (period === "this_month") {
    return {
      startDate: istBoundary(year, month, 1),
      endDate: istBoundary(year, month + 1, 1),
    };
  }

  if (period === "last_month") {
    return {
      startDate: istBoundary(year, month - 1, 1),
      endDate: istBoundary(year, month, 1),
    };
  }

  if (period === "this_year") {
    return {
      startDate: istBoundary(year, 0, 1),
      endDate: istBoundary(year + 1, 0, 1),
    };
  }

  if (period === "custom") {
    if (!from || !to) {
      throw new Error("Both from and to dates are required");
    }

    const parseDate = (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

      const [y, m, d] = value.split("-").map(Number);
      const date = new Date(Date.UTC(y, m - 1, d));

      if (
        date.getUTCFullYear() !== y ||
        date.getUTCMonth() !== m - 1 ||
        date.getUTCDate() !== d
      ) {
        return null;
      }

      return { y, m, d };
    };

    const start = parseDate(from);
    const end = parseDate(to);

    if (!start || !end || from > to) {
      throw new Error("Invalid date range");
    }

    return {
      startDate: istBoundary(start.y, start.m - 1, start.d),
      endDate: istBoundary(end.y, end.m - 1, end.d + 1),
    };
  }

  throw new Error("Invalid date filter");
};

export const getFinanceOverview = async (req, res) => {
  try {
    const { period = "all_time", from, to } = req.query;

    const dateRange = getDateRange(period, from, to);

    const bookingDateFilter = dateRange
      ? {
          createdAt: {
            $gte: dateRange.startDate,
            $lt: dateRange.endDate,
          },
        }
      : {};

    const transactionDateFilter = dateRange
      ? {
          createdAt: {
            $gte: dateRange.startDate,
            $lt: dateRange.endDate,
          },
        }
      : {};

    const expenseDateFilter = dateRange
      ? {
          expenseDate: {
            $gte: dateRange.startDate,
            $lt: dateRange.endDate,
          },
        }
      : {};
    // 1. Get all bookings
    const bookings = await Booking.find({
      status: { $ne: "cancelled" },
      ...bookingDateFilter,
    }).select("quotation installation");

    // 2. Calculate total payable amount
    const totalPayable = bookings.reduce((total, booking) => {
      const equipment = booking.quotation?.estimatedTotal || 0;
      const installation = booking.installation?.charges || 0;

      return total + equipment + installation;
    }, 0);

    // 3. Calculate completed payments
    const paymentResult = await Transaction.aggregate([
      {
        $match: {
          status: "completed",
          ...transactionDateFilter,
        },
      },
      {
        $group: {
          _id: null,
          totalCollections: { $sum: "$amount" },
        },
      },
    ]);

    const totalCollections = paymentResult[0]?.totalCollections || 0;

    // 4. Calculate expenses
    const expenseResult = await Expense.aggregate([
      {
        $match: {
          ...expenseDateFilter,
        },
      },
      {
        $group: {
          _id: "$expenseType",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const installationExpenses =
      expenseResult.find((item) => item._id === "installation")?.total || 0;

    const businessExpenses =
      expenseResult.find((item) => item._id === "business")?.total || 0;

    // 5. Calculate installation revenue
    const installationRevenue = bookings.reduce((total, booking) => {
      return total + (booking.installation?.charges || 0);
    }, 0);

    // 6. Calculate installation profit
    const installationProfit = installationRevenue - installationExpenses;

    // Calculate all-time outstanding payments
    const allBookings = await Booking.find({
      status: { $ne: "cancelled" },
    }).select("_id quotation installation");

    const bookingIds = allBookings.map((booking) => booking._id);

    const allPayments = await Transaction.aggregate([
      {
        $match: {
          booking: { $in: bookingIds },
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$booking",
          totalPaid: { $sum: "$amount" },
        },
      },
    ]);

    const paidByBooking = new Map(
      allPayments.map((payment) => [payment._id.toString(), payment.totalPaid]),
    );

    const pendingPayments = allBookings.reduce((total, booking) => {
      const equipment = booking.quotation?.estimatedTotal || 0;
      const installation = booking.installation?.charges || 0;

      const payable = equipment + installation;
      const paid = paidByBooking.get(booking._id.toString()) || 0;

      return total + Math.max(payable - paid, 0);
    }, 0);

    return res.status(200).json({
      success: true,
      overview: {
        totalPayable,
        totalCollections,
        pendingPayments,
        installationRevenue,
        installationExpenses,
        installationProfit,
        businessExpenses,
        totalExpenses: installationExpenses + businessExpenses,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMonthlyFinanceAnalytics = async (req, res) => {
  try {
    const { period = "last_12_months", from, to } = req.query;

    let dateRange;

    if (period === "last_12_months") {
      const IST_OFFSET = 330 * 60 * 1000;
      const now = new Date(Date.now() + IST_OFFSET);

      const year = now.getUTCFullYear();
      const month = now.getUTCMonth();

      dateRange = {
        startDate: new Date(Date.UTC(year, month - 11, 1) - IST_OFFSET),
        endDate: new Date(Date.UTC(year, month + 1, 1) - IST_OFFSET),
      };
    } else {
      dateRange = getDateRange(period, from, to);
    }

    const IST_OFFSET = 330 * 60 * 1000;

    const now = new Date(Date.now() + IST_OFFSET);

    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();

    const startDate = new Date(Date.UTC(year, month - 11, 1) - IST_OFFSET);

    const endDate = new Date(Date.UTC(year, month + 1, 1) - IST_OFFSET);

    // 1. Monthly customer collections
    const collections = await Transaction.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          total: { $sum: "$amount" },
        },
      },
    ]);

    // 2. Monthly expenses
    const expenses = await Expense.aggregate([
      {
        $match: {
          expenseDate: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: {
            month: {
              $dateToString: {
                format: "%Y-%m",
                date: "$expenseDate",
                timezone: "UTC",
              },
            },
            type: "$expenseType",
          },
          total: { $sum: "$amount" },
        },
      },
    ]);

    // 3. Monthly installation revenue
    const installationRevenue = await Booking.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" },
          createdAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "UTC",
            },
          },
          total: { $sum: "$installation.charges" },
        },
      },
    ]);

    // 4. Create a map for easy monthly lookup
    const monthlyData = {};

    for (let i = 0; i < 12; i++) {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1),
      );

      const monthKey = date.toISOString().slice(0, 7);

      monthlyData[monthKey] = {
        month: monthKey,
        collections: 0,
        installationRevenue: 0,
        installationExpenses: 0,
        businessExpenses: 0,
        installationProfit: 0,
      };
    }

    // Add collections
    collections.forEach((item) => {
      if (monthlyData[item._id]) {
        monthlyData[item._id].collections = item.total;
      }
    });

    // Add expenses
    expenses.forEach((item) => {
      const month = item._id.month;

      if (!monthlyData[month]) return;

      if (item._id.type === "installation") {
        monthlyData[month].installationExpenses = item.total;
      }

      if (item._id.type === "business") {
        monthlyData[month].businessExpenses = item.total;
      }
    });

    // Add installation revenue
    installationRevenue.forEach((item) => {
      if (monthlyData[item._id]) {
        monthlyData[item._id].installationRevenue = item.total;
      }
    });

    // Calculate installation profit
    Object.values(monthlyData).forEach((item) => {
      item.installationProfit =
        item.installationRevenue - item.installationExpenses;
    });

    return res.status(200).json({
      success: true,
      period: "last_12_months",
      analytics: Object.values(monthlyData),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPaymentMethodBreakdown = async (req, res) => {
  try {
    const result = await Transaction.aggregate([
      {
        $match: {
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$paymentMethod",
          totalAmount: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
        },
      },
      {
        $sort: {
          totalAmount: -1,
        },
      },
    ]);

    const totalCollections = result.reduce(
      (total, item) => total + item.totalAmount,
      0,
    );

    const paymentMethods = result.map((item) => ({
      method: item._id,
      totalAmount: item.totalAmount,
      transactionCount: item.transactionCount,
      percentage:
        totalCollections > 0
          ? Number(((item.totalAmount / totalCollections) * 100).toFixed(2))
          : 0,
    }));

    return res.status(200).json({
      success: true,
      totalCollections,
      paymentMethods,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
