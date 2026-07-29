import React, { useEffect, useState } from "react";
import { useConectorStore } from "../store/useConectorStore";
import { cotizarCarga } from "../services/cotizadorService";
import type { Cotizacion } from "../types";

export const CotizadorPage = () => {
    const { conectores, fetchConectores } = useConectorStore();

    const [conectorId, setConectorId] = useState<number | "">("");
    const [kwh, setKwh] = useState<number>(20);
    const [resultado, setResultado] = useState<Cotizacion | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchConectores();
    }, [fetchConectores]);

    const handleCotizar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!conectorId || kwh <= 0) return;
        setLoading(true);
        setError(null);
        setResultado(null);

        try {
            const data = await cotizarCarga(Number(conectorId), kwh);
            setResultado(data);
        } catch (err: any) {
            setError(err.response?.data?.error || "Error al calcular la cotización");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: "600px" }}>
            <h2 className="mb-4">Cotizador de Carga Eléctrica</h2>

            <div className="card p-4 shadow-sm">
                <h5 className="card-title mb-3">Calculadora de Tarifa</h5>

                {error && <div className="alert alert-danger p-2 small">{error}</div>}

                <form onSubmit={handleCotizar}>
                    <div className="mb-3">
                        <label className="form-label">1. Selecciona el Tipo de Conector</label>
                        <select
                            className="form-select"
                            value={conectorId}
                            onChange={(e) => setConectorId(Number(e.target.value))}
                            required
                        >
                            <option value="">-- Elige un conector --</option>
                            {conectores.map((c) => (
                                <option key={c.conectorId} value={c.conectorId}>
                                    {c.tipo} - Potencia: {c.potencia} kW (Tarifa: ${c.tarifa}/kWh)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">2. Energía Estimada a Cargar (en kWh)</label>
                        <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            className="form-control"
                            value={kwh}
                            onChange={(e) => setKwh(parseFloat(e.target.value))}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-100" disabled={loading || !conectorId}>
                        {loading ? "Calculando..." : "Calcular Cotización"}
                    </button>
                </form>

                {resultado && (
                    <div className="alert alert-success mt-4 mb-0">
                        <h6 className="fw-bold mb-2">Resumen de la Cotización:</h6>
                        <ul className="mb-0 small">
                            <li><strong>Conector:</strong> {resultado.tipoConector} ({resultado.potenciaKw} kW)</li>
                            <li><strong>Tarifa por kWh:</strong> ${resultado.tarifaKwh.toFixed(2)} USD</li>
                            <li><strong>Energía a Cargar:</strong> {resultado.energiaEstimadaKwh} kWh</li>
                            <li className="fs-5 text-dark mt-2 fw-bold">
                                Costo Total Estimado: ${resultado.costoEstimadoUSD.toFixed(2)} USD
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};
