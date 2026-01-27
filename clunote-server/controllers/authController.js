const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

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
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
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
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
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
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
    });

    return res.json({
        success: true,
        mode: "temp",
        message: "Logged out, switched to temp session",
    });
};

// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated"
            });
        }

        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id);
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const match = await bcrypt.compare(currentPassword, user.password);
        if (!match)
            return res.json({ success: false, message: "Current password incorrect" });

        const hashed = await bcrypt.hash(newPassword, 10);

        user.password = hashed;
        user.lastLogin = Date.now();
        await user.save();

        return res.json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (err) {
        console.log("Change password error:", err);
        return res.json({ success: false, message: "Server error" });
    }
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

// FORGOT PASSWORD → Send OTP
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const otp = Math.floor(100000 + Math.random() * 900000);
        user.resetOTP = otp;
        user.resetOTPExpire = Date.now() + 5 * 60 * 1000; // 5 minutes
        await user.save();

        await sendEmail(email, "Your OTP Code", `Your OTP is: ${otp}`);


        return res.json({ success: true, message: "OTP sent to your email" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to send OTP" });
    }
};

// VERIFY OTP
exports.verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user || !user.resetOTP)
        return res.json({ success: false, message: "OTP not requested" });

    if (Date.now() > user.resetOTPExpire)
        return res.json({ success: false, message: "OTP expired" });

    if (user.resetOTP !== Number(otp))
        return res.json({ success: false, message: "Invalid OTP" });


    return res.json({ success: true, message: "OTP verified" });
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user)
            return res.json({ success: false, message: "User not found" });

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