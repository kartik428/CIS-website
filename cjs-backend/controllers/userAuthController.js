import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// CUSTOMER SIGNUP
const signupUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    // 2. Validate password length
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long",
      });
    }

    // 3. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists. Please login.",
      });
    }

    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create customer
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
    });

    // 7. Generate JWT
    const token = generateToken(user._id.toString());

    // 8. Send response
    return res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error("Customer signup error:", error);

    return res.status(500).json({
      message: "Signup failed",
      error: error.message,
    });
  }
};

// CUSTOMER LOGIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 2. Find customer
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // if (!user.password) {
    //   return res.status(401).json({
    //     message: "Please login using Google for this account.",
    //   });
    // }
    
    // 3. Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4. Generate JWT
    const token = generateToken(user._id.toString());

    // 5. Send response
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error("Customer login error:", error);

    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// GOOGLE CUSTOMER LOGIN
const googleLoginUser = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required",
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        message: "Google authentication is not configured",
      });
    }

    // 1. Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    // 2. Extract verified Google information
    const payload = ticket.getPayload();

    const { sub: googleId, name: googleName, email, email_verified } = payload;

    const customerName =
      googleName?.trim() || email?.split("@")[0] || "SecureCam Customer";

    if (!email || !email_verified) {
      return res.status(401).json({
        message: "Google email is not verified",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 3. Find existing customer
    let user = await User.findOne({
      email: normalizedEmail,
    });

    if (user) {
      if (user.googleId && user.googleId !== googleId) {
        return res.status(409).json({
          message: "This email is already linked to another Google account",
        });
      }

      if (!user.googleId) {
        user.googleId = googleId;
        user.authProvider = user.password ? "both" : "google";

        if (!user.name?.trim()) {
          user.name = customerName;
        }

        await user.save();
      }
    } else {
      // 4. Create a new Google customer
      user = await User.create({
        name: customerName,
        email: normalizedEmail,
        googleId,
        authProvider: "google",
        password: null,
        phone: "",
      });
    }

    // 5. Generate existing SecureCam JWT
    const token = generateToken(user._id.toString());

    // 6. Return the same response structure
    return res.status(200).json({
      message: "Google login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error("Google customer login error:", error);

    return res.status(401).json({
      message: "Google authentication failed",
    });
  }
};

export { signupUser, loginUser, googleLoginUser };
