import axiosClient from "../config/axiosClient";
import type { ApiResponse, Estacion, SpringPage } from "../types";

export const getEstaciones = async (page = 0, size = 10): Promise<SpringPage<Estacion>> => {
    const response = await axiosClient.get<ApiResponse<SpringPage<Estacion>>>(`/estacion?page=${page}&size=${size}`);
    return response.data.data;
};

export const getEstacionById = async (id: number): Promise<Estacion> => {
    const response = await axiosClient.get<ApiResponse<Estacion>>(`/estacion/${id}`);
    return response.data.data;
};

export const createEstacion = async (data: { nombre: string; ubicacion?: { x: number; y: number } }): Promise<Estacion> => {
    const payload = {
        nombre: data.nombre,
        ubicacion: data.ubicacion || { x: -79.8862, y: 2.1962 }
    };
    const response = await axiosClient.post<ApiResponse<Estacion>>("/estacion", payload);
    return response.data.data;
};

export const updateEstacion = async (data: { estacionId: number; nombre: string; ubicacion?: { x: number; y: number } }): Promise<Estacion> => {
    const response = await axiosClient.put<ApiResponse<Estacion>>("/estacion", data);
    return response.data.data;
};

export const asociarConectoresEstacion = async (estacionId: number, conectoresIds: number[]): Promise<Estacion> => {
    const response = await axiosClient.put<ApiResponse<Estacion>>(`/estacion/${estacionId}/conectores`, conectoresIds);
    return response.data.data;
};

export const deleteEstacion = async (id: number): Promise<void> => {
    await axiosClient.delete(`/estacion/${id}`);
};
