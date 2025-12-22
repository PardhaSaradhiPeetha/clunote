const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  // Password reset OTP
  resetOTP: Number,
  resetOTPExpire: Date,

  createdAt: {
    type: Date,
    default: Date.now
  },

  lastLogin: Date,

});

module.exports = mongoose.model("User", userSchema);
