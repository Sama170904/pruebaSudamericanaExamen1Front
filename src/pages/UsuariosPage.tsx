import { useEffect, useState } from "react";
import { getUsuarios } from "../services/usuarioService";
import type { UsuarioResponse } from "../types";

export const UsuariosPage = () => {
    const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const cargarUsuarios = async () => {
            setLoading(true);
            try {
                const data = await getUsuarios();
                setUsuarios(data?.content || []);
            } catch (err: any) {
                setError(err.response?.data?.error || "Error al cargar lista de usuarios");
            } finally {
                setLoading(false);
            }
        };
        cargarUsuarios();
    }, []);

    return (
        <div className="container">
            <h2 className="mb-4">Gestión de Usuarios del Sistema</h2>

            {error && <div className="alert alert-danger p-2">{error}</div>}

            {loading ? (
                <p>Cargando usuarios...</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Nombre Completo</th>
                                <th>Email</th>
                                <th>Rol en el Sistema</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center">
                                        No hay usuarios registrados.
                                    </td>
                                </tr>
                            ) : (
                                usuarios.map((u) => (
                                    <tr key={u.userId}>
                                        <td>#{u.userId}</td>
                                        <td>{u.nombre} {u.apellido}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span
                                                className={`badge bg-${
                                                    u.rol === "ADMINISTRADOR"
                                                        ? "danger"
                                                        : u.rol === "OPERADOR"
                                                        ? "warning text-dark"
                                                        : "primary"
                                                }`}
                                            >
                                                {u.rol}
                                            </span>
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
