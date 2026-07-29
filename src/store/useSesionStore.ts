import { create } from "zustand";
import type { Sesion } from "../types";
import { getSesiones, getSesionesPorUsuario } from "../services/sesionService";

interface SesionState {
    sesiones: Sesion[];
    loading: boolean;
    error: string | null;
    fetchSesiones: () => Promise<void>;
    fetchSesionesPorUsuario: (userId: number) => Promise<void>;
}

export const useSesionStore = create<SesionState>((set) => ({
    sesiones: [],
    loading: false,
    error: null,
    fetchSesiones: async () => {
        set({ loading: true, error: null });
        try {
            const data = await getSesiones();
            set({ sesiones: data?.content || [], loading: false });
        } catch (err: any) {
            set({
                error: err.response?.data?.error || "Error al cargar sesiones",
                loading: false,
            });
        }
    },
    fetchSesionesPorUsuario: async (userId: number) => {
        set({ loading: true, error: null });
        try {
            const data = await getSesionesPorUsuario(userId);
            set({ sesiones: data?.content || [], loading: false });
        } catch (err: any) {
            set({
                error:
                    err.response?.data?.error || "Error al cargar mis sesiones",
                loading: false,
            });
        }
    },
}));
