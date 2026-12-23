import rateLimit from "express-rate-limit";

// User API: 10 requests/minute
export const userApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

// Admin API: 10 requests/minute
export const adminApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

export const separateApiLimiter = (req, res, next) => {
  const clientType = req.headers["x-client-type"];

  if (clientType === "admin") {
    return adminApiLimiter(req, res, next);
  }

  return userApiLimiter(req, res, next);
};

// Login rate limiter

export const userLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

export const adminLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});
