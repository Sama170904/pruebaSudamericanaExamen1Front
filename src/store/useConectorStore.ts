import { create } from "zustand";
import type { Conector } from "../types";
import { getConectores } from "../services/conectorService";

interface ConectorState {
    conectores: Conector[];
    loading: boolean;
    error: string | null;
    fetchConectores: () => Promise<void>;
}

export const useConectorStore = create<ConectorState>((set) => ({
    conectores: [],
    loading: false,
    error: null,
    fetchConectores: async () => {
        set({ loading: true, error: null });
        try {
            const data = await getConectores();
            set({ conectores: data?.content || [], loading: false });
        } catch (err: any) {
            set({ error: err.response?.data?.error || "Error al cargar conectores", loading: false });
        }
    },
}));
