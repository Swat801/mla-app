import { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { EVENT_ENDPOINTS } from "../api/utils/endpoints";
import { useAppContext } from "../hooks/UseAppContext";
import { FormInput, FormDatePicker, FormTextarea } from "./ui/Input";

const EditEvent = () => {
    const { axios } = useAppContext();
    const location = useLocation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const event = location.state?.event;

    const [formData, setFormData] = useState({
        eventName: event?.title || "",
        category: event?.category_name || "",
        location: event?.location || "",
        description: event?.description || "",
        chiefGuest: event?.chief_guest || "",
        startTime: event?.start_time || "",
        endTime: event?.end_time || "",
        eventDate: event?.event_date || "",
        boothNumber: event?.booth_number || "",
        boothName: event?.booth_name || "",
        shaktikendra: event?.shaktikendra || "",
        mandal: event?.mandal || "",
        vidhanSabha: event?.vidhan_sabha || "",
        coordinatorName: event?.contact_name || "",
        coordinatorPhone: event?.contact_phone || "",
        type: event?.type_name || "",
    });

    const originalData = useMemo(() => ({ ...formData }), []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // Determine changed fields
    const getChangedFields = () => {
        const changed = {};
        Object.keys(formData).forEach((key) => {
            if (formData[key] !== originalData[key]) changed[key] = formData[key];
        });
        return changed;
    };

    // Mutation to update event
    const updateEventMutation = useMutation({
        mutationFn: (updatedFields) => axios.put(`${EVENT_ENDPOINTS.EDIT_EVENT}/${event.id}`, updatedFields),
        onMutate: async (updatedFields) => {
            await queryClient.cancelQueries({ queryKey: ["events"] });

            const previousEvents = queryClient.getQueryData({ queryKey: ["events"] });

            queryClient.setQueryData({ queryKey: ["events"] }, (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.map((ev) => (ev.id === event.id ? { ...ev, ...updatedFields } : ev)),
                };
            });

            return { previousEvents };
        },
        onError: (err, variables, context) => {
            toast.error("Failed to update event!");
            queryClient.setQueryData({ queryKey: ["events"] }, context.previousEvents);
        },
        onSuccess: () => {
            toast.success("Event updated successfully!");
            queryClient.invalidateQueries({ queryKey: ["events"], exact: false });
            navigate("/events", { replace: true });
        },
    });

    const handleSave = () => {
        const changedFields = getChangedFields();
        if (Object.keys(changedFields).length === 0) {
            toast("No changes detected!");
            return;
        }

        // Map frontend keys to backend keys
        const payload = {
            ...(changedFields.eventName && { title: changedFields.eventName }),
            ...(changedFields.location && { location: changedFields.location }),
            ...(changedFields.description && { description: changedFields.description }),
            ...(changedFields.chiefGuest && { chief_guest: changedFields.chiefGuest }),
            ...(changedFields.startTime && { start_time: changedFields.startTime }),
            ...(changedFields.endTime && { end_time: changedFields.endTime }),
            ...(changedFields.eventDate && { event_date: changedFields.eventDate }),
            ...(changedFields.boothNumber && { booth_number: changedFields.boothNumber }),
            ...(changedFields.boothName && { booth_name: changedFields.boothName }),
            ...(changedFields.shaktikendra && { shaktikendra: changedFields.shaktikendra }),
            ...(changedFields.mandal && { mandal: changedFields.mandal }),
            ...(changedFields.vidhanSabha && { vidhan_sabha: changedFields.vidhanSabha }),
            ...(changedFields.coordinatorName && { contact_name: changedFields.coordinatorName }),
            ...(changedFields.coordinatorPhone && { contact_phone: changedFields.coordinatorPhone }),
        };

        updateEventMutation.mutate(payload);
    };

    return (
        <div className="flex flex-col gap-6">
            <p className="text-3xl font-bold text-gt dark:text-wt">Edit Event</p>

            <div className="p-6 bg-white dark:bg-black rounded-lg shadow-md space-y-6">
                {/* First Line: Name, Category, Location */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Event Name" name="eventName" value={formData.eventName} onChange={handleChange} />
                    <FormInput label="Event Category" name="category" value={formData.category} disabled />
                    <FormInput label="Event Location" name="location" value={formData.location} onChange={handleChange} />
                </div>

                {/* Second Line: Description */}
                <FormTextarea label="Event Description" name="description" value={formData.description} onChange={handleChange} rows={4} />

                {/* Third Line: Chief Guest, Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Event Chief Guest" name="chiefGuest" value={formData.chiefGuest} onChange={handleChange} />
                    <FormInput label="Event Type" name="type" value={formData.type} disabled />
                </div>

                {/* Fourth Line: Event Date, Start Time, End Time */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormDatePicker label="Event Date" name="eventDate" value={formData.eventDate} onChange={handleChange} />
                    <FormInput label="Event Starts At" name="startTime" value={formData.startTime} onChange={handleChange} />
                    <FormInput label="Event Ends At" name="endTime" value={formData.endTime} onChange={handleChange} />
                </div>

                {/* Fifth Line: Booth info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Booth Number" name="boothNumber" value={formData.boothNumber} onChange={handleChange} />
                    <FormInput label="Booth Name" name="boothName" value={formData.boothName} onChange={handleChange} />
                    <FormInput label="Shaktikendra" name="shaktikendra" value={formData.shaktikendra} onChange={handleChange} />
                </div>

                {/* Sixth Line: Mandal, Vidhan Sabha */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Mandal" name="mandal" value={formData.mandal} onChange={handleChange} />
                    <FormInput label="Vidhan Sabha" name="vidhanSabha" value={formData.vidhanSabha} onChange={handleChange} />
                </div>

                {/* Seventh Line: Coordinator */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Event Coordinator" name="coordinatorName" value={formData.coordinatorName} onChange={handleChange} />
                    <FormInput label="Coordinator Phone" name="coordinatorPhone" value={formData.coordinatorPhone} onChange={handleChange} />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={() => navigate(`/events`, { replace: true })}
                        className="px-6 py-2 rounded-md bg-gray-300 dark:bg-zinc-700 text-gray-800 dark:text-gray-200 hover:bg-gray-400 dark:hover:bg-zinc-600 transition-colors"
                    >
                        Cancel
                    </button>

                    <button onClick={handleSave} className="px-6 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 transition-colors">
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditEvent;
