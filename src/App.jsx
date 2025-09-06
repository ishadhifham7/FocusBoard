import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/dashboard.jsx";
import Statistics from "./pages/statistics.jsx";
import NoteBook from "./pages/notebook.jsx";
import NoteDetails from "./components/noteDetails.jsx";

// import Login from "./pages/Login"; (for later)

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/statistics" element={<Statistics />} />
      <Route path="/notebook" element={<NoteBook />} />
      <Route path="/note/:id" element={<NoteDetails />} />
      {/* <Route path="/login" element={<Login />} /> */}
    </Routes>
  );
}

export default App;
