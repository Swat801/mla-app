import React, { useCallback, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import { useAppContext } from "@/hooks/UseAppContext";
import { LOCATION_ENDPOINTS } from "@/api/utils/endpoints";

// Constants
const GEO_TYPES = [
    { name: "State", value: "states" },
    { name: "District", value: "districts" },
    { name: "Constituency", value: "constituencies" },
];

const MOTION_PROPS = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.25 },
};

const SELECT_CLASS = "w-full border rounded-md p-2 mb-2 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100";

// Utility functions
const parseFieldValue = (value) => (value ? JSON.parse(value) : null);
const getEntitySingular = (entityType) => {
    const found = GEO_TYPES.find((geo) => geo.value === entityType);
    return found ? found.name : "";
};

export default function LocationManager() {
    const { location, axios, fetchLocations, setLocation } = useAppContext();
    const { states = [], districts = [], constituencies = [] } = location;

    const {
        control,
        handleSubmit,
        watch,
        reset,
        formState: { isSubmitting },
    } = useForm({
        defaultValues: {
            entityType: "",
            state: "",
            district: "",
            constituency: "",
            selectedName: "",
            newName: "",
            confirmName: "",
            deleteConfirm: "",
        },
    });

    const [action, setAction] = React.useState("add");

    const watchedValues = watch();
    const entityType = watchedValues.entityType;
    const selectedState = parseFieldValue(watchedValues.state);
    const selectedDistrict = parseFieldValue(watchedValues.district);
    const selectedEntity = parseFieldValue(watchedValues.selectedName);

    // Reset form when entity type or action changes
    React.useEffect(() => {
        reset({
            entityType,
            state: "",
            district: "",
            constituency: "",
            selectedName: "",
            newName: "",
            confirmName: "",
            deleteConfirm: "",
        });
    }, [entityType, action, reset]);

    // Derived data
    const filteredDistricts = useMemo(() => {
        return selectedState ? districts.filter((d) => d.state_id === Number(selectedState.id)) : [];
    }, [districts, selectedState]);

    const filteredConstituencies = useMemo(() => {
        return selectedDistrict ? constituencies.filter((c) => c.district_id === Number(selectedDistrict.id)) : [];
    }, [constituencies, selectedDistrict]);

    // API configuration
    const getApiConfig = useCallback(
        (data, actionType) => {
            const config = { url: "", method: "GET", payload: {} };
            const cleanEntity = getEntitySingular(entityType);

            const state = parseFieldValue(data.state);
            const district = parseFieldValue(data.district);
            const selected = parseFieldValue(data.selectedName);

            switch (actionType) {
                case "add":
                    config.method = "POST";
                    if (entityType === "states") {
                        config.url = LOCATION_ENDPOINTS.ADD_STATE;
                        config.payload = { name: data.newName };
                    } else if (entityType === "districts") {
                        config.url = LOCATION_ENDPOINTS.ADD_DISTRICT;
                        config.payload = { name: data.newName, state_id: state?.id };
                    } else if (entityType === "constituencies") {
                        config.url = LOCATION_ENDPOINTS.ADD_CONSTITUENCY;
                        config.payload = { name: data.newName, district_id: district?.id };
                    }
                    break;

                case "edit":
                    config.method = "PUT";
                    if (entityType === "states") {
                        config.url = `${LOCATION_ENDPOINTS.EDIT_STATE}/${selected?.id}`;
                        config.payload = { name: data.newName };
                    } else if (entityType === "districts") {
                        config.url = `${LOCATION_ENDPOINTS.EDIT_DISTRICT}/${selected?.id}`;
                        config.payload = { name: data.newName, state_id: state?.id };
                    } else if (entityType === "constituencies") {
                        config.url = `${LOCATION_ENDPOINTS.EDIT_CONSTITUENCY}/${selected?.id}`;
                        config.payload = { name: data.newName, district_id: district?.id };
                    }
                    break;

                case "delete":
                    config.method = "DELETE";
                    if (entityType === "states") {
                        config.url = `${LOCATION_ENDPOINTS.DELETE_STATE}/${selected?.id}`;
                    } else if (entityType === "districts") {
                        config.url = `${LOCATION_ENDPOINTS.DELETE_DISTRICT}/${selected?.id}`;
                    } else if (entityType === "constituencies") {
                        config.url = `${LOCATION_ENDPOINTS.DELETE_CONSTITUENCY}/${selected?.id}`;
                    }
                    break;
            }

            return config;
        },
        [entityType]
    );

    // Refresh all locations after successful operation
    const refreshLocations = useCallback(async () => {
        try {
            if (typeof fetchLocations === "function") {
                await fetchLocations();
            } else {
                const urls = [LOCATION_ENDPOINTS.STATES, LOCATION_ENDPOINTS.DISTRICS, LOCATION_ENDPOINTS.CONSTITUENCIES];
                const responses = await Promise.all(urls.map((url) => axios.get(url)));

                const [statesRes, districtsRes, constituenciesRes] = responses;

                // Update location state based on your context structure
                // This would need to be adapted to your actual setLocation implementation
                if (statesRes.data.status === "success") {
                    // You might need to update this based on how setLocation works in your context
                    setLocation((prev) => ({ ...prev, states: statesRes.data.data }));
                }
                if (districtsRes.data.status === "success") {
                    setLocation((prev) => ({ ...prev, districts: districtsRes.data.data }));
                }
                if (constituenciesRes.data.status === "success") {
                    setLocation((prev) => ({ ...prev, constituencies: constituenciesRes.data.data }));
                }
            }
        } catch (error) {
            console.error("Failed to refresh locations:", error);
            toast.error("Failed to refresh location data");
        }
    }, [axios, fetchLocations]);

    // Form submission
    const onSubmit = async (data) => {
        try {
            const { url, method, payload } = getApiConfig(data, action);

            if (!url) {
                toast.error("Invalid operation configuration");
                return;
            }

            // Make the API call
            const response = await axios[method.toLowerCase()](url, payload);

            // Check if the operation was successful based on your API response structure
            if (response.data.status === "success") {
                // Success feedback
                const cleanEntity = getEntitySingular(entityType);
                if (action === "add") {
                    toast.success(`Added new ${cleanEntity}: ${data.newName}`);
                } else if (action === "edit") {
                    toast.success(`Edited ${cleanEntity}: ${selectedEntity?.name} → ${data.newName}`);
                } else if (action === "delete") {
                    toast.success(`Deleted ${cleanEntity}: ${selectedEntity?.name}`);
                }

                // Refresh all location data to get updated lists
                await refreshLocations();

                // Reset form
                reset({
                    entityType,
                    state: "",
                    district: "",
                    constituency: "",
                    selectedName: "",
                    newName: "",
                    confirmName: "",
                    deleteConfirm: "",
                });
            } else {
                throw new Error(response.data.message || "Operation failed");
            }
        } catch (error) {
            console.error("Location operation failed:", error);
            toast.error(error.response?.data?.message || error.message || "Operation failed. Please try again.");
        }
    };

    // Validation helpers
    const isAddValid = useMemo(() => {
        const baseCheck = watchedValues.newName && watchedValues.newName === watchedValues.confirmName;

        if (entityType === "states") return baseCheck;
        if (entityType === "districts") return baseCheck && selectedState;
        if (entityType === "constituencies") return baseCheck && selectedState && selectedDistrict;

        return false;
    }, [watchedValues, entityType, selectedState, selectedDistrict]);

    const isEditValid = useMemo(() => {
        const baseCheck = watchedValues.newName && watchedValues.newName === watchedValues.confirmName && selectedEntity;

        if (entityType === "states") return baseCheck;
        if (entityType === "districts") return baseCheck && selectedState;
        if (entityType === "constituencies") return baseCheck && selectedState && selectedDistrict;

        return false;
    }, [watchedValues, entityType, selectedEntity, selectedState, selectedDistrict]);

    const isDeleteValid = useMemo(() => {
        return selectedEntity && watchedValues.deleteConfirm === selectedEntity.name;
    }, [watchedValues.deleteConfirm, selectedEntity]);

    // UI helpers
    const getActionButtonClasses = (type) => {
        const base = "flex-1 py-2 text-white font-semibold transition-colors duration-200 focus:outline-none";
        return `${base} ${action === type ? "bg-blue-600" : "bg-white/20 hover:bg-white/30"}`;
    };

    const getSubmitButtonProps = () => {
        const base = "w-full text-white py-2 rounded-md disabled:cursor-not-allowed disabled:bg-gray-400";

        switch (action) {
            case "add":
                return { className: `${base} bg-blue-600 hover:bg-blue-700`, disabled: !isAddValid || isSubmitting };
            case "edit":
                return { className: `${base} bg-yellow-500 hover:bg-yellow-600`, disabled: !isEditValid || isSubmitting };
            case "delete":
                return { className: `${base} bg-red-600 hover:bg-red-700`, disabled: !isDeleteValid || isSubmitting };
            default:
                return { className: base, disabled: true };
        }
    };

    const renderSelect = (name, options, placeholder, disabled = false, onChange) => (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <select
                    {...field}
                    className={SELECT_CLASS}
                    disabled={disabled}
                    onChange={(e) => {
                        field.onChange(e);
                        onChange?.(e);
                    }}
                >
                    <option value="">{placeholder}</option>
                    {options.map((option) => (
                        <option key={option.id} value={JSON.stringify(option)}>
                            {option.name}
                        </option>
                    ))}
                </select>
            )}
        />
    );

    const renderInput = (name, placeholder, type = "text") => <input {...control.register(name)} type={type} placeholder={placeholder} className={SELECT_CLASS} autoComplete="off" />;

    return (
        <>
            <div className="flex justify-between items-start">
                <div className="flex flex-col">
                    <p className="text-3xl font-bold text-gt dark:text-wt">Manage Locations</p>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Add, Edit or Delete location</p>
                </div>
            </div>

            <div className="max-w-xl mx-auto mt-10 p-6 bg-white dark:bg-black rounded-xl shadow-md">
                {/* Action Buttons */}

                {/* Action Buttons */}
                <div className="flex w-full mb-6 border border-gray-400 rounded-lg overflow-hidden">
                    {["add", "edit", "delete"].map((actionType, index) => {
                        const isActive = action === actionType;
                        return (
                            <button
                                key={actionType}
                                onClick={() => setAction(actionType)}
                                type="button"
                                className={`
                    flex-1 py-2 capitalize transition-all duration-200 ease-in-out
                    ${isActive ? "bg-blue-500 text-white" : "bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-zinc-700"}
                    ${index !== 2 ? "border-r border-gray-400" : ""}
                `}
                            >
                                {actionType}
                            </button>
                        );
                    })}
                </div>

                {/* Entity Type Selector */}
                <Controller
                    name="entityType"
                    control={control}
                    render={({ field }) => (
                        <select {...field} className={SELECT_CLASS}>
                            <option value="">Select Type</option>
                            {GEO_TYPES.map((geoType) => (
                                <option key={geoType.value} value={geoType.value}>
                                    {geoType.name}
                                </option>
                            ))}
                        </select>
                    )}
                />

                {/* Dynamic Heading */}
                {entityType && (
                    <h2 className="text-lg font-semibold text-center mb-4 text-gray-700 dark:text-gray-200">
                        {`${action.charAt(0).toUpperCase() + action.slice(1)} ${getEntitySingular(entityType)}`}
                    </h2>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <AnimatePresence mode="wait">
                        {entityType && (
                            <motion.div {...MOTION_PROPS} key={`${action}-${entityType}`}>
                                {/* ADD Action */}
                                {action === "add" && (
                                    <>
                                        {entityType === "districts" && renderSelect("state", states, "Select State")}
                                        {entityType === "constituencies" && (
                                            <>
                                                {renderSelect("state", states, "Select State")}
                                                {renderSelect("district", filteredDistricts, "Select District", !selectedState)}
                                            </>
                                        )}
                                        {renderInput("newName", `Enter ${getEntitySingular(entityType)} Name`)}
                                        {renderInput("confirmName", `Confirm ${getEntitySingular(entityType)} Name`)}
                                    </>
                                )}

                                {/* EDIT Action */}
                                {action === "edit" && (
                                    <>
                                        {/* State select (only for Districts and Constituencies) */}
                                        {entityType !== "states" &&
                                            renderSelect("state", states, "Select State", false, () => {
                                                // Clear dependent fields when state changes
                                                control.setValue("district", "");
                                                control.setValue("selectedName", "");
                                            })}

                                        {/* District select (only for Constituencies) */}
                                        {entityType === "constituencies" &&
                                            renderSelect("district", filteredDistricts, "Select District", !selectedState, () => {
                                                // Clear selected entity when district changes
                                                control.setValue("selectedName", "");
                                            })}

                                        {/* Selected entity */}
                                        {renderSelect(
                                            "selectedName",
                                            entityType === "states" ? states : entityType === "districts" ? filteredDistricts : filteredConstituencies,
                                            `Select ${getEntitySingular(entityType)}`,
                                            (entityType === "districts" && !selectedState) || (entityType === "constituencies" && !selectedDistrict)
                                        )}

                                        {/* New name input */}
                                        {renderInput("newName", `Enter New ${getEntitySingular(entityType)} Name`)}

                                        {/* Confirm name input */}
                                        {renderInput("confirmName", `Confirm New ${getEntitySingular(entityType)} Name`)}
                                    </>
                                )}

                                {/* DELETE Action */}
                                {action === "delete" && (
                                    <>
                                        {entityType !== "states" && renderSelect("state", states, "Select State")}

                                        {entityType === "constituencies" && renderSelect("district", filteredDistricts, "Select District", !selectedState)}

                                        {renderSelect(
                                            "selectedName",
                                            entityType === "states" ? states : entityType === "districts" ? filteredDistricts : filteredConstituencies,
                                            `Select ${getEntitySingular(entityType)}`,
                                            (entityType === "districts" && !selectedState) || (entityType === "constituencies" && !selectedDistrict)
                                        )}

                                        {renderInput("deleteConfirm", `Type "${selectedEntity?.name}" to confirm deletion`)}
                                    </>
                                )}

                                {/* Submit Button */}
                                <button type="submit" {...getSubmitButtonProps()}>
                                    {isSubmitting ? "Processing..." : `${action.charAt(0).toUpperCase() + action.slice(1)} ${getEntitySingular(entityType)}`}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>
            </div>
        </>
    );
}
