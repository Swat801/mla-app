// export const tokenService = {
//     getAccessToken: () => {
//         const token = sessionStorage.getItem("token");
//         return token || null;
//     },

//     setTokens: (access_token) => {
//         sessionStorage.setItem("token", access_token);
//     },

//     clearTokens: () => {
//         sessionStorage.removeItem("token");
//         sessionStorage.removeItem("userProfile");
//     },
// };

export const tokenService = {
    getAccessToken: () => {
        const token = sessionStorage.getItem("accessToken");
        return token || null;
    },

    getRefreshToken: () => {
        const token = sessionStorage.getItem("refreshToken");
        return token || null;
    },

    setAccessToken: (accessToken) => {
        sessionStorage.setItem("accessToken", accessToken);
    },

    setRefreshToken: (refreshToken) => {
        sessionStorage.setItem("refreshToken", refreshToken);
    },

    clearTokens: () => {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("refreshToken");
        sessionStorage.removeItem("userProfile");
    },
};
