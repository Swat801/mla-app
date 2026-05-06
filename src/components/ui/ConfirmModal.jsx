import React from "react";

const ConfirmModal = ({ title, message, onConfirm, onCancel, buttonFor = "Delete" }) => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-6 w-[90%] max-w-md">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-3">{title}</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-6">{message}</p>

                <div className="flex justify-end gap-3">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-zinc-700 text-gray-800 dark:text-gray-100 rounded-lg hover:bg-gray-300 dark:hover:bg-zinc-600 transition">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                        {buttonFor}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
