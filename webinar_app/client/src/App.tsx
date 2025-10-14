import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WebinarLayout from "./components/ParentComponent";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Protected webinar route */}
        <Route path="/webinar" element={<WebinarLayout />} />

        {/* Redirect everything else */}
        <Route path="/" element={<Navigate to="/webinar" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
