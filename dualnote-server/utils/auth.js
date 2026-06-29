const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";
const authCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
};

const tokenMaxAge = 7 * 24 * 60 * 60 * 1000;
const otpMaxAge = 5 * 60 * 1000;

const normalizeEmail = (email) => String(email || "")
    .trim()
    .toLowerCase();

const createAuthToken = (userId) => jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
);

const publicUser = (user) => ({
    id: user._id,
    username: user.username,
    email: user.email,
});

const setAuthCookie = (res, token) => {
    res.cookie("token", token, {
        ...authCookieOptions,
        maxAge: tokenMaxAge,
    });
};

const clearAuthCookie = (res) => {
    res.clearCookie("token", authCookieOptions);
};

const createOtp = () => Math.floor(100000 + Math.random() * 900000);

const setUserOtp = (user, otp = createOtp()) => {
    user.resetOTP = otp;
    user.resetOTPExpire = Date.now() + otpMaxAge;
    return otp;
};

const isValidUserOtp = (user, otp) => (
    user.resetOTP === Number(otp) &&
    Date.now() <= user.resetOTPExpire
);

const clearUserOtp = (user) => {
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;
};

module.exports = {
    authCookieOptions,
    clearAuthCookie,
    clearUserOtp,
    createAuthToken,
    normalizeEmail,
    publicUser,
    setAuthCookie,
    setUserOtp,
    isValidUserOtp,
};
