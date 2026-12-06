
import { useEffect, useState } from "react";
import "../style/budgets.css";
import { useNavigate } from "react-router-dom";
import { useToast } from "./components/Toast";

function Budgets() {
    const {showToast} = useToast();
    const [username, setUsername] = useState(
            localStorage.getItem("username") || "Usuario"
            );

    const [id, setId] = useState(localStorage.getItem("idUsuario"));
    const porcentajePorDefecto = localStorage.getItem("porcentajePorDefecto");

    const [budgets, setBudgets] = useState([]);
    const [searchName, setSearchName] = useState("");
    const [searchDate, setSearchDate] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [usarPorcentajeHabitual, setUsarPorcentajeHabitual] = useState(true);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [budgetToDelete, setBudgetToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [usarSalarioHabitual, setUsarSalarioHabitual] = useState(false);
    const [usuario, setUsuario] = useState(null);

    const parseNumber = (value) => {
        if (value === null || value === undefined || value === "") {
            return 0;
        }

        return Number(
                String(value)
                .trim()
                .replace(/\./g, "")
                .replace(",", ".")
                );
    };

    const formatNumber = (value) => {
        return new Intl.NumberFormat("es-ES", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(value) || 0);
    };

    const navigate = useNavigate();

    useEffect(() => {
        loadBudgets();
        loadUser();
    }, []);
    const API_URL = import.meta.env.VITE_API_URL;
    const loadUser = async () => {
        try {
            const idUsuario = localStorage.getItem("idUsuario");

            const res = await fetch(
                    `${API_URL}/users/user/${idUsuario}`,
                    {
                        headers: {
                            "Authorization": `Bearer ${localStorage.getItem("token")}`
                        }
                    }
            );

            if (!res.ok) {
                throw new Error("Error al obtener los datos del usuario");
            }

            const data = await res.json();

            setUsuario(data);

            console.log("Usuario cargado:", data);

        } catch (error) {
            console.error("Error cargando usuario:", error);
        }
    };

    const loadBudgets = async () => {
        try {
            const res = await fetch(
                    `${API_URL}/periods/period/${id}`,
                    {
                        headers: {
                            "Authorization": `Bearer ${localStorage.getItem("token")}`
                        }
                    }
            );

            if (!res.ok) {
                throw new Error("Error al cargar los presupuestos");
            }

            const data = await res.json();
            setBudgets(data);

        } catch (error) {
            console.error(error);
        }
    };

    const openDeleteModal = (budget) => {
        setBudgetToDelete(budget);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        if (deleting)
            return;

        setShowDeleteModal(false);
        setBudgetToDelete(null);
    };

    const handleDeleteBudget = async () => {
        if (!budgetToDelete || deleting)
            return;

        setDeleting(true);

        try {
            const res = await fetch(
                    `${API_URL}/periods/delete/${budgetToDelete.id}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Authorization": `Bearer ${localStorage.getItem("token")}`
                        }
                    }
            );

            if (!res.ok) {
                throw new Error("No se ha podido borrar el presupuesto");
            }

            setBudgets(prev =>
                prev.filter(budget => budget.id !== budgetToDelete.id)
            );

            setShowDeleteModal(false);
            setBudgetToDelete(null);

        } catch (error) {
            console.error(error);
            alert("Error al borrar el presupuesto");

        } finally {
            setDeleting(false);
        }
    };

    const handleAddBudget = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);

        const idUsuario = Number(localStorage.getItem("idUsuario"));

        const salario = usarSalarioHabitual
                ? {
                    descripcion: usuario.idSalario.descripcion,
                    cantidad: Number(usuario.idSalario.cantidad),
                    fechaCobrado: formData.get("fechaInicio"),
                    idUsuario: {
                        id: idUsuario
                    }
                }
        : {
            descripcion: formData.get("descripcion"),
            cantidad: parseNumber(formData.get("cantidad")),
            fechaCobrado: formData.get("fechaCobrado"),
            idUsuario: {
                id: idUsuario
            }
        };

        const nuevoPresupuesto = {
            nombre: formData.get("nombre"),
            fechaInicio: formData.get("fechaInicio"),
            fechaFin: formData.get("fechaFin") || null,

            idUsuario: {
                id: idUsuario
            },

            idSalario: salario,

            usarPorcentajeHabitual: usarPorcentajeHabitual,

            porcentajeAhorro: usarPorcentajeHabitual
                    ? Number(localStorage.getItem("porcentajePorDefecto"))
                    : Number(formData.get("porcentajeAhorro"))
        };

        try {
            const res = await fetch(`${API_URL}/periods/save`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(nuevoPresupuesto)
            });

            if (!res.ok) {
                throw new Error("Error al crear el presupuesto");
            }

            await loadBudgets();

            setShowModal(false);
            setUsarSalarioHabitual(false);

            alert("Presupuesto creado correctamente");

        } catch (error) {
            console.error(error);
            alert("No se ha podido crear el presupuesto");
        }
    };

    const formatDateForFilter = (date) => {
        if (!date)
            return "";

        const value = String(date).split(" ")[0];

        if (value.includes("-")) {
            const parts = value.split("-");

            if (parts[0].length === 4) {
                return value;
            }

            if (parts[2]?.length === 4) {
                return `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
        }

        return "";
    };

    const filteredBudgets = budgets.filter((budget) => {
        const matchesName = String(budget.nombre || "")
                .toLowerCase()
                .includes(searchName.toLowerCase());

        const matchesDate = !searchDate ||
                formatDateForFilter(budget.fechaInicio) === searchDate;

        return matchesName && matchesDate;
    });

    return (
            <div className="home-container">
            
                <main className="budgets-section">
            
                    <div className="budgets-title">
                        <h2>Mis presupuestos</h2>
            
                        <button
                            className="add-budget-button"
                            onClick={() => setShowModal(true)}
                            >
                            + Nuevo
                        </button>
                    </div>
            
                    <div className="budgets-filters">
            
                        <input
                            type="text"
                            placeholder="Buscar por nombre..."
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
                            />
            
                        <input
                            type="date"
                            value={searchDate}
                            onChange={(e) => setSearchDate(e.target.value)}
                            />
            
                        <button
                            type="button"
                            onClick={() => {
                                    setSearchName("");
                                    setSearchDate("");
                                }}
                            >
                            Limpiar filtros
                        </button>
            
                    </div>
            
                    <div className="budgets-grid">
            
                        {filteredBudgets.length === 0 ? (
                            <p className="empty-message">
                                {budgets.length === 0
                                                        ? "Todavía no tienes presupuestos."
                                                        : "No se han encontrado presupuestos."}
                            </p>
                                    ) : (
                                    filteredBudgets.map((budget) => (
                                        <div
                                            className="budget-card"
                                            key={budget.id}
                                            onClick={() => navigate(`/transactions/${budget.id}`)}
                                            style={{cursor: "pointer"}}
                                            >
                                            <h3>{budget.nombre}</h3>
                            
                                            <div className="budget-dates">
                                                <span>Inicio: {budget.fechaInicio}</span>
                            
                                                {budget.fechaFin && (
                                                                        <span>Fin: {budget.fechaFin}</span>
                                                                        )}
                                            </div>
                            
                                            <div className={`budget-amount ${budget.restante < 0 ? "negative" : ""}`}>
                                                {formatNumber(budget.restante)} €
                                            </div>
                            
                                            <button
                                                type="button"
                                                className="delete-budget"
                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openDeleteModal(budget);
                                                                }}
                                                title="Borrar presupuesto"
                                                >
                                                <i className="fa-solid fa-trash"></i>
                                            </button>
                                        </div>
                                                ))
                                    )}
            
                    </div>
            
                    <button  className="add-budget-button"
                             onClick={() => setShowModal(true)}
                             style={{marginTop: "10px"}}                         
                             >
                        + Nuevo
                    </button>
            
                    {showModal && (
                            <div
                                className="modal-overlay"
                                onClick={() => setShowModal(false)}
                                >
                    
                                <div
                                    className="budget-modal"
                                    onClick={(e) => e.stopPropagation()}
                                    >
                    
                                    <div className="modal-header">
                                        <h2>Nuevo presupuesto</h2>
                    
                                        <button
                                            type="button"
                                            className="modal-close"
                                            onClick={() => setShowModal(false)}
                                            >
                                            x
                                        </button>
                                    </div>
                    
                                    <form onSubmit={handleAddBudget}>
                    
                                        <h3>Presupuesto</h3>
                    
                                        <label>Nombre del presupuesto</label>
                                        <input
                                            type="text"
                                            name="nombre"
                                            placeholder="Ej. Noviembre 2026"
                                            required
                                            />
                    
                                        <label>Fecha de inicio</label>
                                        <input
                                            type="date"
                                            name="fechaInicio"
                                            required
                                            />
                    
                                        <label>Fecha de fin</label>
                                        <input
                                            type="date"
                                            name="fechaFin"
                                            />
                    
                                        <h3>Salario inicial</h3>
                    
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={usarSalarioHabitual}
                                                disabled={!usuario?.idSalario?.id}
                                                onChange={(e) => setUsarSalarioHabitual(e.target.checked)}
                                                />
                                            Usar mi salario habitual
                                        </label>
                    
                                        {!usarSalarioHabitual && (
                                                <>
                                                <label>Descripción</label>
                                                <input
                                                    type="text"
                                                    name="descripcion"
                                                    placeholder="Ej. Nómina mensual"
                                                    required
                                                    />
                            
                                                <label>Cantidad (€)</label>
                                                <input
                                                    type="number"
                                                    name="cantidad"
                                                    placeholder="Ej. 1500"
                                                    min="0.01"
                                                    step="0.01"
                                                    required
                                                    />
                            
                                                <label>Fecha de cobro</label>
                                                <input
                                                    type="date"
                                                    name="fechaCobrado"
                                                    />
                                                </>
                                                            )}
                    
                                        <h3>Porcentaje de ahorro</h3>
                    
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={usarPorcentajeHabitual}
                                                onChange={(e) =>
                                                                setUsarPorcentajeHabitual(e.target.checked)
                                                                                                                                                                                                                                                                                                                                                    }
                                                />
                                            Usar mi porcentaje de ahorro habitual
                                        </label>
                    
                                        {!usarPorcentajeHabitual && (
                                                <>
                                                <label>Porcentaje de ahorro (%)</label>
                                                <input
                                                    type="number"
                                                    name="porcentajeAhorro"
                                                    placeholder="Ej. 20"
                                                    min="0"
                                                    max="100"
                                                    step="0.01"
                                                    required
                                                    />
                                                </>
                                                            )}
                    
                                        <div className="modal-actions">
                    
                                            <button
                                                type="button"
                                                className="cancel-btn"
                                                onClick={() => setShowModal(false)}
                                                >
                                                Cancelar
                                            </button>
                    
                                            <button
                                                type="submit"
                                                className="save-btn"
                                                >
                                                Crear presupuesto
                                            </button>
                    
                                        </div>
                    
                                    </form>
                    
                                </div>
                            </div>
                                )}
            
                    {showDeleteModal && (
                            <div
                                className="modal-overlay"
                                onClick={closeDeleteModal}
                                >
                    
                                <div
                                    className="delete-modal"
                                    onClick={(e) => e.stopPropagation()}
                                    >
                    
                                    <div className="delete-modal-icon">
                                        <i className="fa-solid fa-triangle-exclamation"></i>
                                    </div>
                    
                                    <h2>¿Eliminar presupuesto?</h2>
                    
                                    <p>
                                        ¿Estás seguro de que quieres eliminar
                                        <strong> {budgetToDelete?.nombre}</strong>?
                                    </p>
                    
                                    <p className="delete-warning">
                                        Esta acción no se puede deshacer.
                                    </p>
                    
                                    <div className="modal-actions">
                    
                                        <button
                                            type="button"
                                            className="cancel-btn"
                                            onClick={closeDeleteModal}
                                            disabled={deleting}
                                            >
                                            Cancelar
                                        </button>
                    
                                        <button
                                            type="button"
                                            className="confirm-delete-btn"
                                            onClick={handleDeleteBudget}
                                            disabled={deleting}
                                            >
                                            {deleting ? "Eliminando..." : "Eliminar"}
                                        </button>
                    
                                    </div>
                    
                                </div>
                            </div>
                                )}
            
                </main>
            
            </div>
            );
}

export default Budgets;
