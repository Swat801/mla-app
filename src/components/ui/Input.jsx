import { FiSearch } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";

// Common style classes for consistency
const commonClasses = {
    base: "w-full border border-gray-300 dark:border-zinc-600 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200",
    disabled: "bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed",
    hover: "hover:border-gray-400 dark:hover:border-zinc-500",
    error: "border-red-500 focus:ring-red-500 focus:border-red-500",
};

export const TextInput = ({ label, type = "text", value, onChange, disabled = false, required = false, placeholder }) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                placeholder={placeholder}
                required={required}
                className={`${commonClasses.base} ${disabled ? commonClasses.disabled : commonClasses.hover}`}
            />
        </div>
    );
};

export const DisabledTextInput = (label, type = "text", value, placeholder) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <input type={type} value={value} disabled placeholder={placeholder} className={`${commonClasses.base} `} />
        </div>
    );
};

export const AdvanceTextInput = ({ label, type = "text", error, required = false, placeholder, disabled = false, ...props }) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            {label && (
                <label htmlFor={props.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label} {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            <div className="relative">
                <input
                    id={props.name}
                    type={type}
                    placeholder={placeholder}
                    disabled={disabled}
                    {...props}
                    autoComplete="off"
                    spellCheck="false"
                    className={`${commonClasses.base} ${disabled ? commonClasses.disabled : commonClasses.hover} ${error ? commonClasses.error : ""}`}
                />

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500"
                        >
                            <AlertCircle size={18} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {error && (
                    <motion.p
                        key="error-message"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="text-sm text-red-500 font-medium"
                    >
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
};

export const FormTextarea = ({ label, name, value, onChange, rows = 4, disabled = false, required = false }) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <textarea
                name={name}
                value={value}
                onChange={onChange}
                rows={rows}
                disabled={disabled}
                className={`${commonClasses.base} resize-none ${disabled ? commonClasses.disabled : commonClasses.hover}`}
            />
        </div>
    );
};

export const FormDatePicker = ({ label, name, value, onChange, disabled = false, required = false }) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
                type="date"
                name={name}
                value={value ? new Date(value).toISOString().split("T")[0] : ""}
                onChange={onChange}
                disabled={disabled}
                className={`${commonClasses.base} ${disabled ? commonClasses.disabled : commonClasses.hover}`}
            />
        </div>
    );
};

export const SearchInput = ({ placeholder = "Search ...", value, onSearch, onChange }) => {
    return (
        <div className="relative w-72">
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && onSearch()}
                placeholder={placeholder}
                className={`${commonClasses.base} pr-12 hover:border-gray-400 dark:hover:border-zinc-500`}
            />

            <div
                className="absolute right-0 top-0 bottom-0 bg-blue-600 dark:bg-blue-700 px-4 rounded-r-lg flex items-center justify-center group cursor-pointer transition-all duration-200 hover:bg-blue-700 dark:hover:bg-blue-600"
                onClick={(e) => {
                    e.preventDefault();
                    onSearch();
                }}
            >
                <FiSearch className="text-white group-hover:scale-110 transition-transform duration-200" size={18} />
            </div>
        </div>
    );
};

export const RadioGroup = ({ label, options = [], value, onChange, required = false }) => {
    return (
        <div className="flex flex-col gap-3">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label} {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            <div className="flex flex-wrap gap-4">
                {options.map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="radio"
                            checked={value === option.value}
                            value={option.value}
                            onChange={(e) => onChange(e.target.value)}
                            className="w-4 h-4 text-blue-600 bg-white dark:bg-zinc-800 border-gray-300 dark:border-zinc-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors duration-200"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">{option.label}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export const CheckboxGroup = ({ label, options = [], value, onChange, type = "multiple", required = false }) => {
    const handleCheckboxChange = (optionValue, isChecked) => {
        if (type === "single") {
            onChange(isChecked ? optionValue : "");
        } else {
            if (isChecked) {
                onChange([...(value || []), optionValue]);
            } else {
                onChange((value || []).filter((v) => v !== optionValue));
            }
        }
    };

    const isChecked = (optionValue) => {
        if (type === "single") {
            return value === optionValue;
        } else {
            return (value || []).includes(optionValue);
        }
    };

    return (
        <div className="flex flex-col gap-3">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label} {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}

            <div className="flex flex-wrap gap-4">
                {options.map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="checkbox"
                            checked={isChecked(option.value)}
                            onChange={(e) => handleCheckboxChange(option.value, e.target.checked)}
                            className="w-4 h-4 text-blue-600 bg-white dark:bg-zinc-800 border-gray-300 dark:border-zinc-600 rounded focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors duration-200"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">{option.label}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};
