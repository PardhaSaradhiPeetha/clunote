import TextEditorCore from "./TextEditorCore";
import { useRef } from "react";
import { v4 as uuid } from "uuid";
import { authFetch } from "./api";

const API = import.meta.env.VITE_API_URL;

function UserEditor({ file }) {
  const clientFileIdRef = useRef(
    file.client_file_id ?? uuid()
  );

  const handleSave = async (content, title) => {
    await authFetch(`${API}/files/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientFileId: clientFileIdRef.current,
        title,
        content,
      }),
    });
  };

  return <TextEditorCore file={file} onSave={handleSave} />;
}

export default UserEditor;
