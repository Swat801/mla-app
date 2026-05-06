import { MdArrowBack, MdArrowForward } from "react-icons/md";

const Pagination = ({ currentPage, totalPages, setCurrentPage }) => {
    const handlePrev = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
    const handleNext = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

    return (
        <div className="flex justify-center ">
            <div
                className="flex items-center justify-between w-full max-w-md mx-auto mt-4 p-3 
                    bg-zinc-100 dark:bg-black/40 shadow-md rounded-lg text-gray-700 dark:text-gray-200 "
            >
                {/* Previous Button */}
                <button
                    onClick={handlePrev}
                    disabled={currentPage === 1}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
                        ${
                            currentPage === 1
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500"
                                : "bg-blue-600 text-white hover:bg-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400 shadow"
                        }`}
                >
                    <MdArrowBack className="text-lg" />
                    Previous
                </button>

                {/* Page Info */}
                <span className="text-sm font-semibold">
                    Page {currentPage} of {totalPages}
                </span>

                {/* Next Button */}
                <button
                    onClick={handleNext}
                    disabled={currentPage === totalPages}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
                        ${
                            currentPage === totalPages
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500"
                                : "bg-blue-600 text-white hover:bg-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400 shadow"
                        }`}
                >
                    Next
                    <MdArrowForward className="text-lg" />
                </button>
            </div>
        </div>
    );
};

export default Pagination;
