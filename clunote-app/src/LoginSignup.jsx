import { useState } from "react";
import { setAuthToken } from "./api";

const API = import.meta.env.VITE_API_URL;

function WaveLoader() {
  return (
    <div className="flex items-center justify-center space-x-1">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="w-2 h-6 bg-white rounded-full animate-wave"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  );
}

export default function LoginSignup({ onAuthSuccess, onForgot }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (loading) return;

    setLoading(true);
    setError("");

    const endpoint = isLogin
      ? `${API}/auth/login`
      : `${API}/auth/signup`;

    const payload = isLogin
      ? { email, password }
      : { username: username.trim(), email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (data.success && data.user) {
        setAuthToken(data.token);
        onAuthSuccess(data.user);
      } else {
        throw new Error(data.message || "Invalid server response");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="h-full bg-linear-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <style>{`
        @keyframes wave {
          0%, 60%, 100% { transform: scaleY(0.4); }
          30% { transform: scaleY(1); }
        }
        .animate-wave {
          animation: wave 1s infinite ease-in-out;
        }
      `}</style>

      <div className="bg-white rounded-2xl shadow-xl p-8 w-96 border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800">
            {isLogin ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-gray-500 mt-2">
            {isLogin ? "Sign in to continue" : "Join us today"}
          </p>
        </div>

        <div className="space-y-4">
          {!isLogin && (
            <input
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          )}

          <input
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg"
            placeholder="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />

          <div className="relative">
            <input
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg pr-12"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />

            <button
              type="button"
              className="absolute right-3 top-6 -translate-y-1/3 text-sm text-gray-500"
              onClick={() => setShowPassword((v) => !v)}
              disabled={loading}
            >
              {showPassword ? "Hide" : "Show"}
            </button>

            {isLogin && (
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-800 mt-2"
                onClick={() => onForgot?.()}
              >
                Forgot password?
              </button>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-12 flex items-center justify-center"
            onClick={handleSubmit}
            disabled={
              loading ||
              !email ||
              !password ||
              (!isLogin && !username)
            }
          >
            {loading ? <WaveLoader /> : isLogin ? "Sign in" : "Create account"}
          </button>

          <button
            type="button"
            className="w-full text-blue-600 mt-4"
            onClick={() => {
              setIsLogin(!isLogin);
              setUsername("");
            }}
            disabled={loading}
          >
            {isLogin
              ? "Don't have an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </section>
  );
}
