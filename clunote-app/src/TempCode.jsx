import { useState } from "react";

import { apiFetch } from "./api";
import { setTempPath } from "./utils/tempCode";

export default function TempCode({ onOpenFile, onLogin, onCancel, isLoggedIn }) {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const openTemp = async () => {
        if (code.length !== 6) return setError("Enter 6-digit code");

        setLoading(true);
        setError("");

        try {
            const res = await apiFetch(`/temp/${code}`);
            if (!res.ok) throw new Error();

            const data = await res.json();

            setTempPath(code, "push");

            onOpenFile({
                id: data.temp_public_id || code,
                title: data.title || "Untitled",
                content: data.content || "",
                isTemp: true,
            });
        } catch {
            setError("Invalid or expired code");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
                <h2 className="mb-1 text-center text-lg font-semibold">
                    Open temporary file
                </h2>
                <p className="mb-4 text-center text-sm text-gray-500">
                    Enter the 6-digit access code
                </p>

                <input
                    value={code}
                    onChange={(e) =>
                        setCode(e.target.value.toLowerCase().slice(0, 6))
                    }
                    onKeyDown={(e) => e.key === "Enter" && openTemp()}
                    placeholder="abc123"
                    disabled={loading}
                    autoFocus
                    className="mb-3 w-full rounded-lg border px-4 py-3 text-center font-mono tracking-widest"
                />

                {error && (
                    <p className="mb-3 text-center text-sm text-red-600">{error}</p>
                )}

                <button
                    onClick={openTemp}
                    disabled={loading || code.length !== 6}
                    className="mb-4 w-full rounded-lg py-2 text-sm bg-blue-600 text-white disabled:bg-gray-200 disabled:text-gray-400"
                >
                    {loading ? "Opening…" : "Open"}
                </button>

                <div className="flex gap-2">
                    {!isLoggedIn && (
                        <button
                            onClick={onLogin}
                            className="flex-1 rounded-lg border py-2 text-sm hover:bg-gray-50"
                        >
                            Login
                        </button>
                    )}

                    {/* Cancel closes modal */}
                    <button
                        onClick={onCancel}
                        className="flex-1 rounded-lg border py-2 text-sm hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
