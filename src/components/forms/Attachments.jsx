import React from "react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/Button.jsx";
import { itemVariants } from "@/api/utils/constants";

const Attachments = ({ control, errors, isCreating, setValue, fields, append, remove }) => {
    // File input handler
    const handleFileChange = (index, file) => {
        if (file) {
            setValue(`attachments.${index}.file`, file);
        }
    };

    return (
        <motion.fieldset className="border rounded-lg p-4 dark:border-zinc-600 bg-white dark:bg-black" variants={itemVariants}>
            <legend className="px-2 text-lg font-semibold text-gray-700 dark:text-gray-200">Attachments</legend>

            <div className="flex flex-col gap-4">
                {fields.map((field, index) => (
                    <motion.div key={field.id} className="flex flex-col md:flex-row items-start md:items-center gap-4 border p-3 rounded-md dark:border-zinc-700">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">File {index + 1}</label>
                            <div className="relative">
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.mp4,.mov,.avi,.pdf"
                                    onChange={(e) => handleFileChange(index, e.target.files[0])}
                                    disabled={isCreating}
                                    className="w-full border rounded-md p-3 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-amber-500 file:text-white hover:file:bg-amber-600"
                                />

                                {field.file && (
                                    <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                        <p className="text-sm text-green-700 dark:text-green-300">
                                            <span className="font-medium">Selected:</span> {field.file.name}
                                        </p>
                                        <p className="text-xs text-green-600 dark:text-green-400">Size: {(field.file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                    </div>
                                )}
                            </div>
                            {errors.attachments?.[index]?.file && <p className="text-red-500 text-sm mt-1">{errors.attachments[index].file.message}</p>}
                        </div>

                        <Button type="button" onClick={() => remove(index)} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 mt-6">
                            Remove
                        </Button>
                    </motion.div>
                ))}

                <Button type="button" onClick={() => append({ file: null })} disabled={isCreating} className="bg-amber-600 hover:bg-amber-500 text-white w-fit px-6 py-2">
                    + Add Attachment
                </Button>
            </div>
        </motion.fieldset>
    );
};

export default Attachments;
