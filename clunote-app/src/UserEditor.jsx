import TextEditorCore from "./TextEditorCore";

const API = import.meta.env.VITE_API_URL;

function UserEditor({ file }) {
    const handleSave = async (content, title) => {
        await fetch(`${API}/files/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                id: file.id,
                title,
                content,
                mode: "normal",
            }),
        });
    };

    return (
        <TextEditorCore
            file={file}
            onSave={handleSave}
        />
    );
}

export default UserEditor;
