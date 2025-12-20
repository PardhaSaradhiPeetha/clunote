import { useState, useEffect } from "react";

export default function ProfileCard({
  isLoggedIn = false,
  onLoginClick = () => {},
}) {
  const [user, setUser] = useState(null);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // new + confirm password states
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const API = "http://localhost:5000";

  // Fetch logged-in user details
  useEffect(() => {
    if (!isLoggedIn) return;

    fetch(`${API}/auth/me`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser({
            username: data.user.username,
            email: data.user.email,
            filesCount: data.user.filesCount || 0,
            foldersCount: data.user.foldersCount || 0,
            lastLogin: data.user.createdAt,
          });
        }
      })
      .catch((err) => console.log("Profile load error:", err));
  }, [isLoggedIn]);

  // Safe fallback when user is not logged in
  const displayUser = user || {
    username: "Guest",
    email: "guest@example.com",
    filesCount: 0,
    foldersCount: 0,
    lastLogin: new Date().toISOString(),
  };

  const initial = displayUser.username.charAt(0);
  const avatarColor = user ? "bg-blue-500" : "bg-gray-500";

  // Format timestamps
  const formatTime = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diff = Math.floor((now - date) / (1000 * 60));

    if (diff < 1) return "Just now";
    if (diff < 60) return `${diff} mins ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;
    return `${Math.floor(diff / 1440)} days ago`;
  };

  // Handle Change Password Submit
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    const current = e.target.current.value;

    if (newPass !== confirmPass) {
      alert("Passwords do not match");
      return;
    }

    const res = await fetch(`${API}/auth/change-password`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: current,
        newPassword: newPass,
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Password changed successfully");
      setShowChangePassword(false);
      setNewPass("");
      setConfirmPass("");
    } else {
      alert(data.message);
    }
  };

  return (
    <section className="h-full bg-linear-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-96 border border-gray-100">
        {/* HEADER */}
        <div className="flex items-center space-x-4 mb-8">
          <div
            className={`${avatarColor} w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold`}
          >
            {initial}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {displayUser.username}
            </h2>
            <p className="text-gray-500 text-sm">{displayUser.email}</p>
            {!isLoggedIn && (
              <p className="text-xs text-blue-600 mt-1">
                Guest Mode - Login for full access
              </p>
            )}
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div
            className={`p-4 rounded-lg ${
              isLoggedIn ? "bg-blue-50" : "bg-gray-50"
            }`}
          >
            <div
              className={`text-2xl font-bold ${
                isLoggedIn ? "text-blue-600" : "text-gray-400"
              }`}
            >
              {displayUser.filesCount}
            </div>
            <div
              className={`${
                isLoggedIn ? "text-blue-600" : "text-gray-500"
              } text-sm`}
            >
              Files
            </div>
          </div>

          <div
            className={`p-4 rounded-lg ${
              isLoggedIn ? "bg-green-50" : "bg-gray-50"
            }`}
          >
            <div
              className={`text-2xl font-bold ${
                isLoggedIn ? "text-green-600" : "text-gray-400"
              }`}
            >
              {displayUser.foldersCount}
            </div>
            <div
              className={`${
                isLoggedIn ? "text-green-600" : "text-gray-500"
              } text-sm`}
            >
              Folders
            </div>
          </div>
        </div>

        {/* LAST LOGIN */}
        <div className="mb-6 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-500">
            {isLoggedIn ? "Last login" : "Current session"}
          </div>
          <div className="text-gray-800">
            {formatTime(displayUser.lastLogin)}
          </div>
        </div>

        {/* LOGGED IN UI */}
        {isLoggedIn ? (
          <>
            {/* Toggle Change Password */}
            <button
              onClick={() => setShowChangePassword(!showChangePassword)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg mb-4"
            >
              {showChangePassword ? "Hide Change Password" : "Change Password"}
            </button>

            {/* CHANGE PASSWORD PANEL */}
            {showChangePassword && (
              <div className="mb-4 p-4 border rounded-lg mt-2 bg-gray-50">
                <form onSubmit={handlePasswordChange} className="space-y-3">
                  <input
                    name="current"
                    type="password"
                    placeholder="Current Password"
                    className="w-full p-2 border rounded"
                    required
                  />

                  <input
                    name="newPass"
                    type="password"
                    placeholder="New Password"
                    className="w-full p-2 border rounded"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    required
                  />

                  <input
                    name="confirm"
                    type="password"
                    placeholder="Confirm Password"
                    className="w-full p-2 border rounded"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    required
                  />

                  {/* Password mismatch message */}
                  {newPass && confirmPass && newPass !== confirmPass && (
                    <p className="text-red-600 text-sm">
                      Passwords do not match
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={
                        !newPass || !confirmPass || newPass !== confirmPass
                      }
                      className={`flex-1 p-2 text-white rounded ${
                        newPass && confirmPass && newPass === confirmPass
                          ? "bg-blue-600 hover:bg-blue-700"
                          : "bg-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Update
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowChangePassword(false);
                        setNewPass("");
                        setConfirmPass("");
                      }}
                      className="flex-1 p-2 border rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* LOGOUT BUTTON */}
            <button
              onClick={() => {
                fetch(`${API}/auth/logout`, {
                  method: "POST",
                  credentials: "include",
                }).then(() => window.location.reload());
              }}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg mt-4"
            >
              Logout
            </button>
          </>
        ) : (
          <button
            onClick={onLoginClick}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg mb-4"
          >
            Login / Sign Up
          </button>
        )}

        <div className="text-center text-xs text-gray-500 mt-2">
          {isLoggedIn ? "Profile" : "Guest"} •{" "}
          {formatTime(displayUser.lastLogin)}
        </div>
      </div>
    </section>
  );
}
