import React from "react";

const DebugErrors = ({ errors }) => {
    return (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 p-4 rounded-lg z-50 max-w-md">
            <h3 className="font-bold text-red-800">Validation Errors (Debug):</h3>
            {Object.keys(errors).length > 0 ? (
                <ul className="text-sm text-red-700">
                    {Object.entries(errors).map(([field, error]) => (
                        <li key={field}>
                            • {field}: {error.message}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-green-700">No validation errors</p>
            )}
        </div>
    );
};

export default DebugErrors;
