let isRefreshing = false;
let failedQueue = [];

export const refreshLogic = {
    isRefreshing: () => isRefreshing,

    setRefreshing: (status) => {
        isRefreshing = status;
    },

    addToWaiting: (promise) => {
        failedQueue.push(promise);
    },

    processWaiting: (token) => {
        failedQueue.forEach((promise) => {
            promise.resolve(token);
        });
        failedQueue = [];
    },

    clearWaiting: (error) => {
        failedQueue.forEach((promise) => {
            promise.reject(error);
        });
        failedQueue = [];
    },
};
