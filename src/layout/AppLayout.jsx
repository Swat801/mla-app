import { Outlet } from "react-router";
import Sidebar from "./Sidebar";

const AppLayout = () => {
    return (
        <div className="h-dvh w-full flex">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div
                className="flex-1 overflow-y-auto bg-slate-200/40 dark:bg-zinc-900 dark:text-white
                [&::-webkit-scrollbar]:w-2
                [&::-webkit-scrollbar-track]:bg-gray-200
                [&::-webkit-scrollbar-thumb]:bg-gray-800
                [&::-webkit-scrollbar-thumb]:rounded-full
                dark:[&::-webkit-scrollbar-track]:bg-zinc-800
                dark:[&::-webkit-scrollbar-thumb]:bg-gray-400/70"
            >
                <main className="px-10 py-10">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
