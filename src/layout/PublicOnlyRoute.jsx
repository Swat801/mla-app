import { Navigate, Outlet } from "react-router";

import { useAppContext } from "../hooks/UseAppContext.jsx";

const PublicOnlyRoute = () => {
    const { user } = useAppContext();

    // If user is logged in, redirect to home
    if (user) {
        return <Navigate to="/" replace />;
    }

    // Otherwise render the child routes (login page)
    return <Outlet />;
};

export default PublicOnlyRoute;
