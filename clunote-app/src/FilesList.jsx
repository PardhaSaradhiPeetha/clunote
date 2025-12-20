import { useState, useEffect } from "react";
import FileIcon from "./assets/file.svg";
import FavouriteIcon from "./assets/favourite.svg";
import DeleteIcon from "./assets/delete.svg";

function FilesList({ folderId, folderName, allFilesMode, onFileOpen }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showDelete, setShowDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!folderId) return;

    fetch(`http://localhost:5000/api/ /files/${folderId}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setFiles(data));
  }, [folderId]);

  const toggleFavourite = (fileId) => {
    setFiles(
      files.map((file) =>
        file.id === fileId ? { ...file, favourite: !file.favourite } : file
      )
    );
  };

  const confirmDelete = (file) => {
    setDeleteTarget(file);
    setShowDelete(true);
  };

  const deleteFile = () => {
    setFiles(files.filter((f) => f.id !== deleteTarget.id));
    setShowDelete(false);
  };

  const filteredFiles = files.filter(
    (file) =>
      file.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" ||
        (filter === "favourite" && file.favourite) ||
        (filter === "recent" &&
          (file.time.includes("h") || file.time.includes("d"))))
  );

  return (
    <section className="border border-gray-300 rounded-lg bg-white p-6 h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          {allFilesMode || !folderName ? "Files" : folderName}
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
        {["all", "recent", "favourite"].map((f) => (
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
                <h3 className="font-medium">{file.name}</h3>
                <p className="text-sm text-gray-600">
                  {file.size} • {file.time}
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

              {/* FAVOURITE - Color toggle */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavourite(file.id);
                }}
                className={`p-2 rounded transition-colors ${file.favourite
                  ? "bg-sky-50 text-sky-500"
                  : "hover:bg-gray-100"
                  }`}
              >
                <img
                  src={FavouriteIcon}
                  alt="Favourite"
                  className={`w-5 h-5 ${file.favourite ? "fill-sky-500" : ""}`}
                  style={{
                    filter: file.favourite
                      ? "invert(54%) sepia(87%) saturate(348%) hue-rotate(173deg) brightness(97%) contrast(101%)"
                      : "none",
                  }}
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
      {showDelete && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={() => setShowDelete(false)}
        >
          <div
            className="bg-white p-6 rounded-xl shadow-lg w-72"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-2">
              Delete {deleteTarget?.name}?
            </h3>
            <p className="text-gray-600 text-sm mb-5">
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={deleteFile}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default FilesList;
