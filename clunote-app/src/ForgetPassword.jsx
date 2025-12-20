import { useState } from "react";

const API = "http://localhost:5000";

export default function ForgotPassword({ onBack }) {
  const [step, setStep] = useState(1); // 1 = email, 2 = otp verify
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  async function sendOTP() {
    if (!email) return alert("Enter your email");

    const res = await fetch(`${API}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    alert(data.message);

    if (data.success) setStep(2);
  }

  async function resetPassword() {
    if (!otp || !newPassword) return alert("Enter all fields");

    const res = await fetch(`${API}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp, newPassword }),
    });

    const data = await res.json();
    alert(data.message);

    if (data.success) onBack();
  }

  return (
    <div className="p-4 flex justify-center items-center h-full">
      <div className="bg-white p-6 rounded-xl shadow-lg w-80">
        <h2 className="text-xl font-semibold mb-4">
          {step === 1 ? "Forgot Password" : "Verify OTP"}
        </h2>

        {step === 1 && (
          <>
            <input
              className="w-full p-2 border rounded mb-3"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded"
              onClick={sendOTP}
            >
              Send OTP
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              className="w-full p-2 border rounded mb-3"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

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
