import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { FileSpreadsheet, CheckCircle, Loader2, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

import { useAppContext } from "@/hooks/UseAppContext.jsx";
import SearchableDropdown from "@/components/ui/SearchableDropdown.jsx";

const entityMap = {
    District: "districts",
    State: "states",
    Constituency: "constituencies",
};

const BulkUploadBooths = () => {
    const [uploading, setUploading] = useState(false);
    const [availableSheets, setAvailableSheets] = useState([]);
    const [selectedFileName, setSelectedFileName] = useState("");
    const [submitAttempted, setSubmitAttempted] = useState(false);

    const { location, setLocation, axios } = useAppContext();

    const [selectedFilters, setSelectedFilters] = useState({
        state: null,
        district: null,
        constituency: null,
    });

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            file: null,
            sheetName: "",
        },
    });

    const memoizedDistricts = useMemo(() => {
        if (location.districts?.length > 0 && selectedFilters.state) {
            return location.districts.filter((district) => district.state_id === selectedFilters.state.id);
        }
        return [];
    }, [location.districts, selectedFilters.state]);

    const memoizedConstituencies = useMemo(() => {
        if (location.constituencies?.length > 0 && selectedFilters.district) {
            return location.constituencies.filter((c) => c.district_id === selectedFilters.district.id);
        }
        return [];
    }, [location.constituencies, selectedFilters.district]);

    // Enhanced file change handler with sheet extraction
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        setAvailableSheets([]);
        setSelectedFileName("");
        setValue("sheetName", "");

        if (!file) return;

        const allowedExtensions = [".xls", ".xlsx", ".ods"];
        const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

        if (!allowedExtensions.includes(fileExtension)) {
            toast.error("Please select a valid Excel file (.xls, .xlsx, .ods)");
            e.target.value = null;
            return;
        }

        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data, { type: "array" });
            const sheets = workbook.SheetNames;

            if (sheets.length === 0) {
                toast.error("No sheets found in the Excel file.");
                return;
            }

            setAvailableSheets(sheets);
            setSelectedFileName(file.name);
            setValue("file", file);

            if (sheets.length === 1) {
                setValue("sheetName", sheets[0]);
            }
        } catch (error) {
            toast.error("Failed to read the Excel file. Please try again.");
            e.target.value = null;
        }
    };

    // Enhanced bulk upload with sheet name
    const handleFileUpload = async (formData) => {
        setSubmitAttempted(true);

        const selectedConstituency = selectedFilters.constituency?.id;
        const file = formData.file;
        const sheetName = formData.sheetName;

        if (!selectedConstituency || !file || !sheetName) {
            return;
        }

        setUploading(true);
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);
        uploadFormData.append("constituency_id", selectedConstituency);
        uploadFormData.append("sheetName", sheetName);

        try {
            const { data } = await axios.post("/api/v0/booth/upload-booths", uploadFormData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (data.status === "success") {
                toast.success(data.message || "Booths uploaded successfully!");
                resetForm();
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.data?.message || "Failed to upload booths";
            toast.error(errorMessage);
        } finally {
            setUploading(false);
        }
    };

    // Reset form completely
    const resetForm = () => {
        reset();
        setSelectedFilters({
            state: null,
            district: null,
            constituency: null,
        });
        setAvailableSheets([]);
        setSelectedFileName("");
        setSubmitAttempted(false);

        // Reset file input
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = "";
    };

    // Watch form values
    const watchedFile = watch("file");
    const watchedSheetName = watch("sheetName");

    // Helper function to determine if a field should show error state
    const shouldShowError = (field) => {
        if (!submitAttempted) return false;

        switch (field) {
            case "constituency":
                return !selectedFilters.constituency?.id;
            case "file":
                return !watchedFile;
            case "sheetName":
                return !watchedSheetName;
            default:
                return false;
        }
    };

    return (
        <div className="flex flex-col gap-10 p-6 rounded-xl shadow-lg bg-white dark:bg-black/20 border border-gray-200 dark:border-gray-700">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Bulk Upload Booths</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* State Selector */}
                <SearchableDropdown
                    required
                    label="State"
                    placeholder="Select State"
                    options={location.states || []}
                    value={selectedFilters.state?.name || ""}
                    onChange={(obj) => {
                        setSelectedFilters((prev) => ({ state: obj, district: null, constituency: null }));
                        setSubmitAttempted(false);
                    }}
                    disabled={!location.states?.length}
                />

                {/* District Selector */}
                <SearchableDropdown
                    required
                    label="District"
                    placeholder={!selectedFilters.state ? "Select state first" : "Select District"}
                    options={memoizedDistricts}
                    value={selectedFilters.district?.name || ""}
                    onChange={(obj) => {
                        setSelectedFilters((prev) => ({ ...prev, district: obj, constituency: null }));
                        setSubmitAttempted(false);
                    }}
                    disabled={!selectedFilters.state}
                />

                {/* Constituency Selector */}
                <SearchableDropdown
                    required
                    label="Constituency"
                    placeholder={!selectedFilters.district ? "Select district first" : "Select Constituency"}
                    options={memoizedConstituencies}
                    value={selectedFilters.constituency?.name || ""}
                    onChange={(obj) => {
                        setSelectedFilters((prev) => ({ ...prev, constituency: obj }));
                        setSubmitAttempted(false);
                    }}
                    disabled={!selectedFilters.district}
                    error={shouldShowError("constituency") ? "Please select a constituency" : ""}
                />
            </div>

            {/* Enhanced File Upload Form */}
            <form onSubmit={handleSubmit(handleFileUpload)} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* File Upload Section */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Upload Excel File
                            {<span className="text-red-500 ml-1">*</span>}
                        </label>

                        <div>
                            <input type="file" accept=".xls,.xlsx,.ods" onChange={handleFileChange} className="hidden" id="excel-file" />
                            <label
                                htmlFor="excel-file"
                                className={`flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200 ${
                                    shouldShowError("file")
                                        ? "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20"
                                        : "border-gray-300 dark:border-zinc-600 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-800/80"
                                }`}
                            >
                                <FileSpreadsheet className={`w-8 h-8 mx-auto mb-2 ${shouldShowError("file") ? "text-red-500" : "text-green-500"}`} />
                                <span className={`text-xs mt-1 ${shouldShowError("file") ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}>
                                    {selectedFileName || "Choose Excel File"}
                                </span>
                                <span className={`text-xs mt-1 ${shouldShowError("file") ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}>
                                    .xls, .xlsx, .ods files accepted
                                </span>
                            </label>
                        </div>

                        {/* Selected File Info */}
                        {selectedFileName && (
                            <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                <div className="flex items-center gap-2 text-sm text-green-800 dark:text-green-300">
                                    <CheckCircle className="w-5 h-5" />
                                    <span>File selected: {selectedFileName}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sheet Selection Section */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Select Sheet
                            {<span className="text-red-500 ml-1">*</span>}
                        </label>

                        {availableSheets.length > 0 ? (
                            <div className="relative">
                                <select
                                    {...register("sheetName", { required: "Please select a sheet" })}
                                    className={`w-full border rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                                        shouldShowError("sheetName")
                                            ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                                            : "border-gray-300 dark:border-zinc-600 focus:ring-blue-500 focus:border-blue-500"
                                    }`}
                                >
                                    <option value="">Select a sheet...</option>
                                    {availableSheets.map((sheet, index) => (
                                        <option key={index} value={sheet}>
                                            {sheet}
                                        </option>
                                    ))}
                                </select>
                                {errors.sheetName && <p className="text-red-500 text-sm font-medium mt-1">{errors.sheetName.message}</p>}
                            </div>
                        ) : (
                            <div
                                className={`p-6 border-2 border-dashed rounded-lg text-center transition-colors duration-200 ${
                                    shouldShowError("file") ? "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20" : "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-zinc-800"
                                }`}
                            >
                                <FileSpreadsheet className={`w-6 h-6 mx-auto mb-2 ${shouldShowError("file") ? "text-red-400" : "text-gray-400"}`} />
                                <p className={`text-sm ${shouldShowError("file") ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}>
                                    Upload an Excel file to see available sheets
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={uploading}
                        className={`
                            flex items-center gap-3 px-8 py-3 rounded-xl font-semibold text-white 
                            shadow-lg transition-all duration-300 min-w-[160px] justify-center
                            ${
                                uploading
                                    ? "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
                                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transform hover:scale-105"
                            }
                        `}
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Uploading...</span>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-5 h-5" />
                                <span>Upload Booths</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BulkUploadBooths;
