
import express from "express";

import {
  signupUser,
  loginUser,
  googleLoginUser
} from "../controllers/userAuthController.js";

import protectUser from "../middleware/userAuth.js";
import { userLoginLimiter } from "../middleware/rateLimiter.js";


const router = express.Router();

// Customer Signup
router.post("/signup", signupUser);

// Customer Login
router.post("/login", userLoginLimiter, loginUser);

// Google Customer Login
router.post("/google", userLoginLimiter, googleLoginUser);

// Protected Customer Profile
router.get("/profile", protectUser, (req, res) => {
  res.status(200).json({
    message: "Customer profile fetched successfully",
    user: req.user
  });
});

export default router;
