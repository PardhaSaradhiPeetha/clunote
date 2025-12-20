const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController.js");
const { verifyToken } = require("../middleware/authMiddleware.js");

// Auth main routes
router.post("/signup", auth.registerUser);
router.post("/login", auth.loginUser);
router.post("/logout", verifyToken, auth.logoutUser);
router.post("/change-password", verifyToken, auth.changePassword);

// Get logged in user profile - SIMPLIFIED
router.get("/me", verifyToken, auth.getUserProfile);

// Forgot password routes
router.post("/forgot-password", auth.forgotPassword);
router.post("/verify-otp", auth.verifyOtp);
router.post("/reset-password", auth.resetPassword);

module.exports = router;