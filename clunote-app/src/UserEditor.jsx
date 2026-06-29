import TextEditor from "./TextEditor";

function UserEditor({ file, user, onUnauthorized }) {
  return (
    <TextEditor
      file={file}
      user={user}
      onUnauthorized={onUnauthorized}
    />
  );
}

export default UserEditor;
