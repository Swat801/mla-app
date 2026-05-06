import React from "react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/Button.jsx";
import { itemVariants } from "@/api/utils/constants";

const SubmitButton = ({ isCreating, text = "Create Event", loadingText = "Creating..." }) => {
    return (
        <motion.div className="flex justify-end" variants={itemVariants}>
            <Button type="submit" disabled={isCreating} className={`min-w-32 ${isCreating ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"} text-white`}>
                {isCreating ? loadingText : text}
            </Button>
        </motion.div>
    );
};

export default SubmitButton;
