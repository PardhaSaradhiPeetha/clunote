import TextEditor from "./TextEditor";
import { getTempCodeFromPath } from "./utils/tempCode";

function TempEditor({ file }) {
    return (
        <TextEditor
            file={{
                ...file,
                id: file?.id || getTempCodeFromPath(),
                isTemp: true,
            }}
        />
    );
}

export default TempEditor;
