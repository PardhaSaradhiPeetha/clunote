import { useState, useEffect } from "react";
import FolderIcon from "./assets/folder.svg";
import FavouriteIcon from "./assets/favourite.svg";
import DeleteIcon from "./assets/delete.svg";

function FoldersList({ onFolderOpen }) {
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showDelete, setShowDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [folders, setFolders] = useState([]);

  //Temporary Folders
  useEffect(() => {
    setFolders([
      { id: 1, name: "Work", files: 12, time: "2h ago", favourite: false },
      { id: 2, name: "Personal", files: 8, time: "1d ago", favourite: true },
      { id: 3, name: "Ideas", files: 5, time: "4h ago", favourite: false },
    ]);
  }, []);


  const confirmDelete = (folder) => {
    setDeleteTarget(folder);
    setShowDelete(true);
  };

  const deleteFolder = () => {
    setFolders(folders.filter((f) => f.id !== deleteTarget.id));
    setShowDelete(false);
  };

  const toggleFavourite = (id) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, favourite: !f.favourite } : f))
    );
  };

  const passesFilter = (folder) =>
    filter === "all" ||
    (filter === "recent" &&
      (folder.time.includes("h") || folder.time.includes("d"))) ||
    (filter === "favourite" && folder.favourite);

  const filteredFolders = folders.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) && passesFilter(f)
  );

  const favColor = (active) =>
    active
      ? "invert(39%) sepia(90%) saturate(2000%) hue-rotate(200deg)"
      : "invert(60%)";

  // Reusable folder card
  const FolderCard = ({ folder }) => (
    <div
      className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
      onClick={() => onFolderOpen(folder)}
    >
      <div className="flex justify-between items-start mb-2">
        <img src={FolderIcon} className="w-7 h-7" />

        <div className="flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              confirmDelete(folder);
            }}
            className="p-1 hover:bg-red-100 rounded"
          >
            <img src={DeleteIcon} className="w-5 h-5 opacity-70" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(folder.id);
            }}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <img
              src={FavouriteIcon}
              className="w-5 h-5"
              style={{ filter: favColor(folder.favourite) }}
            />
          </button>
        </div>
      </div>

      <h3 className="font-medium text-sm truncate">{folder.name}</h3>
      <p className="text-xs text-gray-600">{folder.files} files</p>
      <p className="text-xs text-gray-500 mt-1">{folder.time}</p>
    </div>
  );

  // Reusable list row
  const FolderRow = ({ folder }) => (
    <div
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
      onClick={() => onFolderOpen(folder)}
    >
      <div className="flex items-center gap-4">
        <img src={FolderIcon} className="w-8 h-8" />
        <div>
          <h3 className="font-medium">{folder.name}</h3>
          <p className="text-sm text-gray-600">
            {folder.files} files • {folder.time}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            confirmDelete(folder);
          }}
          className="p-2 hover:bg-gray-100 rounded"
        >
          <img src={DeleteIcon} className="w-5 h-5 opacity-70" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(folder.id);
          }}
          className="p-2 hover:bg-gray-100 rounded"
        >
          <img
            src={FavouriteIcon}
            className="w-5 h-5"
            style={{ filter: favColor(folder.favourite) }}
          />
        </button>
      </div>
    </div>
  );

  return (
    <section className="border border-gray-300 rounded-lg bg-white p-6 h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Folders</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg py-2 px-4 w-64"
          placeholder="Search folders..."
        />
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          {["all", "recent", "favourite"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm ${filter === f ? "bg-blue-500 text-white" : "bg-gray-100"
                }`}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {["grid", "list"].map((v) => (
            <button
              key={v}
              onClick={() => setViewMode(v)}
              className={`px-4 py-2 rounded-lg text-sm ${viewMode === v ? "bg-gray-200 font-medium" : "bg-gray-100"
                }`}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ⭐ Render Mode */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filteredFolders.map((folder) => (
            <FolderCard key={folder.id} folder={folder} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredFolders.map((folder) => (
            <FolderRow key={folder.id} folder={folder} />
          ))}
        </div>
      )}

      {/* Delete Modal */}
      {showDelete && (
        <div
          className="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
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
                className="px-4 py-2 bg-gray-100 rounded-lg"
                onClick={() => setShowDelete(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-500 text-white rounded-lg"
                onClick={deleteFolder}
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

export default FoldersList;
