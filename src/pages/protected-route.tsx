import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Navbar from "../components/navbar";
import useAuth from "../services/use-auth";
import { Token } from "../types/token";

const ProtectedRoute = ({ allowedRoles }: { allowedRoles: string[] }) => {
    const { accessToken } = useAuth();
    let decodedToken: Token = null;

    if (accessToken) {
        decodedToken = jwtDecode(accessToken);
    }

    if (
        !accessToken ||
        !decodedToken ||
        !allowedRoles.includes(decodedToken.role)
    ) {
        alert("You are not authorized to view this page.");
        if (!accessToken) {
            return <Navigate to="/" replace />;
        } else if (decodedToken?.role === "student") {
            return <Navigate to="/" replace />;
        } else if (decodedToken?.role === "teacher") {
            return <Navigate to="/teacher" replace />;
        }
    }

    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
};

export default ProtectedRoute;