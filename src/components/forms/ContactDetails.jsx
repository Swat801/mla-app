import React from "react";
import { motion } from "framer-motion";

import { AdvanceTextInput } from "@/components/ui/Input";
import { MotionFormSection } from "./FormFieldSetVarients";
import { itemVariants } from "@/api/utils/constants";

const ContactDetails = ({ register, errors, isCreating }) => {
    return (
        <MotionFormSection title="Contact Details" description="Enter event co-ordinator details." variants={itemVariants} gridCols="md:grid-cols-2">
            <AdvanceTextInput label="Contact Name" {...register("contact_name")} error={errors.contact_name?.message} disabled={isCreating} />
            <AdvanceTextInput label="Contact Phone" {...register("contact_phone")} error={errors.contact_phone?.message} disabled={isCreating} />
        </MotionFormSection>
    );
};

export default ContactDetails;
