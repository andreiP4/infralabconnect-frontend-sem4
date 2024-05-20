import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/navbar";
import UserPage from "./pages/user-page";
import CertificatePage from "./pages/certificate-page";
import ServerCertificatesPage from "./pages/server-certificates-page";
import ConfigPage from "./pages/config-page";
import CertificateAuthorityPage from "./pages/certificate-authority-page";
import Login from "./pages/login";
import TeacherPage from "./pages/teacher-view-page";
import TeachersPage from "./pages/teachers-page";

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />}></Route>
        <Route path="/teacher" element={<TeacherPage/>}></Route>
        <Route path="/teachers" element={<TeachersPage/>}></Route>
        <Route path="/users" element={<UserPage />}></Route>
        <Route path="/certificates" element={<CertificatePage />}></Route>
        <Route
          path="/server-certificates"
          element={<ServerCertificatesPage />}
        ></Route>
        <Route path="/configs" element={<ConfigPage />}></Route>
        <Route
          path="/certificate-authorities"
          element={<CertificateAuthorityPage />}
        ></Route>
      </Routes>
    </Router>
  );
}
