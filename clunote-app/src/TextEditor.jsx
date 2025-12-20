import { useRef, useState, useEffect } from "react";

import DownloadIcon from "./assets/download.svg";
import ShareIcon from "./assets/share.svg";
import UndoIcon from "./assets/undo.svg";
import RedoIcon from "./assets/redo.svg";
import CopyIcon from "./assets/copy.svg";
import CutIcon from "./assets/cut.svg";
import PasteIcon from "./assets/clipboard.svg";
import SaveToCloud from "./assets/cloud-check.svg";

import { downloadPDF, downloadDocx } from "./documentConverter";

function TextEditor({ file }) {
  const editorRef = useRef(null);
  const menuRef = useRef(null);

  const [title, setTitle] = useState("Untitled");
  const [openMenu, setOpenMenu] = useState(false);
  const [fmt, setFmt] = useState({
    bold: false,
    italic: false,
    underline: false,
  });

  // Load file
  useEffect(() => {
    if (file) {
      setTitle(file.name.replace(/\.[^/.]+$/, "") || "Untitled");
      editorRef.current.innerHTML = file.content || "<p><br></p>";
    } else {
      setTitle("Untitled");
      editorRef.current.innerHTML = "<p><br></p>";
    }
  }, [file]);

  const run = (cmd, val = null) => {
    editorRef.current?.focus();
    try {
      document.execCommand(cmd, false, val);
    } catch { }
    updateFormatState();
  };

  const updateFormatState = () => {
    const q = (c) => {
      try {
        return document.queryCommandState(c);
      } catch {
        return false;
      }
    };
    setFmt({
      bold: q("bold"),
      italic: q("italic"),
      underline: q("underline"),
    });
  };

  // Clean paste (strip all formatting)
  const handlePaste = (e) => {
    if (!e.clipboardData) return;

    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");

    const html = text
      .split("\n")
      .map((line) => line.trim())
      .filter((l) => l !== "")
      .map((line) => `<p style="margin:0 0 .5em 0;">${line}</p>`)
      .join("");

    run("insertHTML", html || "<p><br></p>");
  };

  // Reset editor when empty
  const checkEmpty = () => {
    const text = (editorRef.current.innerText || "").trim();
    const hasImages = editorRef.current.querySelectorAll("img").length > 0;

    if (text === "" && !hasImages) {
      editorRef.current.innerHTML = "<p><br></p>";
      setFmt({ bold: false, italic: false, underline: false });
    }
  };

  // PDF / DOCX export
  const doDownload = async (type) => {
    if (!editorRef.current) return;

    const text = (editorRef.current.innerText || "").trim();
    const hasImages = editorRef.current.querySelectorAll("img").length > 0;

    if (text === "" && !hasImages) {
      alert("Document is empty. Type something before downloading.");
      return;
    }

    if (type === "pdf") {
      await downloadPDF(editorRef.current, title);
    } else {
      await downloadDocx(editorRef.current.innerHTML, title);
    }
  };

  const toggleMenu = () => setOpenMenu((s) => !s);

  const closeOnClickOutside = (e) => {
    if (!menuRef.current) return;
    if (!menuRef.current.contains(e.target)) setOpenMenu(false);
  };

  useEffect(() => {
    document.addEventListener("selectionchange", updateFormatState);
    document.addEventListener("mousedown", closeOnClickOutside);
    return () => {
      document.removeEventListener("selectionchange", updateFormatState);
      document.removeEventListener("mousedown", closeOnClickOutside);
    };
  }, []);

  return (
    <section className="outline-2 outline-gray-400 rounded-xl w-full h-full flex flex-col">
      {/* HEADER */}
      <header className="bg-white border-b-2 border-gray-400 px-5 py-2 flex items-center justify-between">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v === "") {
              setTitle("Untitled");
              e.target.value = "Untitled";
            }
          }}
          placeholder="Untitled"
          className="text-2xl font-semibold bg-transparent outline-none px-2 py-1 w-full"
        />

        <ul className="flex gap-5 items-center shrink-0" ref={menuRef}>
          <li className="relative shrink-0">
            <button
              onClick={toggleMenu}
              className="p-2 hover:bg-sky-300 focus:bg-sky-300 rounded-2xl shrink-0"
            >
              <img src={DownloadIcon} className="w-6 h-6 shrink-0" />
            </button>

            {openMenu && (
              <div className="absolute flex flex-row justify-evenly top-12 right-0 bg-white border shadow rounded z-50">
                <button
                  onClick={() => {
                    doDownload("pdf");
                    setOpenMenu(false);
                  }}
                  className="p-3 text-left hover:bg-sky-400 hover:text-white hover:font-bold"
                >
                  PDF
                </button>
                <button
                  onClick={() => {
                    doDownload("docx");
                    setOpenMenu(false);
                  }}
                  className="p-3 text-left hover:bg-sky-400 hover:text-white hover:font-bold"
                >
                  DOCX
                </button>
              </div>
            )}
          </li>

          <button className="p-2 hover:bg-gray-100 rounded-xl shrink-0">
            <img src={ShareIcon} className="w-6 h-6 shrink-0" alt="share" />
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
          onPaste={handlePaste}
          onInput={checkEmpty}
          className="bg-whitesmoke  w-full h-full p-6 pb-28 overflow-y-auto leading-relaxed"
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
          {/* B I U */}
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

          {/* Color */}
          <input
            type="color"
            className="w-8 h-8 rounded"
            onChange={(e) => run("foreColor", e.target.value)}
          />

          {/* Undo / Redo / Cut / Copy / Paste */}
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
            className="p-2 bg-sky-300 hover:bg-sky-400 rounded-xl shrink-0"
            onClick={() =>
              fetch("/api/saveNote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title,
                  content: editorRef.current.innerHTML,
                }),
              }).then(() => alert("Saved!"))
            }
          >
            <img src={SaveToCloud} className="w-8 h-8" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default TextEditor;
