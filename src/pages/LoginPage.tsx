import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { useAuthStore } from "../store/useAuthStore";

export const LoginPage = () => {
    const [email, setEmail] = useState("admin@gmail.com");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const loginSuccess = useAuthStore((state) => state.loginSuccess);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await loginUser({ email, password });
            const token = response?.access_token || response?.accessToken || response?.token || "";
            const refreshToken = response?.refresh_token || response?.refreshToken || "";

            if (!token) {
                setError("El servidor no devolvió un token válido");
                return;
            }

            loginSuccess(token, refreshToken);
            navigate("/estaciones");
        } catch (err: any) {
            setError(err.response?.data?.error || err.response?.data?.message || "Correo o contraseña incorrectos");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5" style={{ maxWidth: "420px" }}>
            <div className="card shadow-sm p-4">
                <h3 className="card-title text-center mb-4">Iniciar Sesión</h3>
                {error && <div className="alert alert-danger p-2 small text-center">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Correo Electrónico</label>
                        <input
                            type="email"
                            className="form-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@gmail.com"
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Contraseña</label>
                        <input
                            type="password"
                            className="form-control"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                        {loading ? "Ingresando..." : "Ingresar al Sistema"}
                    </button>
                </form>
            </div>
        </div>
    );
};
