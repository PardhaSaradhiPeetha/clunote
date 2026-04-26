import { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function ForgotPassword({ onBack }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  async function sendOTP() {
    if (!email || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      setMessage(data.message || "Failed to send OTP");
      if (data.success) setStep(2);
    } catch {
      setMessage("Unable to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOTP() {
    if (!otp || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp }),
      });

      const data = await res.json();
      setMessage(data.message || "Failed to verify OTP");
      if (data.success) setStep(3);
    } catch {
      setMessage("Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    if (!newPassword || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp,
          newPassword,
        }),
      });

      const data = await res.json();
      setMessage(data.message || "Failed to reset password");
      if (data.success) onBack();
    } catch {
      setMessage("Unable to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 flex justify-center items-center h-full">
      <div className="bg-white p-6 rounded-xl shadow-lg w-80">
        <h2 className="text-xl font-semibold mb-4">
          {["Forgot Password", "Verify OTP", "Reset Password"][step - 1]}
        </h2>

        {message && <p className="text-sm text-center mb-3">{message}</p>}

        {step === 1 && (
          <>
            <input
              className="w-full p-2 border rounded mb-3"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded"
              onClick={sendOTP}
              disabled={loading}
            >
              Send OTP
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              className="w-full p-2 border rounded mb-3"
              placeholder="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded"
              onClick={verifyOTP}
              disabled={loading}
            >
              Verify OTP
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <input
              type="password"
              className="w-full p-2 border rounded mb-3"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded"
              onClick={resetPassword}
              disabled={loading}
            >
              Reset Password
            </button>
          </>
        )}

        <button className="w-full text-gray-600 mt-4" onClick={onBack}>
          Back to Login
        </button>
      </div>
    </div>
  );
}
