import { useContext } from "react";

import { AppContext } from "../context/AppContext";

// Hook to use Global Context values
export const useAppContext = () => useContext(AppContext);
