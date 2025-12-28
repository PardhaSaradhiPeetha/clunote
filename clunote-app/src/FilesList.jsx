import { useState, useEffect } from "react";
import FileIcon from "./assets/file.svg";
import DeleteIcon from "./assets/delete.svg";
import DeleteConfirm from "./DeleteConfirm";

const API = import.meta.env.VITE_API_URL;
const ONE_DAY = 24 * 60 * 60 * 1000;

function FilesList({ folderId, folderName, onFileOpen }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showDelete, setShowDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [files, setFiles] = useState([]);

  useEffect(() => {
    let url = `${API}/files`;

    if (folderId) {
      url += `?folderId=${folderId}`;
    }

    fetch(url, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch files");
        return res.json();
      })
      .then((data) => {
        console.log("FILES API RESPONSE:", data);

        const mapped = data.map((file) => ({
          id: file.file_id,
          title: file.title,
          createdAt: new Date(file.created_at),
        }));

        console.log("MAPPED FILES:", mapped);
        setFiles(mapped);
      })
      .catch(console.error);
  }, [folderId,document.cookie]);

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
        if (!res.ok) throw new Error("Delete failed");

        setFiles((prev) => prev.filter((f) => f.id !== deleteTarget.id));
        setShowDelete(false);
        setDeleteTarget(null);
      })
      .catch(console.error);
  };

  const filteredFiles = files.filter((file) => {
    const isRecent = Date.now() - file.createdAt.getTime() < ONE_DAY;

    return (
      file.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter !== "recent" || isRecent)
    );
  });


  return (
    <section className="border border-gray-300 rounded-lg bg-white p-6 h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          {folderName || "Files"}
        </h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg py-2 px-4 w-64 focus:outline-none focus:border-blue-500"
          placeholder="Search files..."
        />
      </div>

      {/* Controls */}
      <div className="flex gap-2 mb-6">
        {["all", "recent"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm ${filter === f ? "bg-blue-500 text-white" : "bg-gray-100"
              }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Files List */}
      <div className="space-y-2">
        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
            onClick={() => onFileOpen(file)}
          >
            <div className="flex items-center gap-4">
              <img src={FileIcon} alt="File" className="w-8 h-8" />

              <div>
                <h3 className="font-medium">{file.title}</h3>
                <p className="text-sm text-gray-600">
                  {file.createdAt.toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Right Side Buttons */}
            <div className="flex items-center gap-2">
              {/* DELETE */}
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
                  alt="Delete"
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFiles.length === 0 && (
        <div className="text-center py-8 text-gray-500">No files found</div>
      )}

      {/* DELETE POPUP */}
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
