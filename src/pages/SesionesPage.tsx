import React, { useEffect, useState } from "react";
import { useSesionStore } from "../store/useSesionStore";
import { useEstacionStore } from "../store/useEstacionStore";
import { getConectoresDisponiblesPorEstacion } from "../services/conectorService";
import { iniciarSesion, finalizarSesion } from "../services/sesionService";
import { useAuthStore } from "../store/useAuthStore";
import type { Conector } from "../types";

export const SesionesPage = () => {
    const { sesiones, loading, error, fetchSesiones, fetchSesionesPorUsuario } = useSesionStore();
    const { estaciones, fetchEstaciones } = useEstacionStore();
    const usuario = useAuthStore((state) => state.usuario);

    const [estacionId, setEstacionId] = useState<number | "">("");
    const [conectorId, setConectorId] = useState<number | "">("");
    const [conectoresDisponibles, setConectoresDisponibles] = useState<Conector[]>([]);

    const [submitting, setSubmitting] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    const roleStr = Array.isArray(usuario?.roles) ? usuario?.roles.join(", ") : usuario?.roles || "";
    const esAdminOrOp = roleStr.includes("ADMINISTRADOR") || roleStr.includes("OPERADOR");

    useEffect(() => {
        fetchEstaciones();
        if (esAdminOrOp) {
            fetchSesiones();
        } else if (usuario?.userId) {
            fetchSesionesPorUsuario(usuario.userId);
        }
    }, [fetchEstaciones, fetchSesiones, fetchSesionesPorUsuario, esAdminOrOp, usuario?.userId]);

    // Al seleccionar una estación, cargamos los conectores disponibles en tiempo real
    const handleEstacionChange = async (idEst: number) => {
        setEstacionId(idEst);
        setConectorId("");
        if (!idEst) {
            setConectoresDisponibles([]);
            return;
        }
        try {
            const list = await getConectoresDisponiblesPorEstacion(idEst);
            setConectoresDisponibles(list || []);
        } catch (err) {
            console.error("Error al cargar conectores disponibles", err);
        }
    };

    const handleIniciar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!estacionId || !conectorId || !usuario?.userId) return;
        setSubmitting(true);
        setMsg(null);
        try {
            await iniciarSesion({
                estacionId: Number(estacionId),
                conectorId: Number(conectorId),
                usuarioId: usuario.userId,
            });
            setMsg("¡Sesión de carga iniciada correctamente!");
            setEstacionId("");
            setConectorId("");
            setConectoresDisponibles([]);
            if (esAdminOrOp) fetchSesiones();
            else fetchSesionesPorUsuario(usuario.userId);
        } catch (err: any) {
            setMsg(err.response?.data?.error || "Error al iniciar sesión de carga");
        } finally {
            setSubmitting(false);
        }
    };

    const handleFinalizar = async (sesionId: number) => {
        if (!confirm("¿Deseas finalizar esta sesión de carga?")) return;
        try {
            await finalizarSesion({ sesionId });
            alert("Sesión finalizada. El conector fue liberado.");
            if (esAdminOrOp) fetchSesiones();
            else if (usuario?.userId) fetchSesionesPorUsuario(usuario.userId);
        } catch (err: any) {
            alert(err.response?.data?.error || "Error al finalizar la sesión");
        }
    };

    return (
        <div className="container">
            <h2 className="mb-4">Gestión de Sesiones de Carga</h2>

            {msg && <div className="alert alert-info p-2">{msg}</div>}
            {error && <div className="alert alert-danger p-2">{error}</div>}

            {/* Formulario de Inicio de Carga */}
            <div className="card p-3 mb-4">
                <h5>Iniciar Nueva Sesión de Carga</h5>
                <form onSubmit={handleIniciar} className="row g-3 mt-1">
                    <div className="col-md-5">
                        <label className="form-label small">1. Selecciona una Estación</label>
                        <select
                            className="form-select"
                            value={estacionId}
                            onChange={(e) => handleEstacionChange(Number(e.target.value))}
                            required
                        >
                            <option value="">-- Elige una estación --</option>
                            {estaciones.map((e) => (
                                <option key={e.estacionId} value={e.estacionId}>
                                    {e.nombre} (ID #{e.estacionId})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-5">
                        <label className="form-label small">2. Conector Disponible en Tiempo Real</label>
                        <select
                            className="form-select"
                            value={conectorId}
                            onChange={(e) => setConectorId(Number(e.target.value))}
                            disabled={!estacionId || conectoresDisponibles.length === 0}
                            required
                        >
                            <option value="">
                                {!estacionId
                                    ? "-- Selecciona estación primero --"
                                    : conectoresDisponibles.length === 0
                                    ? "-- No hay conectores disponibles --"
                                    : "-- Elige un conector disponible --"}
                            </option>
                            {conectoresDisponibles.map((c) => (
                                <option key={c.conectorId} value={c.conectorId}>
                                    {c.tipo} - {c.potencia} kW (${c.tarifa}/kWh)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-2 d-flex align-items-end">
                        <button
                            type="submit"
                            className="btn btn-success w-100"
                            disabled={submitting || !conectorId}
                        >
                            {submitting ? "Iniciando..." : "Iniciar Carga"}
                        </button>
                    </div>
                </form>
            </div>

            {/* Tabla de Sesiones */}
            <h5 className="mb-3">Historial de Sesiones</h5>
            {loading ? (
                <p>Cargando sesiones...</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                        <thead className="table-dark">
                            <tr>
                                <th>ID Sesión</th>
                                <th>Usuario</th>
                                <th>Estación / Conector</th>
                                <th>Hora Inicio</th>
                                <th>Hora Fin</th>
                                <th>Consumo (kWh)</th>
                                <th>Costo Total ($)</th>
                                <th>Estado</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sesiones.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="text-center">
                                        No hay sesiones registradas.
                                    </td>
                                </tr>
                            ) : (
                                sesiones.map((s) => (
                                    <tr key={s.sesionId}>
                                        <td>#{s.sesionId}</td>
                                        <td>{s.usuarioId ? `${s.usuarioId.nombre} ${s.usuarioId.apellido}` : `ID ${s.usuarioId}`}</td>
                                        <td>
                                            <strong>{s.estacion?.nombre || "Estación"}</strong>
                                            <br />
                                            <small className="text-muted">{s.conector?.tipo || "Conector"}</small>
                                        </td>
                                        <td>{s.horaInicio}</td>
                                        <td>{s.horaFin || "-"}</td>
                                        <td>{s.consumoEnergia ? `${s.consumoEnergia.toFixed(2)} kWh` : "0.00 kWh"}</td>
                                        <td>${s.costo ? s.costo.toFixed(2) : "0.00"}</td>
                                        <td>
                                            <span className={`badge bg-${s.estado === "ACTIVO" ? "warning text-dark" : "secondary"}`}>
                                                {s.estado}
                                            </span>
                                        </td>
                                        <td>
                                            {s.estado === "ACTIVO" ? (
                                                <button className="btn btn-danger btn-sm" onClick={() => handleFinalizar(s.sesionId)}>
                                                    Finalizar Carga
                                                </button>
                                            ) : (
                                                <span className="text-muted small">Completado</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};
