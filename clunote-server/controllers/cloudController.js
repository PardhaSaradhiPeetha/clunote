const sendEmail = require("../utils/sendEmail");

let verificationCodes = {};

exports.sendVerificationCode = async (req, res) => {
    try {
        const { email } = req.body;

        // Use the logged-in user's email from middleware
        const userEmail = req.user.email;

        const code = Math.floor(100000 + Math.random() * 900000).toString();

        verificationCodes[userEmail] = {
            code,
            expires: Date.now() + 10 * 60 * 1000, // 10 minutes
        };

        await sendEmail(userEmail, "Clunote Verification Code",
            `Your verification code is: <strong>${code}</strong><br><br>
      This code will expire in 10 minutes.`);

        return res.json({ success: true, message: "Verification code sent" });
    } catch (err) {
        console.error("Send code error:", err);
        return res.json({ success: false, message: "Failed to send code" });
    }
};

exports.verifyCode = async (req, res) => {
    try {
        const { code } = req.body;
        const userEmail = req.user.email;

        const stored = verificationCodes[userEmail];

        if (!stored) {
            return res.json({ success: false, message: "No verification code requested" });
        }

        if (Date.now() > stored.expires) {
            delete verificationCodes[userEmail];
            return res.json({ success: false, message: "Verification code expired" });
        }

        if (stored.code !== code) {
            return res.json({ success: false, message: "Invalid verification code" });
        }

        // Code is valid - mark as verified
        delete verificationCodes[userEmail];

        // Update user in database
        const User = require("../models/User");
        await User.findByIdAndUpdate(req.user.id, {
            cloudConnected: true,
            cloudSyncEnabled: true
        });

        return res.json({
            success: true,
            message: "Cloud connected successfully",
            cloudConnected: true
        });
    } catch (err) {
        console.error("Verify code error:", err);
        return res.json({ success: false, message: "Failed to verify code" });
    }
};