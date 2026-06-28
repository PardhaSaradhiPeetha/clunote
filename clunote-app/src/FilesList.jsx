import { useState, useEffect } from "react";
import FileIcon from "./assets/file.svg";
import DeleteIcon from "./assets/delete.svg";
import DeleteConfirm from "./DeleteConfirm";

const API = import.meta.env.VITE_API_URL;
const ONE_DAY = 24 * 60 * 60 * 1000;

function FilesList({ onFileOpen, onUnauthorized }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showDelete, setShowDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [files, setFiles] = useState([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    fetch(`${API}/files`, { credentials: "include" })
      .then((res) => {
        if (res.status === 401) {
          onUnauthorized?.();
          return [];
        }

        if (!res.ok) {
          throw new Error("Failed to load files");
        }

        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          setFiles([]);
          return;
        }

        const mapped = data.map((f) => ({
          id: f.client_file_id,
          title: f.title,
          createdAt: new Date(f.created_at),
        }));
        setFiles(mapped);
      })
      .catch(console.error);
  }, [onUnauthorized]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  const confirmDelete = (file) => {
    setDeleteTarget(file);
    setShowDelete(true);
  };

  const deleteFile = () => {
    if (!deleteTarget) return;

    fetch(`${API}/files/${deleteTarget.id}`, {
      method: "DELETE",
      credentials: "include",
    })
      .then((res) => {
        if (res.status === 401) {
          onUnauthorized?.();
          return;
        }

        if (!res.ok) throw new Error("Delete failed");

        setFiles((prev) =>
          prev.filter((f) => f.id !== deleteTarget.id)
        );
        setShowDelete(false);
        setDeleteTarget(null);
      })
      .catch(console.error);
  };

  const filteredFiles = files.filter((file) => {
    const isRecent = now - file.createdAt.getTime() < ONE_DAY;

    return (
      file.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter !== "recent" || isRecent)
    );
  });

  return (
    <section className="border border-gray-300 rounded-lg bg-white p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Files</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg py-2 px-4 w-64 focus:outline-none focus:border-blue-500"
          placeholder="Search files..."
        />
      </div>

      <div className="flex gap-2 mb-6">
        {["all", "recent"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm ${
              filter === f
                ? "bg-blue-500 text-white"
                : "bg-gray-100"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
            onClick={() => onFileOpen(file)}
          >
            <div className="flex items-center gap-4">
              <img src={FileIcon} className="w-8 h-8" />
              <div>
                <h3 className="font-medium">{file.title}</h3>
                <p className="text-sm text-gray-600">
                  {file.createdAt.toLocaleDateString()}
                </p>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                confirmDelete(file);
              }}
              className="p-2 hover:bg-red-50 rounded transition-colors"
            >
              <img
                src={DeleteIcon}
                className="w-5 h-5 opacity-70"
              />
            </button>
          </div>
        ))}
      </div>

      {filteredFiles.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No files found
        </div>
      )}

      <DeleteConfirm
        show={showDelete}
        title={deleteTarget?.title}
        onCancel={() => {
          setShowDelete(false);
          setDeleteTarget(null);
        }}
        onConfirm={deleteFile}
      />
    </section>
  );
}

export default FilesList;
