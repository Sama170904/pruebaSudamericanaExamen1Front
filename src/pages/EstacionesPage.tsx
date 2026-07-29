import React, { useEffect, useState } from "react";
import { useEstacionStore } from "../store/useEstacionStore";
import { useConectorStore } from "../store/useConectorStore";
import { createEstacion, deleteEstacion, asociarConectoresEstacion } from "../services/estacionService";
import { useAuthStore } from "../store/useAuthStore";

export const EstacionesPage = () => {
    const { estaciones, loading, error, fetchEstaciones } = useEstacionStore();
    const { conectores, fetchConectores } = useConectorStore();
    const usuario = useAuthStore((state) => state.usuario);

    const [nombre, setNombre] = useState("");
    const [longitud, setLongitud] = useState<number>(-79.8862);
    const [latitud, setLatitud] = useState<number>(2.1962);

    const [submitting, setSubmitting] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    // Modal / Estado para asociar conectores
    const [estacionSeleccionadaId, setEstacionSeleccionadaId] = useState<number | null>(null);
    const [conectoresSeleccionados, setConectoresSeleccionados] = useState<number[]>([]);

    useEffect(() => {
        if (usuario) {
            fetchEstaciones();
            fetchConectores();
        }
    }, [fetchEstaciones, fetchConectores, usuario]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nombre.trim()) return;
        setSubmitting(true);
        setMsg(null);
        try {
            await createEstacion({
                nombre,
                ubicacion: { x: longitud, y: latitud }
            });
            setNombre("");
            setMsg("Estación creada correctamente");
            fetchEstaciones();
        } catch (err: any) {
            setMsg(err.response?.data?.error || "Error al crear estación");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("¿Deseas eliminar esta estación?")) return;
        try {
            await deleteEstacion(id);
            fetchEstaciones();
        } catch (err: any) {
            alert(err.response?.data?.error || "Error al eliminar");
        }
    };

    const handleAsociar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!estacionSeleccionadaId) return;
        try {
            await asociarConectoresEstacion(estacionSeleccionadaId, conectoresSeleccionados);
            alert("Conectores asociados exitosamente");
            setEstacionSeleccionadaId(null);
            fetchEstaciones();
        } catch (err: any) {
            alert(err.response?.data?.error || "Error al asociar conectores");
        }
    };

    const toggleConectorCheck = (id: number) => {
        if (conectoresSeleccionados.includes(id)) {
            setConectoresSeleccionados(conectoresSeleccionados.filter((item) => item !== id));
        } else {
            setConectoresSeleccionados([...conectoresSeleccionados, id]);
        }
    };

    const roleStr = Array.isArray(usuario?.roles) ? usuario?.roles.join(", ") : usuario?.roles || "";
    const esAdminOrOp = roleStr.includes("ADMINISTRADOR") || roleStr.includes("OPERADOR");
    const esAdmin = roleStr.includes("ADMINISTRADOR");

    return (
        <div className="container">
            <h2 className="mb-4">Gestión de Estaciones de Carga</h2>

            {msg && <div className="alert alert-info p-2">{msg}</div>}
            {error && <div className="alert alert-danger p-2">{error}</div>}

            {esAdminOrOp && (
                <div className="card p-3 mb-4">
                    <h5>Nueva Estación</h5>
                    <form onSubmit={handleCreate} className="row g-2 align-items-center">
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nombre de la estación"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                required
                            />
                        </div>
                        <div className="col-md-3">
                            <input
                                type="number"
                                step="0.0001"
                                className="form-control"
                                placeholder="Longitud (X)"
                                value={longitud}
                                onChange={(e) => setLongitud(parseFloat(e.target.value))}
                                required
                            />
                        </div>
                        <div className="col-md-3">
                            <input
                                type="number"
                                step="0.0001"
                                className="form-control"
                                placeholder="Latitud (Y)"
                                value={latitud}
                                onChange={(e) => setLatitud(parseFloat(e.target.value))}
                                required
                            />
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-success w-100" disabled={submitting}>
                                {submitting ? "Guardando..." : "Crear Estación"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <p>Cargando estaciones...</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Estado</th>
                                <th>Conectores</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estaciones.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center">
                                        No hay estaciones registradas.
                                    </td>
                                </tr>
                            ) : (
                                estaciones.map((est) => (
                                    <tr key={est.estacionId}>
                                        <td>{est.estacionId}</td>
                                        <td>{est.nombre}</td>
                                        <td>
                                            <span className={`badge bg-${est.estado === "ACTIVO" ? "success" : "secondary"}`}>
                                                {est.estado}
                                            </span>
                                        </td>
                                        <td>
                                            {est.conectores && est.conectores.length > 0 ? (
                                                est.conectores.map((c) => (
                                                    <span key={c.conectorId} className="badge bg-info text-dark me-1">
                                                        {c.tipo} ({c.potencia} kW)
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-muted small">Sin conectores</span>
                                            )}
                                        </td>
                                        <td>
                                            {esAdminOrOp && (
                                                <button
                                                    className="btn btn-primary btn-sm me-2"
                                                    onClick={() => {
                                                        setEstacionSeleccionadaId(est.estacionId);
                                                        setConectoresSeleccionados(est.conectores?.map((c) => c.conectorId) || []);
                                                    }}
                                                >
                                                    Asociar Conectores
                                                </button>
                                            )}
                                            {esAdmin && (
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(est.estacionId)}>
                                                    Eliminar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal Simple para Asociar Conectores */}
            {estacionSeleccionadaId && (
                <div className="modal d-block bg-dark bg-opacity-50" tabIndex={-1}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Asociar Conectores (Estación #{estacionSeleccionadaId})</h5>
                                <button type="button" className="btn-close" onClick={() => setEstacionSeleccionadaId(null)}></button>
                            </div>
                            <form onSubmit={handleAsociar}>
                                <div className="modal-body">
                                    <p className="small text-muted">Selecciona los conectores a incluir en esta estación:</p>
                                    {conectores.map((c) => (
                                        <div key={c.conectorId} className="form-check">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                id={`conector-${c.conectorId}`}
                                                checked={conectoresSeleccionados.includes(c.conectorId)}
                                                onChange={() => toggleConectorCheck(c.conectorId)}
                                            />
                                            <label className="form-check-label" htmlFor={`conector-${c.conectorId}`}>
                                                {c.tipo} - {c.potencia} kW (${c.tarifa}/kWh)
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setEstacionSeleccionadaId(null)}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Guardar Conectores
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
