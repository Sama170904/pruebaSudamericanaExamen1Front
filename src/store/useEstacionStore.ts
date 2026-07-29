import { create } from "zustand";
import type { Estacion } from "../types";
import { getEstaciones } from "../services/estacionService";

interface EstacionState {
    estaciones: Estacion[];
    loading: boolean;
    error: string | null;
    fetchEstaciones: () => Promise<void>;
}

export const useEstacionStore = create<EstacionState>((set) => ({
    estaciones: [],
    loading: false,
    error: null,
    fetchEstaciones: async () => {
        set({ loading: true, error: null });
        try {
            const data = await getEstaciones();
            set({ estaciones: data?.content || [], loading: false });
        } catch (err: any) {
            set({ error: err.response?.data?.error || "Error al cargar estaciones", loading: false });
        }
    },
}));
