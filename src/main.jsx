import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import "./index.css";
import App from "./App.jsx";
import { AppContextProvider } from "./context/AppContext.jsx";
import { ThemeContextProvider } from "./context/ThemeContext";

createRoot(document.getElementById("root")).render(
    <BrowserRouter>
        <ThemeContextProvider>
            <AppContextProvider>
                <App />
            </AppContextProvider>
        </ThemeContextProvider>
    </BrowserRouter>
);
