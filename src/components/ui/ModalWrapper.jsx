import { FaTimes } from "react-icons/fa";

const ModalWrapper = ({ title, onClose, children }) => {
    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-black rounded-lg shadow-lg w-11/12 sm:w-1/2 md:w-1/3 p-6 relative text-gray-800 dark:text-white">
                {/* Close button */}
                <button
                    className="absolute top-3 right-3 text-xl cursor-pointer 
                     hover:text-gray-600 dark:hover:text-white/80 
                     bg-gray-100 dark:bg-white/20 rounded-full p-1 transition-transform hover:scale-110"
                    onClick={onClose}
                >
                    <FaTimes />
                </button>

                {/* Title */}
                <h2 className="text-xl font-semibold mb-4">{title}</h2>

                {/* Body */}
                {children}
            </div>
        </div>
    );
};

export default ModalWrapper;
