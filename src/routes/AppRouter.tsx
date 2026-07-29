import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { LoginPage } from "../pages/LoginPage";
import { EstacionesPage } from "../pages/EstacionesPage";
import { ConectoresPage } from "../pages/ConectoresPage";
import { SesionesPage } from "../pages/SesionesPage";
import { CotizadorPage } from "../pages/CotizadorPage";
import { UsuariosPage } from "../pages/UsuariosPage";

export const AppRouter = () => {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/estaciones"
                    element={
                        <ProtectedRoute>
                            <EstacionesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/conectores"
                    element={
                        <ProtectedRoute>
                            <ConectoresPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/sesiones"
                    element={
                        <ProtectedRoute>
                            <SesionesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/cotizador"
                    element={
                        <ProtectedRoute>
                            <CotizadorPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/usuarios"
                    element={
                        <ProtectedRoute>
                            <UsuariosPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/estaciones" replace />} />
            </Routes>
        </Router>
    );
};
