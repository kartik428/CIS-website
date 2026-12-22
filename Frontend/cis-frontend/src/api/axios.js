import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
        "x-client-type": "user",
    },
});

// Attach customer token automatically
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("userToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default API;