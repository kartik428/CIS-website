
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const protectUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "No customer token provided"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // 2. Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 3. Find customer
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "Customer account not found"
      });
    }

    // 4. Attach customer to request
    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired customer token"
    });
  }
};

export default protectUser;
