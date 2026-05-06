export const complaintKeys = {
    all: ["complaints"],
    lists: () => [...complaintKeys.all, "list"],
    list: (filters) => [...complaintKeys.all, { filters }],
    listWithPage: (page, filters) => [...complaintKeys.lists(), { page, filters }],
    details: () => [...complaintKeys.all, "detail"],
    detail: (id) => [...complaintKeys.details(), id],
};
