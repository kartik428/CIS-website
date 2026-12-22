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

// Import rate limiters
import { adminApiLimiter, userApiLimiter, separateApiLimiter } from "./middleware/rateLimiter.js";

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

// USER APIs

// app.use('/api/packages', userApiLimiter, packageRoutes);
// app.use('/api/categories', userApiLimiter, categoryRoutes);
// app.use('/api/subcategories', userApiLimiter, subcategoryRoutes);
// app.use('/api/products', userApiLimiter, productRoutes);
// app.use('/api/brands', userApiLimiter, brandRoutes);
// app.use('/api/bookings', userApiLimiter, bookingRoutes);
// app.use('/api/enquiries', userApiLimiter, enquiryRoutes);


// Shared data APIs
app.use("/api/packages", separateApiLimiter, packageRoutes);
app.use("/api/categories", separateApiLimiter, categoryRoutes);
app.use("/api/subcategories", separateApiLimiter, subcategoryRoutes);
app.use("/api/products", separateApiLimiter, productRoutes);
app.use("/api/brands", separateApiLimiter, brandRoutes);
app.use("/api/bookings", separateApiLimiter, bookingRoutes);
app.use("/api/enquiries", separateApiLimiter, enquiryRoutes);

//server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
