import axiosClient from "../config/axiosClient";
import type { ApiResponse, Sesion, SpringPage } from "../types";

export const getSesiones = async (page = 0, size = 10): Promise<SpringPage<Sesion>> => {
    const response = await axiosClient.get<ApiResponse<SpringPage<Sesion>>>(`/sesion?page=${page}&size=${size}`);
    return response.data.data;
};

export const getSesionesPorUsuario = async (userId: number, page = 0, size = 10): Promise<SpringPage<Sesion>> => {
    const response = await axiosClient.get<ApiResponse<SpringPage<Sesion>>>(`/sesion/usuario/${userId}?page=${page}&size=${size}`);
    return response.data.data;
};

export const iniciarSesion = async (data: { estacionId: number; conectorId: number; usuarioId: number }): Promise<Sesion> => {
    const response = await axiosClient.post<ApiResponse<Sesion>>("/sesion/iniciar", data);
    return response.data.data;
};

export const finalizarSesion = async (data: { sesionId: number; horaFin?: string }): Promise<Sesion> => {
    const response = await axiosClient.put<ApiResponse<Sesion>>("/sesion/finalizar", data);
    return response.data.data;
};
