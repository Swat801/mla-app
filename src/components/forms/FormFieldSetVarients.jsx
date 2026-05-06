// components/ui/FormFieldset.jsx
import React from "react";
import { motion } from "framer-motion";

/**
 * Reusable form fieldset with consistent styling
 */
export const FormFieldset = ({ children, legend, description, className = "", ...props }) => {
    return (
        <fieldset className={`border rounded-lg p-4 dark:border-zinc-600 bg-white dark:bg-black ${className}`} {...props}>
            <legend className="px-2 text-sm font-semibold text-gray-700 dark:text-gray-200">{legend}</legend>

            {description && <p className="text-xs text-gray-500 dark:text-amber-300 mb-3">{description}</p>}

            {children}
        </fieldset>
    );
};

/**
 * Animated form fieldset with motion variants
 */
export const MotionFormFieldset = ({ children, legend, description, variants, className = "", ...motionProps }) => {
    return (
        <motion.fieldset className={`border rounded-lg p-4 dark:border-zinc-600 bg-white dark:bg-black ${className}`} variants={variants} {...motionProps}>
            <legend className="px-2 text-md font-semibold text-gray-700 dark:text-gray-200">{legend}</legend>

            {description && <p className="text-[14px] text-gray-500 dark:text-amber-300 mb-3">{description}</p>}

            {children}
        </motion.fieldset>
    );
};

/**
 * Form section with grid layout
 */
export const FormSection = ({ children, title, description, gridCols = "md:grid-cols-2", className = "", ...props }) => {
    return (
        <FormFieldset legend={title} description={description} className={className} {...props}>
            <div className={`grid ${gridCols} gap-4`}>{children}</div>
        </FormFieldset>
    );
};

/**
 * Animated form section with grid layout
 */
export const MotionFormSection = ({ children, title, description, gridCols = "md:grid-cols-2", variants, className = "", ...motionProps }) => {
    return (
        <MotionFormFieldset legend={title} description={description} variants={variants} className={className} {...motionProps}>
            <div className={`grid ${gridCols} gap-4`}>{children}</div>
        </MotionFormFieldset>
    );
};
