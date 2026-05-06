import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import { useAppContext } from "@/hooks/UseAppContext.jsx";
import { MotionFormSection } from "@/components/forms/FormFieldSetVarients";
import SearchableDropdown from "@/components/ui/SearchableDropdown.jsx";
import { AdvanceTextInput } from "@/components/ui/Input.jsx";
import { Button } from "@/components/ui/Button.jsx";

import { adminRegisterSchema } from "@/schema/adminRegisterSchema.js";
import { itemVariants } from "@/api/utils/constants";

const AddAdmin = () => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        control,
    } = useForm({
        resolver: zodResolver(adminRegisterSchema),
        defaultValues: {
            email: "",
            firstName: "",
            lastName: "",
            password: "",
            phone: "",
        },
        mode: "onChange",
    });

    const { axios, location } = useAppContext();

    const [selectedFilters, setSelectedFilters] = useState({
        state: null,
        district: null,
        constituency: null,
    });

    const memoizedDistricts = useMemo(() => {
        if (!location.districts || !selectedFilters.state) return [];
        return location.districts.filter((d) => d.state_id === selectedFilters.state.id);
    }, [location.districts, selectedFilters.state]);

    const memoizedConstituencies = useMemo(() => {
        if (!location.constituencies || !selectedFilters.district) return [];
        return location.constituencies.filter((c) => c.district_id === selectedFilters.district.id);
    }, [location.constituencies, selectedFilters.district]);

    const handleStateChange = (state) => {
        setSelectedFilters({ state, district: null, constituency: null });
    };
    const handleDistrictChange = (district) => {
        setSelectedFilters((p) => ({ ...p, district, constituency: null }));
    };
    const handleConstituencyChange = (constituency) => {
        setSelectedFilters((p) => ({ ...p, constituency }));
    };

    // Form Submission Handler
    const onSubmit = async (data) => {
        if (!selectedFilters.constituency) {
            toast.error("Please select a constituency before proceeding.");
            return;
        }

        try {
            const { firstName: fname, lastName: lname, ...rest } = data;
            const payload = { fname, lname, ...rest, constituency_id: selectedFilters.constituency.id };
            const { data: response } = await axios.post("/api/v0/auth/admin/", payload);

            if (response.status === "success") {
                toast.success("Admin added successfully!");

                // Reset form fields
                ["firstName", "lastName", "email", "phone", "password"].forEach((field) => setValue(field, ""));
                setSelectedFilters({ state: null, district: null, constituency: null });
            } else {
                toast.error(response.message || "Failed to add admin. Please try again.");
            }
        } catch (error) {
            const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to add admin. Please try again.";
            toast.error(msg);
        }
    };

    return (
        <motion.form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} initial="hidden" animate="visible">
            <div className="flex flex-col">
                <p className="text-3xl font-bold text-gt dark:text-wt">Add Admin</p>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Create a Admin for a constituency</p>
            </div>

            {/* Location Section */}
            <MotionFormSection title="Location Details" description="Please select State, District and Constituency for which you want to create Admin" variants={itemVariants}>
                <SearchableDropdown
                    label="State"
                    options={location.states}
                    onChange={handleStateChange}
                    value={selectedFilters.state?.name || ""}
                    disabled={isSubmitting}
                    error={!selectedFilters.state && errors.firstName ? "State is required" : null}
                />

                <SearchableDropdown
                    label="District"
                    options={memoizedDistricts}
                    onChange={handleDistrictChange}
                    value={selectedFilters.district?.name || ""}
                    disabled={!selectedFilters.state || isSubmitting}
                />

                <SearchableDropdown
                    label="Constituency"
                    options={memoizedConstituencies}
                    onChange={handleConstituencyChange}
                    value={selectedFilters.constituency?.name || ""}
                    disabled={!selectedFilters.district || isSubmitting}
                    error={!selectedFilters.constituency && errors.firstName ? "Constituency is required" : null}
                />
            </MotionFormSection>

            {/* Admin Details Section */}
            <MotionFormSection title="Admin Details" description="Fill the Admin Information" variants={itemVariants}>
                <AdvanceTextInput label="First Name" {...register("firstName")} error={errors.firstName?.message} required disabled={isSubmitting} />
                <AdvanceTextInput label="Last Name" {...register("lastName")} error={errors.lastName?.message} required disabled={isSubmitting} />
                <AdvanceTextInput label="Email" type="email" {...register("email")} error={errors.email?.message} required disabled={isSubmitting} />
                <AdvanceTextInput label="Phone" {...register("phone")} error={errors.phone?.message} required disabled={isSubmitting} />
                <AdvanceTextInput label="Password" type="password" {...register("password")} error={errors.password?.message} required disabled={isSubmitting} />
            </MotionFormSection>

            {/* Submit Button */}
            <motion.div className="flex justify-end" variants={itemVariants}>
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className={`min-w-32 ${isSubmitting ? "bg-gray-400 cursor-not-allowed" : "bg-amber-600 hover:bg-amber-500"} text-white transition-colors`}
                    whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                    whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                >
                    <AnimatePresence mode="wait">
                        {isSubmitting ? (
                            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                                />
                                Adding Admin...
                            </motion.div>
                        ) : (
                            <motion.span key="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                Add Admin
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Button>
            </motion.div>
        </motion.form>
    );
};

export default AddAdmin;
