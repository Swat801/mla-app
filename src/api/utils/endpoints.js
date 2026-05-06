const BASE_URL = import.meta.env.VITE_BACKEND_URL;

export const AUTH_ENDPOINTS = {
    LOGIN: `/api/v0/auth/super-admin/login`,
    REFRESH: `/api/v0/auth/refresh-token`,
};

export const ADMIN_ENDPOINTS = {
    FETCH_ALL_ADMINS: `api/v0/principal/all_principal`,
};

export const COMPLAINT_ENDPOINTS = {
    FETCH_COMPLAINTS: `/api/v0/complaint`,
};

export const EVENT_ENDPOINTS = {
    FETCH_EVENTS: `/api/v0/event`,
    UPDATE_EVENT: `/api/v0/event`,
    DELETE_EVENT: `/api/v0/event`,
    CREATE_EVENT: `/api/v0/event/create`,
};

export const LOCATION_ENDPOINTS = {
    // States
    STATES: `/api/v0/location/states`,
    ADD_STATE: `/api/v0/location/states`,
    EDIT_STATE: `/api/v0/location/states`,
    DELETE_STATE: `/api/v0/location/states`,

    // Districts
    DISTRICS: `/api/v0/location/districts`,
    ADD_DISTRICT: `/api/v0/location/districts`,
    EDIT_DISTRICT: `/api/v0/location/districts`,
    DELETE_DISTRICT: `/api/v0/location/districts`,

    // Constitunecies
    CONSTITUENCIES: `/api/v0/location/constituencies`,
    ADD_CONSTITUENCY: `/api/v0/location/constituencies`,
    EDIT_CONSTITUENCY: `/api/v0/location/constituencies`,
    DELETE_CONSTITUENCY: `/api/v0/location/constituencies`,
};

export const BOOTH_ENDPOINTS = {
    FETCH_BOOTHS: "/api/v0/location/constituencies/booths",
};

export const CATEGORIES_ENDPOINTS = {
    FETCH_CATEGORIES: `/api/v0/categories`,
};
