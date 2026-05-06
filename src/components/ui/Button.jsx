export const Button = ({ children, type = "button", onClick, disabled = false, className = "" }) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg font-semibold shadow transition-all duration-200 ${className} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-md"}`}
        >
            {children}
        </button>
    );
};

export const FilterButton = ({ type = "button", children = "Filters", className = "", onClick }) => {
    const style =
        className || "cursor-pointer px-5 py-3 rounded-lg text-md font-semibold shadow bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors duration-300";

    return (
        <button onClick={onClick} type={type} className={style}>
            {children}
        </button>
    );
};
