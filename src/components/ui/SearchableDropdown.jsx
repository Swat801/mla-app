import { useState, useRef, useEffect } from "react";
import { FiX } from "react-icons/fi";

export default function SearchableDropdown({ label, options = [], value, onChange, onClear, disabled = false, placeholder = "", error = "", required = false }) {
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [highlightIndex, setHighlightIndex] = useState(-1);

    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const optionsRefs = useRef([]);

    // Keep input in sync with value when dropdown closes or value changes
    useEffect(() => {
        if (value && typeof value === "object" && value.name) {
            setInputValue(value.name);
        } else if (value === null || value === "" || value === undefined) {
            setInputValue("");
        }
    }, [value, isOpen]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
                setHighlightIndex(-1);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Scroll highlighted option into view
    useEffect(() => {
        if (highlightIndex >= 0 && optionsRefs.current[highlightIndex]) {
            optionsRefs.current[highlightIndex].scrollIntoView({
                behavior: "smooth",
                block: "nearest",
            });
        }
    }, [highlightIndex]);

    // Filter options
    const filteredOptions = options.filter((opt) => String(opt.name).toLowerCase().includes(String(inputValue).toLowerCase()));

    // placeholder in lowercase
    const displayPlaceholder = placeholder || `Select ${label.toLowerCase()}...`;

    const handleKeyDown = (e) => {
        if (!isOpen) return;
        const maxIndex = filteredOptions.length - 1;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightIndex((prev) => (prev < 0 ? 0 : prev + 1 > maxIndex ? 0 : prev + 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightIndex((prev) => (prev < 0 ? maxIndex : prev - 1 < 0 ? maxIndex : prev - 1));
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (highlightIndex >= 0) {
                handleSelect(filteredOptions[highlightIndex]);
            }
        } else if (e.key === "Escape") {
            setIsOpen(false);
            setHighlightIndex(-1);
        } else if (e.key === "Backspace" && inputValue === "") {
            handleClear();
        }
    };

    const handleInputFocus = () => {
        if (!disabled) {
            setIsOpen(true);
            setHighlightIndex(-1);
        }
    };

    // if you select any option whole object will be passed to onChange
    const handleSelect = (option) => {
        onChange(option);
        setIsOpen(false);
        setInputValue(option.name);
        setHighlightIndex(-1);
    };

    const handleClear = () => {
        onChange(null);
        if (onClear) onClear();
        setInputValue("");
        setHighlightIndex(-1);
        setIsOpen(false);
        inputRef.current?.focus();
    };

    const handleInputChange = (e) => {
        setInputValue(e.target.value);
        setIsOpen(true);
        setHighlightIndex(-1);
        if (e.target.value === "" && value) {
            handleClear();
        }
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <div className="relative">
                <input
                    ref={inputRef}
                    spellCheck={false}
                    type="text"
                    value={inputValue}
                    placeholder={displayPlaceholder}
                    disabled={disabled}
                    onKeyDown={handleKeyDown}
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    className={`w-full border border-gray-300 dark:border-zinc-600 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
                        error ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""
                    } ${disabled ? "bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed" : "hover:border-gray-400 dark:hover:border-zinc-500"}`}
                />

                {inputValue && !disabled && (
                    <FiX
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 cursor-pointer transition-colors duration-200"
                        size={18}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleClear();
                        }}
                    />
                )}
            </div>

            {error && <p className="text-red-500 text-sm font-medium mt-1">{error}</p>}

            {isOpen && !disabled && filteredOptions.length > 0 && (
                <ul className="absolute z-10 w-full max-h-60 overflow-auto mt-1 border border-gray-300 dark:border-zinc-600 rounded-lg shadow-lg bg-white dark:bg-zinc-900">
                    {filteredOptions
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((opt, idx) => (
                            <li
                                key={opt.id}
                                ref={(el) => (optionsRefs.current[idx] = el)}
                                onMouseEnter={() => setHighlightIndex(idx)}
                                onClick={() => handleSelect(opt)}
                                className={`px-3 py-2.5 cursor-pointer transition-colors duration-150 ${
                                    highlightIndex === idx ? "bg-blue-500 text-white" : "hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-900 dark:text-gray-100"
                                }`}
                            >
                                {opt.name}
                            </li>
                        ))}
                </ul>
            )}

            {isOpen && !disabled && filteredOptions.length === 0 && (
                <div className="absolute z-10 w-full mt-1 border border-gray-300 dark:border-zinc-600 rounded-lg shadow-lg bg-white dark:bg-zinc-900 text-gray-500 dark:text-zinc-400 px-3 py-2.5">
                    No results found
                </div>
            )}
        </div>
    );
}
