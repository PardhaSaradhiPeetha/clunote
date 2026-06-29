const bcrypt = require("bcryptjs");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const {
    clearAuthCookie,
    clearUserOtp,
    createAuthToken,
    normalizeEmail,
    publicUser,
    setAuthCookie,
    setUserOtp,
    isValidUserOtp,
} = require("../utils/auth");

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

        const token = createAuthToken(newUser._id);
        setAuthCookie(res, token);

        return res.json({
            success: true,
            token,
            user: publicUser(newUser),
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

        const token = createAuthToken(user._id);
        setAuthCookie(res, token);

        return res.json({
            success: true,
            token,
            user: publicUser(user),
        });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Server error" });
    }
};

// LOGOUT
exports.logoutUser = (req, res) => {
    clearAuthCookie(res);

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

        const otp = setUserOtp(user);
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

        if (!isValidUserOtp(user, otp)) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        clearUserOtp(user);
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

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail) {
            return res.json({ success: false, message: "Email is required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        const otp = setUserOtp(user);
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

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp) {
            return res.json({ success: false, message: "Email and OTP are required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (!isValidUserOtp(user, otp)) {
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
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp || !newPassword) {
            return res.json({ success: false, message: "Email, OTP and new password are required" });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user)
            return res.json({ success: false, message: "User not found" });

        if (!isValidUserOtp(user, otp)) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        const hashed = await bcrypt.hash(newPassword, 10);

        user.password = hashed;
        clearUserOtp(user);
        await user.save();

        return res.json({ success: true, message: "Password updated" });
    } catch (err) {
        console.log(err);
        return res.json({ success: false, message: "Failed to reset password" });
    }
};
