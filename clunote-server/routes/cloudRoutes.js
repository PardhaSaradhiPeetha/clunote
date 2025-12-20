const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware.js");
const cloudController = require("../controllers/cloudController.js"); // You need this file

// Protected cloud routes
router.post("/send-code", verifyToken, cloudController.sendVerificationCode);
router.post("/verify-code", verifyToken, cloudController.verifyCode);

module.exports = router;