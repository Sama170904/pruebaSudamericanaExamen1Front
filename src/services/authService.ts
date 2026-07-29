import axiosClient from "../config/axiosClient";
import type { AuthResponse, LoginRequest } from "../types";

export const loginUser = async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>("/auth/login", credentials);
    return response.data;
};
