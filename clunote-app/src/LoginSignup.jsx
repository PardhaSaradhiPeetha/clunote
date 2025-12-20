import { useState } from "react";

const API = "http://localhost:5000";

export default function LoginSignup({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);

    const endpoint = isLogin ? `${API}/auth/login` : `${API}/auth/signup`;

    const body = isLogin
      ? { email, password }
      : { name: name.trim(), email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.success) {
        onAuthSuccess( data.user.email || email);
      } else {
        alert(data.message || "Authentication failed");
      }
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Wave loading component
  const WaveLoader = () => (
    <div className="flex items-center justify-center space-x-1">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="w-2 h-6 bg-white rounded-full animate-wave"
          style={{
            animationDelay: `${i * 0.1}s`,
            animationDuration: "1s",
          }}
        />
      ))}
    </div>
  );

  return (
    <section className="h-full bg-linear-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <style>{`
        @keyframes wave {
          0%,
          60%,
          100% {
            transform: scaleY(0.4);
          }
          30% {
            transform: scaleY(1);
          }
        }
        .animate-wave {
          animation: wave infinite ease-in-out;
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
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              disabled={loading}
            />
          )}

          <input
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200"
            placeholder="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            disabled={loading}
          />

          <div className="relative">
            <input
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200 pr-12"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              disabled={loading}
            />

            {isLogin && (
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-800 mt-1"
                onClick={() => (window.location.href = "/forgot-password")}
              >
                Forgot password?
              </button>
            )}

            <button
              className="absolute right-3 top-1/3 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors text-sm disabled:opacity-50"
              onClick={() => setShowPassword(!showPassword)}
              type="button"
              disabled={loading}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-300 hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center h-12"
            onClick={handleSubmit}
            disabled={loading || !email || !password || (!isLogin && !name)}
          >
            {loading ? <WaveLoader /> : isLogin ? "Sign in" : "Create account"}
          </button>

          <div className="pt-4 border-t border-gray-100">
            <button
              className="w-full text-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200 disabled:opacity-50"
              onClick={() => {
                setIsLogin(!isLogin);
                if (isLogin) setName("");
              }}
              type="button"
              disabled={loading}
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-gray-400">
          <p>By continuing, you agree to our Terms and Privacy Policy</p>
        </div>
      </div>
    </section>
  );
}
