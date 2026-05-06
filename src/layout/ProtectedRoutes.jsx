import { Navigate, Outlet } from "react-router";

import { useAppContext } from "../hooks/UseAppContext.jsx";
import LoadingSpinner from "../components/ui/LoadingSpinner.jsx";

const ProtectedRoutes = () => {
    const { loading, user } = useAppContext();

    if (loading) return <LoadingSpinner />;
    return user ? <Outlet /> : <Navigate to="/login" />;
};

export default ProtectedRoutes;
