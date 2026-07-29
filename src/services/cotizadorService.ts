import axiosClient from "../config/axiosClient";
import type { ApiResponse, Cotizacion } from "../types";

export const cotizarCarga = async (conectorId: number, kwh: number): Promise<Cotizacion> => {
    const response = await axiosClient.get<ApiResponse<Cotizacion>>(`/cotizador/conector/${conectorId}?kwh=${kwh}`);
    return response.data.data;
};
