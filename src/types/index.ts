// Interfaces y Tipos del sistema de Red de Estaciones de Carga EV

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token?: string;
    accessToken?: string;
    token?: string;
    refresh_token?: string;
    refreshToken?: string;
}

export interface ApiResponse<T> {
    timestamp: string;
    status: number;
    message: string;
    data: T;
}

export interface PointLocation {
    x?: number;
    y?: number;
}

export interface Estacion {
    estacionId: number;
    nombre: string;
    estado: 'ACTIVO' | 'INACTIVO';
    ubicacion?: PointLocation;
    conectores?: Conector[];
}

export interface Conector {
    conectorId: number;
    tipo: string;
    potencia: number;
    tarifa: number;
    disponible: boolean;
}

export interface UsuarioResponse {
    userId: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: 'ADMINISTRADOR' | 'OPERADOR' | 'USUARIO';
}

export interface Sesion {
    sesionId: number;
    horaInicio: string;
    horaFin?: string;
    consumoEnergia: number;
    costo: number;
    estado: 'ACTIVO' | 'INACTIVO';
    estacion?: Estacion;
    conector?: Conector;
    usuarioId?: UsuarioResponse;
}

export interface Cotizacion {
    conectorId: number;
    tipoConector: string;
    potenciaKw: number;
    tarifaKwh: number;
    energiaEstimadaKwh: number;
    costoEstimadoUSD: number;
}

export interface SpringPage<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}
