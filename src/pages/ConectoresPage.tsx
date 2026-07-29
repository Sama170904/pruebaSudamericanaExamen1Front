import React, { useEffect, useState } from "react";
import { useConectorStore } from "../store/useConectorStore";
import { createConector, deleteConector } from "../services/conectorService";
import { useAuthStore } from "../store/useAuthStore";

export const ConectoresPage = () => {
    const { conectores, loading, error, fetchConectores } = useConectorStore();
    const usuario = useAuthStore((state) => state.usuario);

    const [tipo, setTipo] = useState("");
    const [potencia, setPotencia] = useState<number>(50);
    const [tarifa, setTarifa] = useState<number>(0.2);
    const [submitting, setSubmitting] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    useEffect(() => {
        if (usuario) {
            fetchConectores();
        }
    }, [fetchConectores, usuario]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!tipo.trim()) return;
        setSubmitting(true);
        setMsg(null);
        try {
            await createConector({ tipo, potencia, tarifa });
            setTipo("");
            setPotencia(50);
            setTarifa(0.2);
            setMsg("Conector creado correctamente");
            fetchConectores();
        } catch (err: any) {
            setMsg(err.response?.data?.error || "Error al crear conector");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("¿Deseas eliminar este conector?")) return;
        try {
            await deleteConector(id);
            fetchConectores();
        } catch (err: any) {
            alert(err.response?.data?.error || "Error al eliminar");
        }
    };

    const roleStr = Array.isArray(usuario?.roles) ? usuario?.roles.join(", ") : usuario?.roles || "";
    const esAdminOrOp = roleStr.includes("ADMINISTRADOR") || roleStr.includes("OPERADOR");
    const esAdmin = roleStr.includes("ADMINISTRADOR");

    return (
        <div className="container">
            <h2 className="mb-4">Gestión de Conectores de Carga</h2>

            {msg && <div className="alert alert-info p-2">{msg}</div>}
            {error && <div className="alert alert-danger p-2">{error}</div>}

            {esAdminOrOp && (
                <div className="card p-3 mb-4">
                    <h5>Nuevo Conector</h5>
                    <form onSubmit={handleCreate} className="row g-2 align-items-center">
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tipo (ej. CCS Combo 2)"
                                value={tipo}
                                onChange={(e) => setTipo(e.target.value)}
                                required
                            />
                        </div>
                        <div className="col-md-3">
                            <input
                                type="number"
                                step="0.1"
                                className="form-control"
                                placeholder="Potencia (kW)"
                                value={potencia}
                                onChange={(e) => setPotencia(parseFloat(e.target.value))}
                                required
                            />
                        </div>
                        <div className="col-md-3">
                            <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                placeholder="Tarifa ($/kWh)"
                                value={tarifa}
                                onChange={(e) => setTarifa(parseFloat(e.target.value))}
                                required
                            />
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-success w-100" disabled={submitting}>
                                {submitting ? "Guardando..." : "Crear"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <p>Cargando conectores...</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Tipo de Conector</th>
                                <th>Potencia (kW)</th>
                                <th>Tarifa ($/kWh)</th>
                                <th>Disponibilidad</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {conectores.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center">
                                        No hay conectores registrados.
                                    </td>
                                </tr>
                            ) : (
                                conectores.map((c) => (
                                    <tr key={c.conectorId}>
                                        <td>{c.conectorId}</td>
                                        <td>{c.tipo}</td>
                                        <td>{c.potencia} kW</td>
                                        <td>${c.tarifa} / kWh</td>
                                        <td>
                                            <span className={`badge bg-${c.disponible ? "success" : "danger"}`}>
                                                {c.disponible ? "Disponible" : "Ocupado"}
                                            </span>
                                        </td>
                                        <td>
                                            {esAdmin ? (
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.conectorId)}>
                                                    Eliminar
                                                </button>
                                            ) : (
                                                <span className="text-muted small">Sin permisos</span>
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
