import { useCallback, useRef, useState, useEffect } from "react";
import { v4 as uuid } from "uuid";

import DownloadIcon from "./assets/download.svg";
import LinkIcon from "./assets/link-icon.svg";
import UndoIcon from "./assets/undo.svg";
import RedoIcon from "./assets/redo.svg";
import CopyIcon from "./assets/copy.svg";
import CutIcon from "./assets/cut.svg";
import PasteIcon from "./assets/clipboard.svg";
import SaveToCloud from "./assets/cloud-check.svg";

import html2pdf from "html2pdf.js";
import { saveAs } from "file-saver";
import { authJsonFetch } from "./api";
import { useTempSocket } from "./hooks/useTempSocket";
import { getTempCodeFromPath, TEMP_CODE_REGEX } from "./utils/tempCode";

async function downloadPDF(htmlNode, title = "Untitled") {
  const container = document.createElement("div");
  container.style.cssText = "background:#fff;padding:12px;box-sizing:border-box;";
  container.appendChild(htmlNode.cloneNode(true));
  document.body.appendChild(container);

  const blob = await html2pdf()
    .from(container)
    .set({
      margin: 10,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4" },
    })
    .outputPdf("blob");

  document.body.removeChild(container);
  saveAs(
    new Blob([blob], { type: "application/pdf" }),
    `${title}.pdf`
  );
}

function TextEditor({ file, user, onUnauthorized }) {

  const clientFileIdRef = useRef(
    file?.client_file_id ?? uuid()
  );

  const isTemp = file?.isTemp || !user;
  const fileTempId = String(file?.id || "").toLowerCase();
  const tempId = isTemp
    ? getTempCodeFromPath() || (TEMP_CODE_REGEX.test(fileTempId) ? fileTempId : null)
    : null;

  const [saveStatus, setSaveStatus] = useState("idle");
  const editorRef = useRef(null);
  const remoteUpdateRef = useRef(false);
  const saveTimerRef = useRef(null);
  const saveVersionRef = useRef(0);
  const [title, setTitle] = useState(() =>
    (file?.title || "Untitled").replace(/\.[^/.]+$/, "")
  );
  const [fmt, setFmt] = useState({
    bold: false,
    italic: false,
    underline: false,
  });

  const updateFormatState = () => {
    if (!editorRef.current) return;
    if (!editorRef.current.contains(document.activeElement)) return;

    const q = (cmd) => {
      try {
        return document.queryCommandState(cmd);
      } catch {
        return false;
      }
    };

    setFmt(prev => {
      const next = {
        bold: q("bold"),
        italic: q("italic"),
        underline: q("underline"),
      };

      if (
        prev.bold === next.bold &&
        prev.italic === next.italic &&
        prev.underline === next.underline
      ) {
        return prev;
      }

      return next;
    });
  };

  useEffect(() => {
    document.addEventListener("selectionchange", updateFormatState);
    document.addEventListener("mouseup", updateFormatState);

    return () => {
      document.removeEventListener("selectionchange", updateFormatState);
      document.removeEventListener("mouseup", updateFormatState);
    };
  }, []);

  const run = (cmd, val) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, val);
    updateFormatState();
  };

  // Load file
  useEffect(() => {
    if (!editorRef.current) return;
    editorRef.current.innerHTML = file.content || "<p><br></p>";
    setSaveStatus("idle");
  }, [file]);

  const applyRemoteTemp = useCallback((nextTitle, nextContent) => {
    if (!editorRef.current) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveVersionRef.current += 1;
    remoteUpdateRef.current = true;
    setTitle(nextTitle);
    editorRef.current.innerHTML = nextContent;
    setSaveStatus("saved");
    window.setTimeout(() => {
      remoteUpdateRef.current = false;
    }, 0);
  }, []);

  const socketRef = useTempSocket({
    code: tempId,
    onUpdate: useCallback((data) => {
      applyRemoteTemp(data.title || "Untitled", data.content || "<p><br></p>");
    }, [applyRemoteTemp]),
    onDelete: useCallback(() => {
      applyRemoteTemp("Untitled", "<p><br></p>");
    }, [applyRemoteTemp]),
  });

  useEffect(() => () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
  }, []);

  const scheduleRealtimeSave = (nextTitle = title) => {
    if (!isTemp) {
      setSaveStatus("idle");
      return;
    }

    if (!tempId || !socketRef.current || remoteUpdateRef.current) return;
    if (!editorRef.current) return;

    saveVersionRef.current += 1;
    const saveVersion = saveVersionRef.current;

    setSaveStatus("saving");

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      socketRef.current?.emit(
        "temp:update",
        {
          code: tempId,
          title: nextTitle,
          content: editorRef.current?.innerHTML || "",
        },
        (response) => {
          if (saveVersion !== saveVersionRef.current) return;

          if (response?.success) {
            setSaveStatus("saved");
          } else {
            setSaveStatus("error");
          }
        }
      );
    }, 350);
  };


  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData?.getData("text/plain") || "";
    run("insertText", text);
  };

  const handleSave = async () => {
    if (!editorRef.current) return;

    const content = editorRef.current.innerHTML;

    const endpoint = isTemp
      ? `/temp/${tempId}`
      : "/files/save";

    const method = isTemp ? "PUT" : "POST";

    const payload = isTemp
      ? {
        title,
        content,
      }
      : {
        clientFileId: clientFileIdRef.current,
        title,
        content,
      };

    if (isTemp && !tempId) {
      alert("Temp code missing. Open a temp note again.");
      return;
    }

    try {
      setSaveStatus("saving");

      const res = await authJsonFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        setSaveStatus("error");
        onUnauthorized?.();
        alert("Your login expired. Please log in again to save to cloud.");
        return;
      }

      if (!res.ok) {
        setSaveStatus("error");
        alert("Save failed");
        return;
      }

      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
      alert("Save failed");
    }
  };

  const saveLabel = {
    idle: isTemp ? "Autosave ready" : "Not saved",
    saving: "Saving...",
    saved: "Saved",
    error: "Save failed",
  }[saveStatus];

  const saveLabelClass = {
    idle: "border-gray-200 bg-gray-50 text-gray-500",
    saving: "border-sky-200 bg-sky-50 text-sky-700",
    saved: "border-green-200 bg-green-50 text-green-700",
    error: "border-red-200 bg-red-50 text-red-700",
  }[saveStatus];

  return (
    <section className="outline-2 outline-gray-400 rounded-xl w-full h-full flex flex-col">
      {/* HEADER */}
      <header className="bg-white border-b-2 border-gray-400 px-5 py-2 flex items-center justify-between">
        <input
          value={title}
          onChange={(e) => {
            const nextTitle = e.target.value;
            setTitle(nextTitle);
            scheduleRealtimeSave(nextTitle);
          }}
          placeholder="Untitled"
          className="text-2xl font-semibold outline-none px-2 py-1"
        />

        <ul className="flex gap-3 items-center shrink-0">
          <li
            className={`min-w-28 rounded-lg border px-3 py-1 text-center text-sm font-medium ${saveLabelClass}`}
            aria-live="polite"
          >
            {saveLabel}
          </li>

          {tempId && (
            <li className="flex items-center gap-1 px-3 py-1 rounded-lg border border-orange-300 bg-orange-50 text-orange-700 text-sm font-mono">
              <span className="opacity-70">Code:</span>
              <span className="font-semibold tracking-widest">{tempId}</span>
            </li>
          )}

          {/* DOWNLOAD */}
          <li className="relative shrink-0">
            <button
              onClick={() => {
                if (!editorRef.current) return;

                const text = editorRef.current.innerText.trim();
                if (!text) {
                  alert("Document is empty. Add content before downloading.");
                  return;
                }

                downloadPDF(editorRef.current, title);
              }}
              className="p-2 hover:bg-sky-300 rounded-2xl"
            >
              <img src={DownloadIcon} className="w-6 h-6" />
            </button>
          </li>

          {/* COPY LINK */}
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(window.location.href);
              alert("Link copied");
            }}
            className="p-2 hover:bg-gray-100 rounded-xl"
          >
            <img src={LinkIcon} className="w-6 h-6" />
          </button>
        </ul>
      </header>

      {/* EDITOR */}
      <div
        className="editor flex-1 relative overflow-hidden overflow-y-scroll"
      >
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => scheduleRealtimeSave()}
          onPaste={handlePaste}
          onDrop={(e) => e.preventDefault()}
          onBeforeInput={(e) => {
            if (e.inputType === "insertFromPaste" && e.dataTransfer) {
              e.preventDefault();
            }
          }}
          className="bg-whitesmoke w-full h-full p-6 pb-28 overflow-y-auto leading-relaxed"
          style={{ outline: "none" }}
        />

        {/* TOOLBAR */}
        <div
          className="
    toolbar 
    absolute bottom-6 left-1/2 -translate-x-1/2 
    bg-white border shadow rounded-3xl 
    px-3 py-2 
    flex flex-nowrap 
    gap-2 items-center 
    max-w-[95vw] 
    overflow-x-auto
  "
        >
          {[
            ["bold", "B"],
            ["italic", "I"],
            ["underline", "U"],
          ].map(([cmd, label]) => (
            <button
              key={cmd}
              onClick={() => run(cmd)}
              className={`
    w-9 h-9 text-xl rounded 
    flex items-center justify-center 
    shrink-0
    ${fmt[cmd] ? "bg-gray-300" : "hover:bg-gray-100"}
  `}
            >
              {label}
            </button>
          ))}

          {/* Font + Size */}
          <div className="flex flex-nowrap">
            <select
              onChange={(e) => run("fontName", e.target.value)}
              className="
        border px-2 py-1 rounded-l-full 
        text-sm min-w-[90px] max-w-[120px]
      "
            >
              {["Inter", "Poppins", "Roboto", "Georgia", "Arial"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>

            <select
              onChange={(e) => run("fontSize", e.target.value)}
              className="
        border px-2 py-1 rounded-r-full bg-purple-300 
        text-sm min-w-[70px] max-w-[90px]
      "
            >
              {[12, 14, 16, 18, 20, 24, 28].map((px, i) => (
                <option key={px} value={i + 2}>
                  {px}px
                </option>
              ))}
            </select>
          </div>

          {/* Align */}
          <select
            onChange={(e) => {
              const map = {
                left: "justifyLeft",
                center: "justifyCenter",
                right: "justifyRight",
                justify: "justifyFull",
              };
              run(map[e.target.value]);
            }}
            className="
      border rounded px-2 py-1 text-sm 
      min-w-[90px]
    "
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
            <option value="justify">Justify</option>
          </select>

          <input
            type="color"
            className="w-8 h-8 rounded"
            onChange={(e) => run("foreColor", e.target.value)}
          />

          {[
            ["undo", UndoIcon],
            ["redo", RedoIcon],
            ["cut", CutIcon],
            ["copy", CopyIcon],
          ].map(([cmd, icon]) => (
            <button
              key={cmd}
              onClick={() => run(cmd)}
              className="p-2 hover:bg-gray-200 rounded-xl shrink-0"
            >
              <img src={icon} className="w-6 h-6" />
            </button>
          ))}

          <button
            onClick={async () => {
              const txt = await navigator.clipboard
                .readText()
                .catch(() => null);
              if (txt) run("insertText", txt);
            }}
            className="p-2 hover:bg-gray-200 rounded-xl shrink-0"
          >
            <img src={PasteIcon} className="w-6 h-6" />
          </button>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saveStatus === "saved" || saveStatus === "saving"}
            className={`p-2 rounded-xl shrink-0 transition-colors
    ${saveStatus === "saved"
                ? "bg-green-500 cursor-default"
                : saveStatus === "saving"
                  ? "bg-sky-200 cursor-wait"
                : "bg-sky-300 hover:bg-sky-400"}
  `}
          >
            <img src={SaveToCloud} className="w-8 h-8" />
          </button>

        </div>
      </div>
    </section>
  );
}

export default TextEditor;
