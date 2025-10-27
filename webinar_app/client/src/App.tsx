import { BrowserRouter, Routes, Route } from "react-router-dom";
import WebinarLayout from "./components/ParentComponent";
import Signup from "./components/adminSignup.component";
import Signin from "./components/adminSignin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/webinar" element={<WebinarLayout />} />
        <Route path="/admin_signup" element={<Signup />} />
        <Route path="/admin_signin" element={<Signin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
