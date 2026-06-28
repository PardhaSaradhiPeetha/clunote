const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

const isProduction = process.env.NODE_ENV === "production";
const authCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
};

// REGISTER USER
exports.registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body; // FIXED

        const exists = await User.findOne({ email });
        if (exists)
            return res.json({ success: false, message: "Email already registered" });

        const hashed = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username, 
            email,
            password: hashed,
        });

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            ...authCookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
            token,
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
            },
        });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Server error" });
    }
};

// LOGIN USER
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.json({ success: false, message: "Invalid credentials" });

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            return res.json({ success: false, message: "Invalid credentials" });

        user.lastLogin = Date.now();
        await user.save();

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            ...authCookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
            },
        });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Server error" });
    }
};

// LOGOUT
exports.logoutUser = (req, res) => {
    res.clearCookie("token", authCookieOptions);

    return res.json({
        success: true,
        mode: "temp",
        message: "Logged out, switched to temp session",
    });
};

// GET PROFILE
exports.getUserProfile = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const user = await User.findById(req.user.id).select(
            "username email createdAt lastLogin"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }

        return res.json({
            success: true,
            user,
        });
    } catch (err) {
        console.error("Get profile error:", err);
        return res.status(500).json({ success: false });
    }
};

exports.requestChangePasswordOtp = async (req, res) => {
    try {
        const { currentPassword } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) return res.json({ success: false });

        const match = await bcrypt.compare(currentPassword, user.password);
        if (!match)
            return res.json({ success: false, message: "Wrong password" });

        const otp = Math.floor(100000 + Math.random() * 900000);

        user.resetOTP = otp;
        user.resetOTPExpire = Date.now() + 5 * 60 * 1000;
        await user.save();

        await sendEmail(
            user.email,
            "Change Password OTP",
            `Your OTP is ${otp}`
        );

        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.json({ success: false });
    }
};

exports.verifyChangePasswordOtp = async (req, res) => {
    try {
        const { otp, newPassword } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) return res.json({ success: false });

        if (
            user.resetOTP !== Number(otp) ||
            Date.now() > user.resetOTPExpire
        ) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetOTP = undefined;
        user.resetOTPExpire = undefined;
        user.lastLogin = Date.now();
        await user.save();

        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.json({ success: false });
    }
};


// FORGOT PASSWORD → Send OTP
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const normalizedEmail = String(email || "")
            .trim()
            .toLowerCase();

        if (!normalizedEmail) {
            return res.json({ success: false, message: "Email is required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const otp = Math.floor(100000 + Math.random() * 900000);
        user.resetOTP = otp;
        user.resetOTPExpire = Date.now() + 5 * 60 * 1000; // 5 minutes
        await user.save();

        await sendEmail(normalizedEmail, "Your OTP Code", `Your OTP is: ${otp}`);


        return res.json({ success: true, message: "OTP sent to your email" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to send OTP" });
    }
};

// VERIFY FORGOT PASSWORD OTP
exports.verifyForgotPasswordOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const normalizedEmail = String(email || "")
            .trim()
            .toLowerCase();

        if (!normalizedEmail || !otp) {
            return res.json({ success: false, message: "Email and OTP are required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (
            user.resetOTP !== Number(otp) ||
            Date.now() > user.resetOTPExpire
        ) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        return res.json({ success: true, message: "OTP verified" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to verify OTP" });
    }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    try {
        const normalizedEmail = String(email || "")
            .trim()
            .toLowerCase();

        if (!normalizedEmail || !otp || !newPassword) {
            return res.json({ success: false, message: "Email, OTP and new password are required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        if (
            user.resetOTP !== Number(otp) ||
            Date.now() > user.resetOTPExpire
        ) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        const hashed = await bcrypt.hash(newPassword, 10);

        user.password = hashed;
        user.resetOTP = undefined;
        user.resetOTPExpire = undefined;
        await user.save();

        return res.json({ success: true, message: "Password updated" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to reset password" });
    }
};
