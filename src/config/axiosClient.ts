import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";

// Instancia base conectada a la API en Spring Boot
const axiosClient = axios.create({
    baseURL: "http://localhost:8081/api/v1",
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor para inyectar token JWT automáticamente
axiosClient.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        const esRutaPublicaAuth = config.url?.includes("/auth/login") || config.url?.includes("/auth/register");

        if (token && !esRutaPublicaAuth) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosClient;
