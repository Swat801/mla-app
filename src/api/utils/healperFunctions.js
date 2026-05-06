export const formatDate = (datetime) =>
    new Date(datetime).toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour12: false,
        timeZone: "Asia/Kolkata",
    });

// Format date for input field (yyyy-MM-dd)
export const formatDateForInput = (dateString) => {
    if (!dateString) return "";

    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "";

        return date.toISOString().split("T")[0];
    } catch (error) {
        console.error("Error formatting date:", error);
        return "";
    }
};

// Format time for input field (HH:mm)
export const formatTimeForInput = (timeString) => {
    if (!timeString) return "";

    try {
        // Handle both "HH:mm:ss" and "HH:mm" formats
        const timeParts = timeString.split(":");
        if (timeParts.length >= 2) {
            return `${timeParts[0].padStart(2, "0")}:${timeParts[1].padStart(2, "0")}`;
        }
        return "";
    } catch (error) {
        console.error("Error formatting time:", error);
        return "";
    }
};

export const getEventDetails = (event) => {
    if (!event) return [];
    return [
        ["Event Starts at", event.start_time],
        ["Event Ends at", event.end_time],
        ["Venue", event.location],
        ["Booth Number", event.booth_number],
        ["Booth Name", event.booth_name],
        ["Shaktikendra", event.shaktikendra],
        ["Mandal", event.mandal],
        ["Vidhan Sabha", event.constituency_name],
        ["Event Coordinator", event.contact_name],
        ["Coordinator Phone", event.contact_phone],
        ["Created By", [event.created_by_first_name, event.created_by_last_name].filter(Boolean).join(" ")],
        ["Created At", formatDate(event.created_at)],
        ["Updated By", [event.updated_by_first_name, event.updated_by_last_name].filter(Boolean).join(" ")],
        ["Updated At", formatDate(event.updated_at)],
    ];
};

export const getComplaintDetails = (complaint) => {
    if (!complaint) return [];
    return [
        ["Complaint Title", complaint.title],
        ["Category", complaint.category_name],
        ["Complainant", complaint.complainant_name],
        ["Status", complaint.status_code],
        ["Description", complaint.description],
        ["Registered At", complaint.issue_at],
        ["Resolved At", complaint.resolved_at],
        ["Registered By", complaint.registered_by_name],
        ["Updated At", complaint.updated_at],
    ];
};
