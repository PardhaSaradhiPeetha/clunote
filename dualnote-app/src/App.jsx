import Layout from "./Layout";

function App() {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("dualnote_user"));
  } catch {
    user = null;
  }

  return <Layout mode={user ? "user" : "temp"} user={user} />;
}

export default App;
