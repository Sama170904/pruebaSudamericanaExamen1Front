import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export const Navbar = () => {
    const { usuario, logout, isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (!isAuthenticated) return null;

    const roleStr = Array.isArray(usuario?.roles) ? usuario?.roles.join(", ") : usuario?.roles || "";
    const esAdminOrOp = roleStr.includes("ADMINISTRADOR") || roleStr.includes("OPERADOR");

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
            <div className="container">
                <Link className="navbar-brand fw-bold" to="/estaciones">
                    Red Estaciones EV
                </Link>
                <div className="navbar-collapse">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <Link className="nav-link" to="/estaciones">
                                Estaciones
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/conectores">
                                Conectores
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/cotizador">
                                Cotizador
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/sesiones">
                                Sesiones de Carga
                            </Link>
                        </li>
                        {esAdminOrOp && (
                            <li className="nav-item">
                                <Link className="nav-link" to="/usuarios">
                                    Usuarios
                                </Link>
                            </li>
                        )}
                    </ul>
                    <div className="d-flex align-items-center gap-3">
                        <span className="text-light small">
                            {usuario?.email}
                        </span>
                        <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                            Salir
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};
