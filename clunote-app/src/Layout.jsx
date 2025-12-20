import { useState, useEffect } from "react";
import PanelClose from "./assets/Panel-Close.svg";
import PanelOpen from "./assets/menu.svg";

import CloudPlus from "./assets/cloud-plus.svg";
import CloudError from "./assets/cloud-alert.svg";
import CloudSync from "./assets/cloud-sync.svg";

import UserIcon from "./assets/user.svg";
import InfoIcon from "./assets/info.svg";

import NewNote from "./assets/notebook-pen.svg";
import Notes from "./assets/file.svg";
import Folders from "./assets/folders.svg";
import Search from "./assets/search.svg";

import TextEditor from "./TextEditor";
import FoldersList from "./FoldersList";
import FilesList from "./FilesList";

import LoginSignup from "./LoginSignup";
import ProfileCard from "./Profile";
import InfoPage from "./Info";

function Layout() {
  const [isLoggedIn, setLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState("texteditor");
  const [menuSearch, setMenuSearch] = useState("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [selectedFolderName, setSelectedFolderName] = useState("");
  const [openedFile, setOpenedFile] = useState(null);

  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudSync, setCloudSync] = useState(false);
  const [cloudError, setCloudError] = useState(false);
  const [userEmail, setUserEmail] = useState("");


  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    if (isMenuOpen) {
      setMenuSearch("");
      setShowSearchBar(!showSearchBar);
    }
  };

  const renderActiveComponent = () => {
    switch (activeComponent) {
      case "profile":
        return (
          <ProfileCard
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setActiveComponent("login/signup")}
          />
        );
      case "login/signup":
        return (
          <LoginSignup
            onAuthSuccess={(emailFromLogin) => {
              setLoggedIn(true);
              setUserEmail(emailFromLogin);
              setActiveComponent("profile");
            }}
          />
        );
      case "info":
        return <InfoPage />;
      case "texteditor":
        return <TextEditor />;
      case "files": // ALL FILES mode
        return (
          <FilesList
            allFilesMode={true}
            onFileOpen={(file) => {
              setOpenedFile(file);
              setActiveComponent("openFile");
            }}
          />
        );

      case "folderFiles": // SPECIFIC FOLDER mode
        return (
          <FilesList
            folderId={selectedFolderId}
            folderName={selectedFolderName}
            allFilesMode={false}
            onFileOpen={(file) => {
              setOpenedFile(file);
              setActiveComponent("openFile");
            }}
          />
        );

      case "folders":
        return (
          <FoldersList
            onFolderOpen={(folder) => {
              setSelectedFolderId(folder.id);
              setSelectedFolderName(folder.name);
              setActiveComponent("folderFiles");
            }}
          />
        );
      case "openFile":
        return <TextEditor file={openedFile} />;
      default:
        return <TextEditor />;
    }
  };

  // Sample data to view in menu
  const notesList = [
    { id: 1, title: "Meeting Notes" },
    { id: 2, title: "Project Ideas" },
    { id: 3, title: "Shopping List" },
    { id: 4, title: "Research Findings" },
  ];

  const foldersList = [
    { id: 1, name: "Work Projects" },
    { id: 2, name: "Personal" },
    { id: 3, name: "Archive" },
    { id: 4, name: "Shared" },
  ];

  // Only filter when there's actual search text
  const filteredNotes = menuSearch
    ? notesList.filter((note) =>
      note.title.toLowerCase().includes(menuSearch.toLowerCase())
    )
    : notesList;

  const filteredFolders = menuSearch
    ? foldersList.filter((folder) =>
      folder.name.toLowerCase().includes(menuSearch.toLowerCase())
    )
    : foldersList;

  async function handleCloudClick() {
    if (!isLoggedIn) {
      alert("Please log in first");
      setActiveComponent("login/signup");
      return;
    }

    try {
      // Check if already connected
      if (!cloudConnected) {
        alert(`Sending verification code to: ${userEmail}`);

        // Send verification code - ADD credentials: "include"
        const res = await fetch(`http://localhost:5000/cloud/send-code`, {
          method: "POST",
          credentials: "include", // ← ADD THIS LINE
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userEmail })
        });

        const data = await res.json();

        if (data.success) {
          const code = prompt("Enter 6-digit code from email:");
          if (!code) return;

          // Verify code - ADD credentials: "include"
          const verifyRes = await fetch(`http://localhost:5000/cloud/verify-code`, {
            method: "POST",
            credentials: "include", // ← ADD THIS LINE
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: userEmail, code })
          });

          const verifyData = await verifyRes.json();

          if (verifyData.success) {
            setCloudConnected(true);
            setCloudSync(true);
            alert("Cloud connected!");
          } else {
            alert("Wrong code!");
          }
        }
      } else {
        // Already connected - toggle sync
        setCloudSync(!cloudSync);
        alert(`Cloud sync ${!cloudSync ? "enabled" : "disabled"}`);
      }
    } catch (err) {
      console.error("Cloud error:", err);
      alert("Failed to connect cloud");
    }
  }

  return (
    <section className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Menu */}
      <div
        className={`Side-Menu border-r border-gray-200 p-4 flex flex-col gap-10 transition-all duration-500 ease-in-out ${isMenuOpen ? "w-64" : "w-20"
          }`}
      >
        <div className="Menu-Header flex flex-row justify-between items-center min-h-12">
          <p
            className={`text-2xl py-2 font-bold text-gray-800 transition-all duration-500 ease-in-out ${isMenuOpen
              ? "opacity-100 w-auto scale-100"
              : "opacity-0 w-0 scale-95"
              }`}
          >
            clunote
          </p>
          <button
            className="bg-none px-3 rounded-lg transition-colors duration-300 shrink-0 hover:cursor-pointer"
            onClick={toggleMenu}
          >
            <img
              src={isMenuOpen ? PanelClose : PanelOpen}
              alt={isMenuOpen ? "Close panel" : "Open panel"}
              className="opacity-80 w-6 h-6 transition-transform duration-500 ease-in-out"
            />
          </button>
        </div>

        <div className="Menu-Buttons flex flex-col justify-center gap-2">
          <button
            onClick={() => {
              setOpenedFile(null);
              setSelectedFolderId(null);
              setSelectedFolderName("");
              setActiveComponent("texteditor");
            }}
            className={`p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group ${activeComponent === "texteditor"
              ? "bg-blue-50 border-blue-100 text-blue-600"
              : "hover:bg-blue-50 hover:border-blue-100 text-gray-700"
              }`}
          >
            <img
              src={NewNote}
              alt="New Note"
              className="opacity-80 w-6 h-6 shrink-0"
            />
            <h2
              className={`font-medium transition-all duration-500 ease-in-out ${isMenuOpen ? "opacity-100 w-auto ml-0" : "opacity-0 w-0 -ml-6"
                }`}
            >
              New
            </h2>
          </button>
          <button
            onClick={() => {
              setSelectedFolderId(null);
              setSelectedFolderName("");
              setActiveComponent("files");
            }}
            className={`p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group ${activeComponent === "files"
              ? "bg-blue-50 border-blue-100 text-blue-600"
              : "hover:bg-blue-50 hover:border-blue-100 text-gray-700"
              }`}
          >
            <img
              src={Notes}
              alt="Notes"
              className="opacity-80 w-6 h-6 shrink-0"
            />
            <h2
              className={`font-medium transition-all duration-500 ease-in-out ${isMenuOpen ? "opacity-100 w-auto ml-0" : "opacity-0 w-0 -ml-6"
                }`}
            >
              Files
            </h2>
          </button>
          <button
            onClick={() => setActiveComponent("folders")}
            className={`p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group ${activeComponent === "folders"
              ? "bg-blue-50 border-blue-100 text-blue-600"
              : "hover:bg-blue-50 hover:border-blue-100 text-gray-700"
              }`}
          >
            <img
              src={Folders}
              alt="Folders"
              className="opacity-80 w-6 h-6 shrink-0"
            />
            <h2
              className={`font-medium transition-all duration-500 ease-in-out ${isMenuOpen ? "opacity-100 w-auto ml-0" : "opacity-0 w-0 -ml-6"
                }`}
            >
              Folders
            </h2>
          </button>
        </div>

        {/* Search Bar - Appears below the search button */}
        {isMenuOpen && (
          <div className=" transition-all duration-300 ease-in-out">
            <div className="flex items-center gap-2 p-2 border-2 rounded-lg bg-none">
              <img src={Search} alt="Search" className="opacity-100 w-4 h-4" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search..."
                className="w-full bg-transparent border-none outline-none text-sm"
              />
              {menuSearch && (
                <button
                  onClick={() => setMenuSearch("")}
                  className="p-1 rounded hover:bg-gray-200 transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Notes List */}
        <div
          className={`transition-all duration-500 ease-in-out overflow-hidden ${isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
        >
          <div className="Notes-List">
            <div className="flex justify-between items-center mb-3">
              <p className="text-l font-bold">Notes List</p>
              {menuSearch && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {filteredNotes.length} found
                </span>
              )}
            </div>
            <ul className="space-y-2 max-h-32 overflow-y-auto">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((note) => (
                  <li
                    key={note.id}
                    className="p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                  >
                    <div className="font-medium text-sm text-gray-800 truncate">
                      {note.title}
                    </div>
                  </li>
                ))
              ) : (
                <li className="p-2 text-sm text-gray-500 text-center">
                  No notes found
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Folders List */}
        <div
          className={`transition-all duration-500 ease-in-out overflow-hidden ${isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
        >
          <div className="Folders-List">
            <div className="flex justify-between items-center mb-3">
              <p className="text-l font-bold">Folders List</p>
              {menuSearch && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {filteredFolders.length} found
                </span>
              )}
            </div>
            <ul className="space-y-2 max-h-32 overflow-y-auto">
              {filteredFolders.length > 0 ? (
                filteredFolders.map((folder) => (
                  <li
                    key={folder.id}
                    className="p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                  >
                    <div className="font-medium text-sm text-gray-800 truncate">
                      {folder.name}
                    </div>
                  </li>
                ))
              ) : (
                <li className="p-2 text-sm text-gray-500 text-center">
                  No folders found
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="bg-sky-200 border-b border-gray-200 px-8 py-2 flex items-center justify-between shadow-sm">
          <div className="inline-flex items-center gap-2 text-3xl font-bold text-gray-800">
            <img src="./favicon.png" alt="logo" className="h-9 w-9" />
            <span>clunote</span>
          </div>
          <ul className="list-style-none p-1 flex flex-row items-center gap-4">
            <li>
              <button
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={handleCloudClick}
              >
                <img
                  src={
                    cloudError
                      ? CloudError
                      : !cloudConnected
                        ? CloudPlus
                        : cloudSync
                          ? CloudSync
                          : CloudPlus
                  }
                  alt="Cloud"
                  className="opacity-70 w-6 h-6"
                />


              </button>
            </li>
            <li>
              <button
                className="Profile Button p-2 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={() => setActiveComponent("profile")}
              >
                <img
                  src={UserIcon}
                  alt="User profile"
                  className="opacity-70 w-6 h-6"
                />
              </button>
            </li>
            <li>
              <button
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={() => setActiveComponent("info")}
              >
                <img
                  src={InfoIcon}
                  alt="Information"
                  className="opacity-70 w-6 h-6"
                />
              </button>
            </li>
          </ul>
        </header>

        <main className="p-2 w-full h-full flex flex-col overflow-hidden">
          {renderActiveComponent()}
        </main>
      </div>
    </section>
  );
}

export default Layout;
