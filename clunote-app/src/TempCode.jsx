import { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function TempCode({
    onOpenFile,
    onLogin,
    onCancel,
    isLoggedIn,
}) {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit() {
        if (code.length !== 6) {
            setError("Enter a 6-digit code");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API}/temp/${code}`);
            if (!res.ok) throw new Error("Invalid or expired code");

            const data = await res.json();

            if (!data.success) {
                throw new Error("Invalid or expired code");
            }

            //put code in URL
            window.history.pushState({}, "", `/temp/${code}`);

            onOpenFile({
                id: data.file.temp_public_id,
                title: data.file.title,
                content: data.file.content,
                isTemp: true,
                expiresAt: data.file.expires_at,
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSubmit();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
                {/* Header */}
                <div className="mb-5 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Open temporary file
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Enter the 6-digit access code
                    </p>
                </div>

                {/* Input */}
                <input
                    value={code}
                    onChange={(e) =>
                        setCode(e.target.value.toUpperCase().slice(0, 6))
                    }
                    onKeyDown={handleKeyDown}
                    placeholder="ABC123"
                    disabled={loading}
                    autoFocus
                    className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-center font-mono text-lg tracking-widest focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50"
                />

                {/* Error */}
                {error && (
                    <p className="mb-3 text-center text-sm text-red-600">
                        {error}
                    </p>
                )}

                {/* Primary action */}
                <button
                    onClick={handleSubmit}
                    disabled={loading || code.length !== 6}
                    className={`mb-4 w-full rounded-lg py-3 text-sm font-medium transition
          ${loading || code.length !== 6
                            ? "cursor-not-allowed bg-gray-200 text-gray-400"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                >
                    {loading ? "Opening…" : "Open file"}
                </button>

                {/* Secondary actions */}
                <div className="flex gap-2">
                    {!isLoggedIn && (
                        <button
                            onClick={onLogin}
                            className="flex-1 rounded-lg border border-blue-600 py-2 text-sm text-blue-600 hover:bg-blue-50"
                        >
                            Login
                        </button>
                    )}

                    <button
                        onClick={onCancel}
                        className="flex-1 rounded-lg border border-gray-300 py-2 text-sm text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}