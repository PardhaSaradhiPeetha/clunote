import Layout from "./Layout";

function App() {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("clunote_user"));
  } catch {
    user = null;
  }

  return <Layout mode={user ? "user" : "temp"} user={user} />;
}

export default App;
