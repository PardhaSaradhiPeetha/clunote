const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");


let otpStore = {};

// -------------------------------------
// REGISTER USER
// -------------------------------------
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const exists = await User.findOne({ email });
        if (exists)
            return res.json({ success: false, message: "Email already registered" });

        const hashed = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username: name,
            email,
            password: hashed,
        });

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({ success: true, message: "Account created" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Server error" });
    }
};


// -------------------------------------
// LOGIN USER
// -------------------------------------
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.json({ success: false, message: "Invalid credentials" });

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            return res.json({ success: false, message: "Invalid credentials" });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({ success: true, message: "Login successful" });

    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Server error" });
    }
};


// -------------------------------------
// LOGOUT
// -------------------------------------
exports.logoutUser = (req, res) => {
    res.clearCookie("token");
    return res.json({ success: true, message: "Logged out" });
};


//-------------------------------------
//Change Password
//--------------------------------------
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // verifyToken attaches req.user.id
        const user = await User.findById(req.user.id);
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const match = await bcrypt.compare(currentPassword, user.password);
        if (!match)
            return res.json({ success: false, message: "Current password incorrect" });

        // Hash new password
        const hashed = await bcrypt.hash(newPassword, 10);

        // Update password
        await User.findByIdAndUpdate(user._id, { password: hashed });

        return res.json({ success: true, message: "Password changed successfully" });

    } catch (err) {
        console.log("Change password error:", err);
        return res.json({ success: false, message: "Server error" });
    }
};


// -------------------------------------
// GET PROFILE
// -------------------------------------
exports.getUserProfile = async (req, res) => {
    try {
        // If no user attached (token invalid or missing)
        if (!req.user) {
            return res.json({
                success: false,
                user: null,
                message: "Not authenticated"
            });
        }

        // User is authenticated
        return res.json({
            success: true,
            user: req.user
        });

    } catch (err) {
        console.error("Get profile error:", err);
        return res.json({
            success: false,
            user: null,
            message: "Server error"
        });
    }
};

// -------------------------------------
// FORGOT PASSWORD → Send OTP
// -------------------------------------
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        otpStore[email] = {
            otp,
            expires: Date.now() + 5 * 60 * 1000, // 5 minutes
        };

        await sendEmail(email, "Your OTP Code", `Your OTP is: ${otp}`);

        return res.json({ success: true, message: "OTP sent to your email" });

    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to send OTP" });
    }
};


// -------------------------------------
// VERIFY OTP
// -------------------------------------
exports.verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    const stored = otpStore[email];

    if (!stored)
        return res.json({ success: false, message: "OTP not requested" });

    if (Date.now() > stored.expires)
        return res.json({ success: false, message: "OTP expired" });

    if (stored.otp !== otp)
        return res.json({ success: false, message: "Invalid OTP" });

    return res.json({ success: true, message: "OTP verified" });
};


// -------------------------------------
// RESET PASSWORD
// -------------------------------------
exports.resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;

    try {
        const hashed = await bcrypt.hash(newPassword, 10);

        await User.findOneAndUpdate(
            { email },
            { password: hashed }
        );

        delete otpStore[email];

        return res.json({ success: true, message: "Password updated" });

    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to reset password" });
    }
};