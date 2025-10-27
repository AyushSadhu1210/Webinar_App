import { BrowserRouter, Routes, Route } from "react-router-dom";
import WebinarLayout from "./components/ParentComponent";
import Signup from "./components/AdminSignup.component";
import Signin from "./components/AdminSignin";
import UserSignin from "./components/User.login";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/webinar" element={<WebinarLayout />} />
        <Route path="/admin_signup" element={<Signup />} />
        <Route path="/admin_signin" element={<Signin />} />
        <Route path="/user_signin" element={<UserSignin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
