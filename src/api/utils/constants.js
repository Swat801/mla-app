export const fileExtensionPatterns = {
    image: /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i,
    video: /\.(mp4|avi|mov|mkv|webm)$/i,
    pdf: /\.pdf$/i,
};

export const regex = {
    phoneRegex: /^[6-9]\d{9}$/,
    timeRegex: /^([0-1]\d|2[0-3]):([0-5]\d)$/,
};

// Modules in DB
export const categoryModules = {
    complaint: 1,
    event: 2,
    work: 3,
};

// Event Module Constants
export const types = [
    { id: 1, name: "Public" },
    { id: 2, name: "Private" },
];

export const availableScheduledOptions = [
    { id: 1, name: "Yes", value: true },
    { id: 2, name: "No", value: false },
];

// Complaint Module Constants
export const complaintStatus = [
    { id: 1, name: "registered" },
    { id: 2, name: "in-process" },
    { id: 3, name: "completed" },
];

export const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
};
