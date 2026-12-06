
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../style/dashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

function Dashboard() {

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {

        const token = localStorage.getItem("token");

        if (!token) {
            setError("No se ha encontrado la sesión del usuario.");
            setLoading(false);
            return;
        }

        try {

            const response = await fetch(`${API_URL}/dashboard`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error("No se ha podido cargar el panel principal.");
            }

            const data = await response.json();

            setDashboard(data);

        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const formatMoney = (value) => {
        return Number(value || 0).toLocaleString("es-ES", {
            style: "currency",
            currency: "EUR"
        });
    };

    const formatDate = (date) => {

        if (!date) {
            return "Sin fecha final";
        }

        const fecha = new Date(date);

        if (isNaN(fecha.getTime())) {
            return date;
        }

        return fecha.toLocaleDateString("es-ES");
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="dashboard-message">
                    Cargando panel principal...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-container">
                <div className="dashboard-message dashboard-error">
                    {error}
                    <button onClick={loadDashboard}>
                        Reintentar
                    </button>
                </div>
            </div>
        );
    }

    const presupuesto = dashboard?.presupuestoActivo;
    const movimientos = dashboard?.ultimosMovimientos || [];

    const gastosRealizados = Number(
        presupuesto?.gastosRealizados || 0
    );

    const cantidadAGastar = Number(
        presupuesto?.aGastar || 0
    );

    const porcentajeGastado = cantidadAGastar > 0
        ? Math.min((gastosRealizados / cantidadAGastar) * 100, 100)
        : 0;

    return (
        <main className="dashboard-container">

            {/* Resumen general */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <div>
                        <h2>Tu situación financiera</h2>
                        <p>Resumen de tu dinero y tus presupuestos.</p>
                    </div>
                </div>

                <div className="dashboard-savings-card">

                    <div className="dashboard-card-icon savings-icon">
                        <i className="fa-solid fa-piggy-bank"></i>
                    </div>

                    <div>
                        <span>Ahorro acumulado</span>
                        <h2>
                            {formatMoney(dashboard?.ahorroAcumulado)}
                        </h2>
                        <p>Total ahorrado en todos tus presupuestos</p>
                    </div>

                    <span className="dashboard-history-label">
                        Histórico
                    </span>

                </div>

                {presupuesto && (
                    <div className="dashboard-summary-grid">

                        <div className="dashboard-summary-card">
                            <div className="dashboard-summary-icon available-icon">
                                <i className="fa-solid fa-wallet"></i>
                            </div>

                            <span>Dinero disponible</span>

                            <h3>
                                {formatMoney(presupuesto.restante)}
                            </h3>

                            <p>Presupuesto actual</p>
                        </div>

                        <div className="dashboard-summary-card">
                            <div className="dashboard-summary-icon expenses-icon">
                                <i className="fa-solid fa-arrow-trend-down"></i>
                            </div>

                            <span>Gastos del periodo</span>

                            <h3>
                                {formatMoney(gastosRealizados)}
                            </h3>

                            <p>Presupuesto actual</p>
                        </div>

                    </div>
                )}

            </section>

            {/* Presupuesto activo */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <div>
                        <h2>Presupuesto activo</h2>
                        <p>Consulta el estado de tu periodo actual.</p>
                    </div>

                    {presupuesto && (
                        <span className="dashboard-active-label">
                            Activo
                        </span>
                    )}
                </div>

                {presupuesto ? (

                    <div className="dashboard-budget-card">

                        <div className="dashboard-budget-header">
                            <div>
                                <h3>{presupuesto.nombre}</h3>
                                <p>
                                    {formatDate(presupuesto.fechaInicio)}
                                    {" - "}
                                    {formatDate(presupuesto.fechaFin)}
                                </p>
                            </div>

                            <Link
                                to={`/transactions/${presupuesto.id}`}
                                className="dashboard-budget-link"
                            >
                                Ver presupuesto
                                <i className="fa-solid fa-arrow-right"></i>
                            </Link>
                        </div>

                        <div className="dashboard-budget-grid">

                            <div>
                                <span>Salario</span>
                                <strong>
                                    {formatMoney(presupuesto.salario)}
                                </strong>
                            </div>

                            <div>
                                <span>Porcentaje de ahorro</span>
                                <strong className="dashboard-green">
                                    {Number(presupuesto.porcentajeAhorro || 0)}%
                                </strong>
                            </div>

                            <div>
                                <span>Ahorro del periodo</span>
                                <strong className="dashboard-green">
                                    {formatMoney(presupuesto.ahorrado)}
                                </strong>
                            </div>

                            <div>
                                <span>Destinado a gastar</span>
                                <strong>
                                    {formatMoney(presupuesto.aGastar)}
                                </strong>
                            </div>

                        </div>

                        <div className="dashboard-budget-progress">

                            <div className="dashboard-progress-header">
                                <span>Gastos realizados</span>
                                <strong>
                                    {formatMoney(gastosRealizados)}
                                </strong>
                            </div>

                            <div className="dashboard-progress-bar">
                                <div
                                    className="dashboard-progress-fill"
                                    style={{
                                        width: `${porcentajeGastado}%`
                                    }}
                                ></div>
                            </div>

                            <div className="dashboard-progress-footer">
                                <span>
                                    {porcentajeGastado.toFixed(1)}% gastado
                                </span>
                                <span>
                                    {Math.max(0, 100 - porcentajeGastado).toFixed(1)}% restante
                                </span>
                            </div>

                        </div>

                        <div className="dashboard-remaining-card">
                            <span>Dinero restante</span>
                            <strong>
                                {formatMoney(presupuesto.restante)}
                            </strong>
                        </div>

                    </div>

                ) : (

                    <div className="dashboard-empty-budget">
                        <i className="fa-solid fa-wallet"></i>
                        <h3>No tienes ningún presupuesto activo</h3>
                        <p>
                            Crea un presupuesto para empezar a gestionar
                            tus ingresos y gastos.
                        </p>
                        <Link to="/budgets">
                            Crear presupuesto
                        </Link>
                    </div>

                )}

            </section>

            {/* Últimos movimientos */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <div>
                        <h2>Últimos movimientos</h2>
                        <p>Tu actividad financiera más reciente.</p>
                    </div>
                </div>

                <div className="dashboard-movements-card">

                    {movimientos.length > 0 ? (

                        movimientos.map((movimiento) => {

                            const esGasto = Number(movimiento.tipo) === 1;

                            return (
                                <div
                                    className="dashboard-movement"
                                    key={movimiento.id}
                                >

                                    <div className={`dashboard-movement-icon ${
                                        esGasto ? "movement-expense" : "movement-income"
                                    }`}>
                                        <i className={`fa-solid ${
                                            esGasto
                                                ? "fa-arrow-down"
                                                : "fa-arrow-up"
                                        }`}></i>
                                    </div>

                                    <div className="dashboard-movement-info">
                                        <strong>
                                            {movimiento.descripcion}
                                        </strong>

                                        <span>
                                            {movimiento.categoria || "Sin categoría"}
                                            {" · "}
                                            {formatDate(movimiento.fecha)}
                                        </span>
                                    </div>

                                    <strong className={
                                        esGasto
                                            ? "dashboard-expense-amount"
                                            : "dashboard-income-amount"
                                    }>
                                        {esGasto ? "-" : "+"}
                                        {formatMoney(movimiento.cantidad)}
                                    </strong>

                                </div>
                            );
                        })

                    ) : (

                        <div className="dashboard-no-movements">
                            Todavía no tienes movimientos registrados.
                        </div>

                    )}

                </div>

            </section>

        </main>
    );
}

export default Dashboard;
