const LoadingScreen = () => {
    return (
        <div className="h-screen w-full flex flex-col justify-center items-center bg-white dark:bg-black text-gray-800 dark:text-white">
            {/* Spinner */}
            <div className="w-16 h-16 border-4 border-t-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            {/* Heading */}
            <h2 className="text-xl font-semibold text-black dark:text-white">Getting things ready...</h2>
        </div>
    );
};

export default LoadingScreen;
