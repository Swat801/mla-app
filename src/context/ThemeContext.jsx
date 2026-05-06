import { createContext, useEffect, useState } from "react";

export const ThemeContext = createContext(undefined);

export const ThemeContextProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        // Load from localStorage if available
        const saved = localStorage.getItem("dashboard-theme");
        if (saved) return saved;

        // Otherwise, follow system preference
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        return prefersDark ? "dark" : "light";
    });

    // Apply theme to <html> and persist to localStorage
    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute("data-theme", theme);
        localStorage.setItem("dashboard-theme", theme);
    }, [theme]);

    // Toggle function
    const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    // Helper (used in your Sidebar)
    const isDark = theme === "dark";

    return <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>{children}</ThemeContext.Provider>;
};
