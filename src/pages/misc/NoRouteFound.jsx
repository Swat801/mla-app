import { Link } from "react-router";

const NoRouteFound = () => {
    return (
        <div className="bg-slate-100/40 dark:bg-black h-dvh flex flex-col items-center justify-center text-sm max-md:px-4 py-20">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 dark:from-red-500 dark:to-zinc-600 bg-clip-text text-transparent">404 Not Found</h1>
            <div className="h-px w-80 rounded bg-gradient-to-r from-gray-400 to-gray-800 my-5 md:my-7"></div>
            <p className="md:text-xl text-gray-900 dark:text-gray-400 max-w-lg text-center">The page you are looking for does not exist or has been moved.</p>
            <Link
                to="/"
                className="text-[18px] cursor:pointer group flex items-center gap-1 bg-red-500 hover:bg-red-600/80 dark:bg-white dark:hover:bg-gray-200  px-7 py-2.5 text-white dark:text-black rounded-full mt-10 font-medium active:scale-95 transition-all"
            >
                Back to Home
            </Link>
        </div>
    );
};

export default NoRouteFound;
