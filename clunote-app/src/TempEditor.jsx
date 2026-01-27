import TextEditorCore from "./TextEditorCore";

const API = import.meta.env.VITE_API_URL;

function TempEditor({ file }) {
    const tempId = window.location.pathname.split("/temp/")[1];

    const handleSave = async (content, title) => {
        await fetch(`${API}/temp/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: tempId,
                title,
                content,
            }),
        });
    };

    return (
        <TextEditorCore
            file={file}
            showTempCode
            tempCode={tempId}
            onSave={handleSave}
        />
    );
}

export default TempEditor;
