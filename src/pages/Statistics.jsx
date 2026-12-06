
import { useEffect, useState } from "react";
import {
ResponsiveContainer,
        PieChart,
        Pie,
        Cell,
        Tooltip,
        Legend,
        BarChart,
        Bar,
        XAxis,
        YAxis,
        CartesianGrid,
        LineChart,
        Line
        } from "recharts";

import "../style/statistics.css";

const API_URL = import.meta.env.VITE_API_URL;

function Statistics() {

    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadStatistics();
    }, []);

    const loadStatistics = async () => {
        try {
            const token = localStorage.getItem("token");
            const idUsuario = localStorage.getItem("idUsuario");

            const response = await fetch(
                    `${API_URL}/statistics/user/${idUsuario}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
            );

            if (!response.ok) {
                throw new Error("No se pudieron cargar las estadísticas");
            }

            const data = await response.json();
            console.log("Estadísticas recibidas:", data);
            console.log("Gastos por presupuesto:", data.gastosPresupuesto);
            console.log("Ingresos y gastos:", data.ingresosGastos);
            setStatistics(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="statistics-container">Cargando estadísticas...</div>;
    }

    if (error) {
        return <div className="statistics-container">{error}</div>;
    }

    if (!statistics) {
        return <div className="statistics-container">No hay datos disponibles.</div>;
    }

    const resumen = statistics.resumen || {};
    const gastosCategoria = statistics.gastosCategoria || [];
    const gastosPresupuesto = statistics.gastosPresupuesto || [];
    const evolucionSalario = statistics.evolucionSalario || [];
    const ingresosGastos = statistics.ingresosGastos || [];

    const formatMoney = (value) =>
            `${Number(value || 0).toFixed(2)} €`;

    const COLORS = [
        "#3b82f6",
        "#22c55e",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#06b6d4",
        "#ec4899"
    ];

    return (
            <main className="statistics-container">
            
                <div className="statistics-header">
                    <h2>Estadísticas</h2>
                    <p>Un resumen de tu actividad financiera.</p>
                </div>
            
                <section className="statistics-summary">
            
                    <div className="statistics-card">
                        <span>Gastos totales</span>
                        <h3>{formatMoney(resumen.totalGastos)}</h3>
                    </div>
            
                    <div className="statistics-card">
                        <span>Ingresos totales</span>
                        <h3>{formatMoney(resumen.totalIngresos)}</h3>
                    </div>
            
                    <div className="statistics-card">
                        <span>Media mensual de gastos</span>
                        <h3>{formatMoney(resumen.mediaMensualGastos)}</h3>
                    </div>
            
                    <div className="statistics-card">
                        <span>Movimientos registrados</span>
                        <h3>{Number(resumen.totalMovimientos || 0)}</h3>
                    </div>
            
                </section>
            
                <section className="statistics-panel">
                    <h3>Gastos por categoría</h3>
            
                    {gastosCategoria.length === 0 ? (
                            <p>No hay gastos registrados.</p>
                                ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={gastosCategoria}
                                        dataKey="total"
                                        nameKey="categoria"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                        >
                                        {gastosCategoria.map((entry, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={COLORS[index % COLORS.length]}
                                                                />
                                                                        ))}
                                    </Pie>
                                    <Tooltip formatter={formatMoney} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                                )}
                </section>
            
                <section className="statistics-panel">
                    <h3>Gastos por presupuesto</h3>
            
                    {gastosPresupuesto.length === 0 ? (
                            <p>No hay presupuestos disponibles.</p>
                                ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={gastosPresupuesto}>
                                    <CartesianGrid strokeDasharray="3 3" />
                    
                                    <XAxis
                                        dataKey="presupuesto"
                                        stroke="#94a3b8"
                                        />
                    
                                    <YAxis stroke="#94a3b8" />
                    
                                    <Tooltip formatter={formatMoney} />
                    
                                    <Bar
                                        dataKey="total"
                                        name="Gastos"
                                        fill="#3b82f6"
                                        />
                                </BarChart>
                            </ResponsiveContainer>
                                )}
                </section>
            
                <section className="statistics-panel">
                    <h3>Evolución del salario</h3>
            
                    {evolucionSalario.length === 0 ? (
                            <p>No hay salarios registrados.</p>
                                ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={evolucionSalario}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="fecha" />
                                    <YAxis />
                                    <Tooltip formatter={formatMoney} />
                                    <Line
                                        type="monotone"
                                        dataKey="cantidad"
                                        stroke="#22c55e"
                                        strokeWidth={3}
                                        />
                                </LineChart>
                            </ResponsiveContainer>
                                )}
                </section>
            
                <section className="statistics-panel">
                    <h3>Ingresos frente a gastos</h3>
            
                    {ingresosGastos.length === 0 ? (
                            <p>No hay movimientos registrados.</p>
                                ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={ingresosGastos}>
                                    <CartesianGrid strokeDasharray="3 3" />
                    
                                    <XAxis
                                        dataKey="presupuesto"
                                        stroke="#94a3b8"
                                        />
                    
                                    <YAxis stroke="#94a3b8" />
                    
                                    <Tooltip formatter={formatMoney} />
                    
                                    <Legend />
                    
                                    <Bar
                                        dataKey="ingresos"
                                        name="Ingresos"
                                        fill="#22c55e"
                                        />
                    
                                    <Bar
                                        dataKey="gastos"
                                        name="Gastos"
                                        fill="#ef4444"
                                        />
                                </BarChart>
                            </ResponsiveContainer>
                                )}
                </section>
            
            </main>
            );
}

export default Statistics;
