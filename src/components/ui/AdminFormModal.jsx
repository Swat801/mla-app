import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";

import { TextInput } from "./Input.jsx";
import { useAppContext } from "../../hooks/UseAppContext.jsx";
import ModalWrapper from "./ModalWrapper.jsx";
import SearchableDropdown from "./SearchableDropdown.jsx";
import { Button } from "./Button.jsx";

const AdminFormModal = ({ mode = "add", admin = null, onClose, onSuccess }) => {
    const { axios, location } = useAppContext();
    const [status, setStatus] = useState("idle");
    const [currentMode, setCurrentMode] = useState(mode);
    const [deleteConfirm, setDeleteConfirm] = useState("");

    const buttonClass = (type = "default") => {
        const classes = {
            loading: "bg-gray-400 dark:bg-gray-600 cursor-wait",
            success: "bg-green-600 hover:bg-green-700",
            error: "bg-red-600 hover:bg-red-700",
        };

        return classes[status] || (type === "delete" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-amber-600 hover:bg-amber-500 text-white");
    };

    const [selectedFilters, setSelectedFilters] = useState({
        state: null,
        district: null,
        constituency: null,
    });

    const memoizedDistricts = useMemo(() => {
        if (location.districts && location.districts.length > 0 && selectedFilters.state) {
            return location.districts.filter((district) => district.state_id === selectedFilters.state.id);
        }
        return [];
    }, [location.districts, selectedFilters.state]);

    const memoizedConstituencies = useMemo(() => {
        if (location.constituencies && location.constituencies.length > 0 && selectedFilters.district) {
            return location.constituencies.filter((c) => c.district_id === selectedFilters.district.id);
        }
        return [];
    }, [location.constituencies, selectedFilters.district]);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        password: "",
    });

    useEffect(() => {
        if (admin) {
            setFormData({
                name: admin.name || "",
                phone: admin.phone || "",
                email: admin.email || "",
                password: "",
            });
        }
    }, [admin]);

    const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

    const validate = () => {
        const phoneRegex = /^[6-9][0-9]{9}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.name.trim()) return toast.error("Name is required"), false;
        if (!phoneRegex.test(formData.phone)) return toast.error("Enter a valid phone number"), false;
        if (formData.email && !emailRegex.test(formData.email)) return toast.error("Invalid email address"), false;
        if (currentMode === "add" && (!formData.password || formData.password.length < 8)) return toast.error("Password must be at least 8 characters"), false;

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate form first
        if (!validate()) return;

        // Check if location is selected for "add" mode
        if (currentMode === "add" && !selectedFilters.constituency) {
            toast.error("Please select a constituency before proceeding.");
            return;
        }

        setStatus("loading");

        try {
            let payload = {};

            if (currentMode === "add") {
                // Prepare payload for adding admin
                payload = {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password,
                    constituency_id: selectedFilters.constituency.id,
                };

                const { data } = await axios.post("/api/v0/auth/admin/register", payload);

                if (data.status === "success") {
                    toast.success("Admin added successfully!");
                    onSuccess();
                    onClose();
                } else {
                    toast.error(data.message || "Failed to add admin. Please check the input and try again.");
                }
            } else if (currentMode === "edit") {
                // Prepare payload with only changed fields
                Object.entries(formData).forEach(([key, value]) => {
                    if (value && value !== admin[key]) payload[key] = value;
                });

                if (!Object.keys(payload).length) {
                    toast("No changes detected to update.");
                    setStatus("idle");
                    return;
                }

                const { data } = await axios.put(`/api/v0/admin/${admin.id}`, payload);

                if (data.success) {
                    toast.success("Admin updated successfully!");
                    onSuccess();
                    onClose();
                } else {
                    toast.error(data.message || "Failed to update admin. Please try again.");
                }
            }
        } catch (err) {
            // More detailed error reporting
            console.error("Admin form submit error:", err);
            toast.error(err.response?.data?.message || err.message || "Unexpected error occurred. Check console for details.");
        } finally {
            setStatus("idle");
        }
    };

    const handleDelete = async () => {
        if (deleteConfirm !== "delete") return toast.error("Type 'delete' to confirm");

        setStatus("loading");
        try {
            const { data } = await axios.delete(`/api/v0/admin/${admin.id}`);
            if (data.success) {
                toast.success("Admin deleted successfully");
                onSuccess();
                onClose();
            } else toast.error(data.message || "Failed to delete admin");
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || "Unexpected error");
        } finally {
            setStatus("idle");
        }
    };

    return (
        <ModalWrapper title={currentMode === "add" ? "Add Admin" : currentMode === "edit" ? "Edit Admin" : currentMode === "delete" ? "Delete Admin" : "Admin Details"} onClose={onClose}>
            {currentMode === "delete" ? (
                <>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                        Type <b>delete</b> below to confirm deletion.
                    </p>
                    <input
                        type="text"
                        value={deleteConfirm}
                        onChange={(e) => setDeleteConfirm(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                    />
                    <div className="flex justify-end gap-2">
                        <Button onClick={() => setCurrentMode("view")} className="border border-gray-400 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700">
                            Cancel
                        </Button>
                        <Button onClick={handleDelete} className={buttonClass("delete")} disabled={status === "loading"}>
                            {status === "loading" ? "Deleting..." : "Confirm Delete"}
                        </Button>
                    </div>
                </>
            ) : (
                <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                    {/* Loaction Details Section */}

                    <fieldset className="border rounded-lg p-4 dark:border-gray-600">
                        <legend className="px-2 text-sm font-semibold text-gray-700 dark:text-gray-200">Location Details</legend>

                        <div className="grid md:grid-cols-2 gap-4">
                            <SearchableDropdown
                                label="State"
                                options={location.states}
                                onChange={(obj) => setSelectedFilters((prev) => ({ state: obj, district: null, constituency: null }))}
                                value={selectedFilters.state?.name || ""}
                            />
                            <SearchableDropdown
                                label="District"
                                options={selectedFilters.state ? memoizedDistricts : []}
                                onChange={(obj) => setSelectedFilters((prev) => ({ ...prev, district: obj, constituency: null }))}
                                value={selectedFilters.district?.name || ""}
                            />
                            <SearchableDropdown
                                label="Constituency"
                                options={selectedFilters.district ? memoizedConstituencies : []}
                                onChange={(obj) => setSelectedFilters((prev) => ({ ...prev, constituency: obj }))}
                                value={selectedFilters.constituency?.name || ""}
                            />
                        </div>
                    </fieldset>

                    {/* Admin Details Section */}
                    <fieldset className="border rounded-lg p-4 dark:border-gray-600">
                        <legend className="px-2 text-sm font-semibold text-gray-700 dark:text-gray-200">Admin Details</legend>

                        <div className="grid md:grid-cols-2 gap-4">
                            <TextInput label="Name" value={formData.name} onChange={(val) => handleChange("name", val)} disabled={currentMode === "view"} required />
                            <TextInput label="Phone" value={formData.phone} onChange={(val) => handleChange("phone", val)} disabled={currentMode === "view"} required />
                            <TextInput label="Email" type="email" value={formData.email} onChange={(val) => handleChange("email", val)} disabled={currentMode === "view"} required />
                            <TextInput
                                label="Password"
                                type="password"
                                value={formData.password}
                                onChange={(val) => handleChange("password", val)}
                                placeholder={currentMode === "edit" ? "Leave blank to keep current" : ""}
                                disabled={currentMode === "view"}
                                required
                            />
                        </div>
                    </fieldset>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-2 mt-4">
                        {currentMode === "add" || currentMode === "edit" ? (
                            <>
                                <Button
                                    type="submit"
                                    disabled
                                    className={buttonClass()}
                                    //  disabled={status === "loading"}
                                >
                                    {status === "loading" ? (currentMode === "add" ? "Adding..." : "Saving...") : currentMode === "add" ? "Add Admin" : "Save Changes"}
                                </Button>
                                {currentMode === "edit" && (
                                    <Button
                                        type="button"
                                        disabled
                                        onClick={() => setCurrentMode("view")}
                                        className="border border-gray-400 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </>
                        ) : currentMode === "view" ? (
                            <>
                                <Button type="button" disabled onClick={() => setCurrentMode("edit")} className="bg-blue-600 text-white hover:bg-blue-700">
                                    Edit
                                </Button>
                                <Button type="button" disabled onClick={() => setCurrentMode("delete")} className="bg-red-600 text-white hover:bg-red-700">
                                    Delete
                                </Button>
                            </>
                        ) : null}
                    </div>
                </form>
            )}
        </ModalWrapper>
    );
};

export default AdminFormModal;
