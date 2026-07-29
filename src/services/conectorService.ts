import axiosClient from "../config/axiosClient";
import type { ApiResponse, Conector, SpringPage } from "../types";

export const getConectores = async (page = 0, size = 10): Promise<SpringPage<Conector>> => {
    const response = await axiosClient.get<ApiResponse<SpringPage<Conector>>>(`/conector?page=${page}&size=${size}`);
    return response.data.data;
};

export const getConectoresDisponiblesPorEstacion = async (estacionId: number): Promise<Conector[]> => {
    const response = await axiosClient.get<ApiResponse<Conector[]>>(`/conector/estacion/${estacionId}/disponibles`);
    return response.data.data;
};

export const createConector = async (data: { tipo: string; potencia: number; tarifa: number }): Promise<Conector> => {
    const response = await axiosClient.post<ApiResponse<Conector>>("/conector", data);
    return response.data.data;
};

export const updateConector = async (data: { conectorId: number; tipo?: string; potencia?: number; tarifa?: number }): Promise<Conector> => {
    const response = await axiosClient.put<ApiResponse<Conector>>("/conector", data);
    return response.data.data;
};

export const deleteConector = async (id: number): Promise<void> => {
    await axiosClient.delete(`/conector/${id}`);
};
