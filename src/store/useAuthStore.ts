import { create } from "zustand";

export interface UsuarioLogueado {
    userId: number | null;
    email: string;
    roles: string | string[];
}

// Decodificación segura de JWT Base64URL
const decodificarToken = (token: string | null): UsuarioLogueado | null => {
    if (!token || typeof token !== "string" || !token.includes(".")) return null;
    try {
        const parts = token.split(".");
        if (parts.length < 2) return null;
        let base64Url = parts[1];
        let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4) {
            base64 += "=";
        }
        const payloadJson = JSON.parse(atob(base64));

        return {
            userId: payloadJson.userId || payloadJson.user_id || payloadJson.id || null,
            email: payloadJson.sub || "",
            roles: payloadJson.roles || payloadJson.role || "",
        };
    } catch (error) {
        console.warn("Token invalido o expirado en localStorage, limpiando estado...", error);
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        return null;
    }
};

interface AuthState {
    token: string | null;
    refreshToken: string | null;
    usuario: UsuarioLogueado | null;
    isAuthenticated: boolean;
    loginSuccess: (accessToken: string, refreshToken: string) => void;
    logout: () => void;
}

const tokenInicial = localStorage.getItem("token") || null;
const usuarioInicial = decodificarToken(tokenInicial);
const refreshTokenInicial = usuarioInicial ? (localStorage.getItem("refreshToken") || null) : null;

export const useAuthStore = create<AuthState>((set) => ({
    token: usuarioInicial ? tokenInicial : null,
    refreshToken: refreshTokenInicial,
    usuario: usuarioInicial,
    isAuthenticated: !!usuarioInicial,

    loginSuccess: (accessToken: string, refreshToken: string) => {
        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", refreshToken);

        set({
            token: accessToken,
            refreshToken: refreshToken,
            usuario: decodificarToken(accessToken),
            isAuthenticated: true,
        });
    },

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");

        set({
            token: null,
            refreshToken: null,
            usuario: null,
            isAuthenticated: false,
        });
    },
}));
