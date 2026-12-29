import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

import packageRoutes from "./routes/packageRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import subcategoryRoutes from "./routes/subcategoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import brandRoutes from "./routes/brandsRoute.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import userAuthRoutes from "./routes/userAuthRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import adminManagementRoutes from "./routes/adminManagementRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";


// Import rate limiters
import {
  adminApiLimiter,
  userApiLimiter,
  separateApiLimiter,
} from "./middleware/rateLimiter.js";
import redisClient from "./config/redis.js";

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5001",
      "http://localhost:5173",
      "http://localhost:5174",
      "https://cjs-frontend.vercel.app",
      "https://admin-cis.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-client-type"],
  }),
);

app.use(express.json());

// Admin login has its own login limiter.
app.use(
  "/api/admin",
  (req, res, next) => {
    if (req.path === "/login") {
      return next();
    }

    adminApiLimiter(req, res, next);
  },
  adminRoutes,
);

// User login has its own login limiter.
app.use(
  "/api/user-auth",
  (req, res, next) => {
    if (req.path === "/login") {
      return next();
    }

    userApiLimiter(req, res, next);
  },
  userAuthRoutes,
);

// Shared data APIs
app.use("/api/packages", separateApiLimiter, packageRoutes);
app.use("/api/categories", separateApiLimiter, categoryRoutes);
app.use("/api/subcategories", separateApiLimiter, subcategoryRoutes);
app.use("/api/products", separateApiLimiter, productRoutes);
app.use("/api/brands", separateApiLimiter, brandRoutes);
app.use("/api/bookings", separateApiLimiter, bookingRoutes);
app.use("/api/enquiries", separateApiLimiter, enquiryRoutes);

app.use("/api/admin/transactions", transactionRoutes);
app.use("/api/admin/expenses", expenseRoutes);
app.use("/api/admin/finance", financeRoutes);
app.use("/api/payments", paymentRouter);
app.use("/api/roles", roleRoutes);
app.use("/api/admins", adminManagementRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chatbot", chatbotRoutes);

//server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect MongoDB
    await connectDB();

    // Connect Redis (optional)
    try {
      if (process.env.REDIS_URL) {
        await redisClient.connect();
        console.log("Redis connected successfully");
      } else {
        console.log("Redis URL not configured. Caching disabled.");
      }
    } catch (redisError) {
      console.error("Redis connection failed:", redisError.message);
      console.log("Server continuing without Redis...");
    }

    // Start Express server
    app.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
