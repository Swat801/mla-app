const UnderConstruction = () => {
    return (
        <div className="flex flex-col justify-center items-center h-[80vh]">
            <h1 className="text-5xl font-bold mb-4">
                🚧 <span className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600">Under Construction</span> 🚧
            </h1>
            <p className="text-lg md:text-xl max-w-md text-center text-blue-700">This page is currently under construction. Please check back later!</p>

            <div className="mt-8 w-24 h-1 bg-blue-500 rounded-full animate-pulse"></div>
        </div>
    );
};

export default UnderConstruction;
