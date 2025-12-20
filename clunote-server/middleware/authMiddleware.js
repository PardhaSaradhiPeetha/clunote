const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      // Instead of sending response, attach null user and continue
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      // Clear invalid token
      res.clearCookie("token");
      req.user = null;
      return next();
    }

    // Attach user to request
    req.user = user;
    next();

  } catch (err) {
    // Clear invalid token on any error
    res.clearCookie("token");
    req.user = null;
    next();
  }
};