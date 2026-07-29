import axiosClient from "../config/axiosClient";
import type { ApiResponse, SpringPage, UsuarioResponse } from "../types";

export const getUsuarios = async (page = 0, size = 10): Promise<SpringPage<UsuarioResponse>> => {
    const response = await axiosClient.get<ApiResponse<SpringPage<UsuarioResponse>>>(`/usuario?page=${page}&size=${size}`);
    return response.data.data;
};

export const getUsuarioById = async (id: number): Promise<UsuarioResponse> => {
    const response = await axiosClient.get<ApiResponse<UsuarioResponse>>(`/usuario/${id}`);
    return response.data.data;
};
