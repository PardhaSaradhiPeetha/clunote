import React, { useState } from 'react';

const API = import.meta.env.VITE_API_URL;

export default function ProfileCard({ user, onLogout, onChangePassword }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChangePassword = async () => {
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`${API}/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to change password");
      }

      setSuccess("Password changed successfully");
      setShowChangePassword(false);

      // clear fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(err.message || "Failed to change password");
    }
  };

  const initial = user.username?.[0]?.toUpperCase() || '?';

  return (
    <div className="h-full flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-md space-y-6">
        {/* Header */}
        <div className="flex gap-4 items-center">
          <div className="bg-blue-500 w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold">
            {initial}
          </div>
          <div>
            <h2 className="font-bold text-lg">{user.username}</h2>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {user.foldersCount ?? 0}
            </p>
            <p className="text-xs text-gray-600 mt-1">Folders</p>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {user.filesCount ?? 0}
            </p>
            <p className="text-xs text-gray-600 mt-1">Files</p>
          </div>
        </div>

        {/* Actions */}
        {showChangePassword ? (
          <div className="space-y-4">
            <input
              type="password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            />
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            />
            {error && <p className="text-red-500">{error}</p>}
            {success && <p className="text-green-500">{success}</p>}
            <div className="flex gap-2">
              <button
                onClick={() => setShowChangePassword(false)}
                className="w-full border border-gray-300 bg-white py-2.5 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                className="w-full bg-blue-500 text-white py-2.5 rounded-lg hover:bg-blue-600 transition"
              >
                Change Password
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={() => setShowChangePassword(true)}
              className="w-full border border-gray-300 bg-white py-2.5 rounded-lg hover:bg-gray-50 transition"
            >
              Change Password
            </button>

            <button
              onClick={onLogout}
              className="w-full bg-red-500 text-white py-2.5 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        )}

        {/* Recent login */}
        <div className="text-xs text-gray-500 text-center pt-2 border-t border-gray-100">
          Last login:{" "}
          {user.lastLogin
            ? new Date(user.lastLogin).toLocaleDateString()
            : "N/A"}
        </div>
      </div>
    </div>
  );
}