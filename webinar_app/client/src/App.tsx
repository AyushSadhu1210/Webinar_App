import { BrowserRouter, Routes, Route } from "react-router-dom";
import WebinarLayout from "./components/ParentComponent";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/webinar" element={<WebinarLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
