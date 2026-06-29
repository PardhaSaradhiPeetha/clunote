import { useCallback, useEffect, useState } from "react";

import PanelClose from "./assets/Panel-Close.svg";
import PanelOpen from "./assets/menu.svg";
import CloudSync from "./assets/cloud-sync.svg";
import UserIcon from "./assets/user.svg";
import InfoIcon from "./assets/info.svg";
import NewNote from "./assets/notebook-pen.svg";
import CodeIcon from "./assets/code-icon.svg";
import Notes from "./assets/file.svg";
import Logo from "../favicon.png";

import TextEditor from "./TextEditor";
import FilesList from "./FilesList";
import TempCode from "./TempCode";

import LoginSignup from "./LoginSignup";
import ForgotPassword from "./ForgotPassword";
import ProfileCard from "./Profile";
import InfoPage from "./Info";
import { apiFetch, authFetch, clearAuth } from "./api";
import { createTempId, getTempCodeFromPath, setTempPath } from "./utils/tempCode";

function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState("openFile");
  const [openedFile, setOpenedFile] = useState(null);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("dualnote_user")) || null);

  const isLoggedIn = !!user;

  const toggleMenu = () => { setIsMenuOpen(!isMenuOpen); };

  const handleUnauthorized = useCallback(() => {
    setUser(null);
    clearAuth();
    setOpenedFile(null);
    setActiveComponent("openFile");
  }, []);

  const handleLogout = async () => {
    setUser(null);
    clearAuth();

    const id = createTempId();
    setTempPath(id);

    setOpenedFile({
      id,
      title: "Untitled",
      content: "",
    });

    setActiveComponent("openFile");

    authFetch("/auth/logout", {
      method: "POST",
    }).catch(() => { });
  };

  const renderActiveComponent = () => {
    switch (activeComponent) {
      case "temp-code":
        return (
          <TempCode
            isLoggedIn={isLoggedIn}
            onLogin={() => setActiveComponent("login/signup")}
            onOpenFile={(file) => openEditor(file)}
            onCancel={() => setActiveComponent("openFile")}
          />
        );

      case "profile":
        return (
          <ProfileCard user={user} onLogout={handleLogout} />
        );
      case "login/signup":
        return (
          <LoginSignup
            onAuthSuccess={(user) => {
              setUser(user);
              localStorage.setItem("dualnote_user", JSON.stringify(user));
              window.history.replaceState(
                {},
                "",
                `/user/${user.username}`
              );
              setActiveComponent("files");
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
              const res = await authFetch(`/files/${file.id}`);

              if (res.status === 401) {
                handleUnauthorized();
                return;
              }

              if (!res.ok) return;

              const fullFile = await res.json();
              openEditor(fullFile);
            }}
            onUnauthorized={handleUnauthorized}
          />
        ) : null;

      case "openFile":
        if (!openedFile) return null;
        return <TextEditor key={`${openedFile.id ?? "new"}-${user?.username ?? "temp"}`} file={openedFile} user={user} onUnauthorized={handleUnauthorized} />;

      default:
        return null;

    }
  };

  const openEditor = (file) => {
    let id = file.id;
    if (!id && !isLoggedIn) {
      id = createTempId();
      setTempPath(id);
    }

    setOpenedFile({
      id,
      title: file.title || "Untitled",
      content: file.content || "",
      isTemp: !!file.isTemp,
    });

    setActiveComponent("openFile");
  };

  const openNewTempEditor = async () => {
    if (isLoggedIn && user?.username) {
      window.history.replaceState({}, "", `/user/${user.username}`);

      setOpenedFile({
        id: null,
        title: "Untitled",
        content: "",
      });

      setActiveComponent("openFile");
      return;
    }

    const id = createTempId();
    setTempPath(id);

    setOpenedFile({ id, title: "Untitled", content: "" });
    setActiveComponent("openFile");
  };

  useEffect(() => {
    if (isLoggedIn) return;

    const loadTemp = async () => {
      const id = getTempCodeFromPath();
      if (!id) return;

      const res = await apiFetch(`/temp/${id}`);
      if (res.status === 404) {
        setOpenedFile({ id, title: "Untitled", content: "" });
        setActiveComponent("openFile");
        return;
      }

      if (!res.ok) return;

      const data = await res.json();

      setOpenedFile({
        id: data.temp_public_id || id,
        title: data.title || "Untitled",
        content: data.content || "",
      });

      setActiveComponent("openFile");
    };

    loadTemp();
  }, [isLoggedIn]);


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
            DualNote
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
              if (isLoggedIn && user?.username) {
                window.history.replaceState({}, "", `/user/${user.username}`);
                setOpenedFile({
                  id: null,
                  title: "Untitled",
                  content: "",
                });

                setActiveComponent("openFile");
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
              src={CodeIcon}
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
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="bg-sky-200 border-b border-gray-200 px-8 py-2 flex items-center justify-between shadow-sm">
          <div className="inline-flex items-center gap-2 text-3xl font-bold text-gray-800">
            <img src={Logo} alt="logo" className="h-9 w-9" />
            <span>DualNote</span>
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
