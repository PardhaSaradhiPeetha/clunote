import { useState, useEffect } from "react";

import PanelClose from "./assets/Panel-Close.svg";
import PanelOpen from "./assets/menu.svg";
import CloudSync from "./assets/cloud-sync.svg";
import UserIcon from "./assets/user.svg";
import InfoIcon from "./assets/info.svg";
import NewNote from "./assets/notebook-pen.svg";
import CodeIcon from "./assets/code-icon.svg";
import Notes from "./assets/file.svg";
import Folders from "./assets/folders.svg";

import TempCode from "./TempCode";
import TextEditor from "./TextEditor";
import FoldersList from "./FoldersList";
import FilesList from "./FilesList";

import LoginSignup from "./LoginSignup";
import ForgotPassword from "./ForgotPassword";
import ProfileCard from "./Profile";
import InfoPage from "./Info";

const API = import.meta.env.VITE_API_URL;

function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState('files');
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [selectedFolderName, setSelectedFolderName] = useState("");
  const [openedFile, setOpenedFile] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("clunote_user")) || null;
    } catch {
      return null;
    }
  });



  const isLoggedIn = !!user;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const renderActiveComponent = () => {
    switch (activeComponent) {
      case "temp-code":
        return (
          <TempCode
            isLoggedIn={isLoggedIn}
            onLogin={() => setActiveComponent("login/signup")}
            onOpenFile={(file) => openEditor(file, { temp: true })}
            onCancel={() => setActiveComponent("openFile")}
          />
        );

      case "profile":
        return (
          <ProfileCard
            user={user}
            onLogout={async () => {
              try {
                await fetch(`${API}/auth/logout`, {
                  method: "POST",
                  credentials: "include",
                });
              } finally {
                localStorage.removeItem("clunote_user");
                setUser(null);
                openNewTempEditor();
              }
            }}
          />

        );
      case "login/signup":
        return (
          <LoginSignup
            onAuthSuccess={(user) => {
              setUser(user);
              localStorage.setItem("clunote_user", JSON.stringify(user));
              setActiveComponent("profile");
            }}

            onForgot={() => setActiveComponent("forgot-password")}
          />
        );
      case "forgot-password":
        return (
          <ForgotPassword
            onBack={() => setActiveComponent("login/signup")}
          />
        );
      case "info":
        return <InfoPage />;
      case "files":
        return isLoggedIn ? (
          <FilesList
            onFileOpen={async (file) => {
              const res = await fetch(`${API}/files/${file.id}`, {
                credentials: "include",
              });

              if (!res.ok) return;

              const fullFile = await res.json();
              openEditor(fullFile);
            }}
          />
        ) : null;

      case "folderFiles":
        return (
          <FilesList
            folderId={selectedFolderId}
            folderName={selectedFolderName}
            onFileOpen={(file) => openEditor(file)}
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
        return null;

    }
  };

  const openEditor = async (file, { temp } = {}) => {
    const isTemp = temp === true || file?.isTemp === true;

    if (isTemp && file?.id) {
      window.history.replaceState({}, "", `/temp/${file.id}`);
    } else {
      if (window.location.pathname.startsWith("/temp")) {
        window.history.replaceState({}, "", "/");
      }
    }

    if (isTemp && file?.id) {
      const res = await fetch(`${API}/temp/${file.id}`);
      if (!res.ok) return;

      const data = await res.json();
      file = {
        id: file.id,
        title: data.file.title,
        content: data.file.content,
      };
    } else {
      const res = await fetch(`${API}/files/${file.id}`, {
        credentials: "include",
      });
      if (!res.ok) return;

      const data = await res.json();
      file = {
        id: data.file_id,
        title: data.title,
        content: data.content,
      };
    }

    setOpenedFile({
      ...file,
      isTemp,
    });

    setActiveComponent("openFile");
  };

  const openNewTempEditor = () => {
    const id = Math.random().toString(36).slice(2, 8);

    window.history.replaceState({}, "", `/temp/${id}`);

    setOpenedFile({
      id,
      title: "Untitled",
      content: "",
      isTemp: true,
    });

    setActiveComponent("openFile");
  };

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setUser(data.user);
          localStorage.setItem("clunote_user", JSON.stringify(data.user));
          setActiveComponent("files"); 
        } else {
          setUser(null);
          localStorage.removeItem("clunote_user");
        }
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("clunote_user");
      });
  }, []);

  useEffect(() => {
    if (openedFile) return;

    if (isLoggedIn) {
      openEditor({
        id: null,
        title: "Untitled",
        content: "",
      });
    } else {
      openNewTempEditor();
    }
  }, [isLoggedIn, openedFile]);

  useEffect(() => {
    const handlePath = () => {
      const match = window.location.pathname.match(/^\/temp\/([a-z0-9]{6})$/i);
      if (!match) return;

      // if editor already owns this temp → DO NOTHING
      if (openedFile?.isTemp && openedFile.id === match[1]) return;

      fetch(`${API}/temp/${match[1]}`)
        .then(res => res.json())
        .then(data => {
          if (!data) {
            openNewTempEditor(); // silent fallback
            return;
          }

          openEditor(
            {
              id: match[1],
              title: data.file.title,
              content: data.file.content,
            },
            { temp: true }
          );
        })
        .catch(openNewTempEditor);
    };

    handlePath();
    window.addEventListener("popstate", handlePath);
    return () => window.removeEventListener("popstate", handlePath);
  }, []);


  return (
    <section className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Menu */}
      <div
        className={`Side-Menu border-r border-gray-200 p-4 flex flex-col gap-10 transition-all duration-500 ease-in-out ${isMenuOpen ? "w-44" : "w-20"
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
            className="p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group"
            onClick={() => {
              setSelectedFolderId(null);
              setSelectedFolderName("");

              if (isLoggedIn) {
                openEditor({
                  id: null,
                  title: "Untitled",
                  content: "",
                });
              } else {
                openNewTempEditor();
              }
            }}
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
            className="p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group"
            onClick={() => setActiveComponent("temp-code")}
          >
            <img
              src={CodeIcon}   // or a new open icon if you want
              className="opacity-80 w-6 h-6 shrink-0"
            />
            <h2
              className={`font-medium transition-all duration-500 ease-in-out ${isMenuOpen ? "opacity-100 w-auto ml-0" : "opacity-0 w-0 -ml-6"
                }`}
            >
              Open
            </h2>
          </button>
          <button
            disabled={!isLoggedIn}
            onClick={() => {
              if (!isLoggedIn) return;
              setSelectedFolderId(null);
              setSelectedFolderName("");
              setActiveComponent("files");
            }}
            className={`p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group
            ${activeComponent === "files"
                ? "bg-blue-50 border-blue-100 text-blue-600"
                : "hover:bg-blue-50 hover:border-blue-100 text-gray-700"}
            ${!isLoggedIn ? "opacity-40 cursor-not-allowed hover:bg-transparent" : ""}
          `}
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
            disabled={!isLoggedIn}
            onClick={() => {
              if (!isLoggedIn) return;
              setActiveComponent("folders");
            }}
            className={`p-3 rounded-xl flex flex-row items-center gap-3 transition-all duration-300 border border-transparent group
            ${activeComponent === "folders"
                ? "bg-blue-50 border-blue-100 text-blue-600"
                : "hover:bg-blue-50 hover:border-blue-100 text-gray-700"}
            ${!isLoggedIn ? "opacity-40 cursor-not-allowed hover:bg-transparent" : ""}
          `}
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
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="bg-sky-200 border-b border-gray-200 px-8 py-2 flex items-center justify-between shadow-sm">
          <div className="inline-flex items-center gap-2 text-3xl font-bold text-gray-800">
            <img src="../favicon.png" alt="logo" className="h-9 w-9" />
            <span>clunote</span>
          </div>
          <ul className="list-style-none p-1 flex flex-row items-center gap-4">
            <li>
              <div
                title={isLoggedIn ? "Cloud connected" : "Temp User"}
                className="relative w-11 h-11 flex items-center justify-center rounded-full select-none pointer-events-none"
              >
                <span
                  className={`cloud-ring ${isLoggedIn ? "green" : "orange"}`}
                />

                <img
                  src={CloudSync}
                  alt=""
                  className="relative z-10 w-6 h-6"
                />
              </div>
            </li>

            <li>
              <button
                onClick={() => {
                  if (isLoggedIn) {
                    setActiveComponent("profile");
                  } else {
                    setActiveComponent("login/signup");
                  }
                }}
                title={isLoggedIn ? user?.username : "Login"}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
              >
                {isLoggedIn ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                    {user?.username?.[0]?.toUpperCase() || "?"}
                  </span>
                ) : (
                  <img
                    src={UserIcon}
                    alt="User profile"
                    className="opacity-70 w-6 h-6"
                  />
                )}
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
