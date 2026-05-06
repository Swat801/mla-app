import { useNavigate } from "react-router";

const TokenExpired = () => {
    const navigate = useNavigate();

    const handleLogin = () => {
        sessionStorage.clear();
        navigate("/login");
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-black">
            <h1 className="text-3xl font-semibold text-red-600 mb-4">Session Expired</h1>
            <p className="text-gray-600 dark:text-white/60 mb-6 text-lg ">Please log in again to continue.</p>
            <button onClick={handleLogin} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer">
                Go to Login
            </button>
        </div>
    );
};

export default TokenExpired;
