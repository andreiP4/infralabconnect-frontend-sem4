import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Login from "./pages/login";
import TeacherPage from "./pages/teacher-view-page";
import TeachersPage from "./pages/teachers-page";
import ProtectedRoute from "./pages/protected-route";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<ProtectedRoute allowedRoles={[]} />}>
          <Route path="/" element={<Login />}></Route>
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
          <Route path="/" element={<Login />}></Route>
          <Route path="/teacher" element={<TeacherPage />}></Route>
          <Route path="/teachers" element={<TeachersPage />}></Route>
        </Route>
        <Route path="*" element={<Login />}></Route>
      </Routes>
    </Router>
  );
}
