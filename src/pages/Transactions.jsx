
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../style/transactions.css";

const API_URL = import.meta.env.VITE_API_URL;

function getUserIdFromToken(token) {
    try {
        const payload = token.split(".")[1];
        const base64 = String(payload || "")
                .replace(/-/g, "+")
                .replace(/_/g, "/");
        const decoded = JSON.parse(atob(base64));

        return Number(decoded.id);
    } catch (error) {
        console.error("No se ha podido obtener el usuario del token", error);
        return null;
    }
}

function Transactions() {
    const navigate = useNavigate();
    const {id} = useParams();

    const [budget, setBudget] = useState({
        aGastar: 0,
        restanteAnterior: 0
    });

    const [movements, setMovements] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchName, setSearchName] = useState("");
    const [searchDate, setSearchDate] = useState("");

    const [showEditModal, setShowEditModal] = useState(false);
    const [showDateModal, setShowDateModal] = useState(false);
    const [showMovementModal, setShowMovementModal] = useState(false);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [movementToDelete, setMovementToDelete] = useState(null);
    const [deletingMovement, setDeletingMovement] = useState(false);

    const [editingMovement, setEditingMovement] = useState(null);

    const [createNewCategory, setCreateNewCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");

    const [editForm, setEditForm] = useState({
        nombre: "",
        sueldo: "",
        porcentajeAhorro: ""
    });

    const [finalDate, setFinalDate] = useState("");

    const [movementForm, setMovementForm] = useState({
        descripcion: "",
        fecha: new Date().toISOString().split("T")[0],
        tipo: "1",
        cantidad: "",
        categoria: "1"
    });

    const token = localStorage.getItem("token");
    const idUsuario = token ? getUserIdFromToken(token) : null;

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            if (!token || !idUsuario) {
                navigate("/login");
                return;
            }

            const [budgetResponse, movementsResponse, categoriesResponse] =
                    await Promise.all([
                        fetch(
                                `${API_URL}/periods/period/${id}/${idUsuario}`,
                                {headers}
                        ),
                        fetch(
                                `${API_URL}/transactions/period/${id}`,
                                {headers}
                        ),
                        fetch(
                                `${API_URL}/categories/user/${idUsuario}`,
                                {headers}
                        )
                    ]);

            if (!budgetResponse.ok) {
                throw new Error("No se ha podido cargar el presupuesto.");
            }

            if (!movementsResponse.ok) {
                throw new Error("No se han podido cargar los movimientos.");
            }

            if (!categoriesResponse.ok) {
                throw new Error("No se han podido cargar las categorías.");
            }

            const budgetData = await budgetResponse.json();
            const movementsData = await movementsResponse.json();
            console.log("MOVIMIENTOS:", movementsData);
            console.log("CATEGORÍA:", movementsData[0]?.idCategoria);
            const categoriesData = await categoriesResponse.json();

            setBudget(budgetData);

            const filteredMovements = movementsData.filter(
                    movement =>
                Number(movement.idPeriodo?.id) === Number(id)
            );

            setMovements(filteredMovements);
            setCategories(categoriesData);

        } catch (error) {
            console.error("Error cargando los datos:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const formatMoney = (amount) =>
        Number(amount || 0).toLocaleString("es-ES", {
            style: "currency",
            currency: "EUR"
        });

    const formatDate = (date) => {
        if (!date || date === "null") {
            return "Sin fecha final";
        }

        let fecha;

        if (/^\d{2}-\d{2}-\d{4}$/.test(date)) {
            const [dia, mes, año] = date.split("-");
            fecha = new Date(`${año}-${mes}-${dia}T00:00:00`);
        } else {
            fecha = new Date(`${date}T00:00:00`);
        }

        if (isNaN(fecha.getTime())) {
            return "Fecha no válida";
        }

        return fecha.toLocaleDateString("es-ES");
    };

    const getInputDate = (date) => {
        if (!date || date === "null") {
            return "";
        }

        if (typeof date === "number") {
            const d = new Date(date);

            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");

            return `${year}-${month}-${day}`;
        }

        if (typeof date === "string") {
            const value = date.split(" ")[0];

            if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
                const [day, month, year] = value.split("-");
                return `${year}-${month}-${day}`;
            }

            if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return value;
            }
        }

        return "";
    };

    const filteredMovements = movements.filter(movement => {
        const matchesName = String(movement.descripcion || "")
                .toLowerCase()
                .includes(searchName.toLowerCase().trim());

        const matchesDate = !searchDate ||
                getInputDate(movement.fecha) === searchDate;

        return matchesName && matchesDate;
    });

    const totalGastos = movements
            .filter(m => Number(m.idTipo) === 1)
            .reduce((total, m) => total + Number(m.cantidad || 0), 0);

    const totalIngresos = movements
            .filter(m => Number(m.idTipo) === 2)
            .reduce((total, m) => total + Number(m.cantidad || 0), 0);

    const restante = budget
            ? Number(budget.aGastar || 0) + totalIngresos - totalGastos
            : 0;

    const totalDisponible = Number(budget.aGastar || 0) + totalIngresos + Number(budget.restanteAnterior || 0);

    const progreso = totalDisponible > 0
            ? Math.max(
                    100 - (totalGastos / totalDisponible) * 100,
                    0
                    )
            : 0;

    const prevRestante = budget.restanteAnterior ?? 0;

    const openEditBudget = () => {
        setEditForm({
            nombre: budget.nombre,
            sueldo: budget.idSalario?.cantidad ?? "",
            porcentajeAhorro: budget.porcentajeAhorro ?? 0
        });

        setShowEditModal(true);
    };

    const handleEditBudget = async (e) => {
        e.preventDefault();

        try {
            const sueldo = Number(editForm.sueldo);
            const porcentaje = Number(editForm.porcentajeAhorro);

            const ahorrado = sueldo * porcentaje / 100;
            const aGastar = sueldo - ahorrado;

            const updatedBudget = {
                ...budget,
                nombre: editForm.nombre,
                idSalario: {
                    ...budget.idSalario,
                    cantidad: sueldo
                },
                porcentajeAhorro: porcentaje,
                ahorrado: ahorrado,
                aGastar: aGastar
            };

            const response = await fetch(
                    `${API_URL}/periods/save`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify(updatedBudget)
                    }
            );

            if (!response.ok) {
                throw new Error("No se ha podido actualizar el presupuesto.");
            }

            setShowEditModal(false);
            await loadData();

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    };

    const openDateModal = () => {
        setFinalDate(getInputDate(budget.fechaFin));
        setShowDateModal(true);
    };

    const handleSaveDate = async (e) => {
        e.preventDefault();

        try {
            const updatedBudget = {
                ...budget,
                fechaFin: finalDate || null
            };

            const response = await fetch(
                    `${API_URL}/periods/save`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify(updatedBudget)
                    }
            );

            if (!response.ok) {
                throw new Error("No se ha podido actualizar la fecha.");
            }

            setShowDateModal(false);
            await loadData();

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    };

    const openNewMovement = () => {
        setEditingMovement(null);

        setMovementForm({
            descripcion: "",
            fecha: new Date().toISOString().split("T")[0],
            tipo: "1",
            cantidad: "",
            categoria: ""
        });

        setCreateNewCategory(false);
        setNewCategoryName("");

        setShowMovementModal(true);
    };

    const openEditMovement = (movement) => {
        setEditingMovement(movement);

        setMovementForm({
            descripcion: movement.descripcion,
            fecha: getInputDate(movement.fecha),
            tipo: String(movement.idTipo),
            cantidad: movement.cantidad,
            categoria: movement.idCategoria?.id > 0
                    ? String(movement.idCategoria.id)
                    : "1"
        });

        setShowMovementModal(true);
    };

    const handleSaveMovement = async (e) => {
        e.preventDefault();

        try {
            const transaction = {
                id: editingMovement ? editingMovement.id : 0,

                idPeriodo: {
                    id: Number(id),
                    idUsuario: {
                        id: idUsuario
                    }
                },

                idCategoria: createNewCategory
                        ? {
                            nombre: newCategoryName,
                            idUsuario: Number(idUsuario)
                        }
                : {
                    id: Number(movementForm.categoria) > 0
                            ? Number(movementForm.categoria)
                            : 1
                },

                descripcion: movementForm.descripcion,
                cantidad: Number(movementForm.cantidad),
                idTipo: Number(movementForm.tipo),
                fecha: movementForm.fecha
            };

            const response = await fetch(
                    `${API_URL}/transactions/save`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify(transaction)
                    }
            );

            if (!response.ok) {
                throw new Error("No se ha podido guardar el movimiento.");
            }

            setShowMovementModal(false);
            await loadData();

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    };

    const openDeleteModal = (movement) => {
        setMovementToDelete(movement);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        if (deletingMovement) {
            return;
        }

        setShowDeleteModal(false);
        setMovementToDelete(null);
    };

    const handleDeleteMovement = async () => {
        if (!movementToDelete || deletingMovement) {
            return;
        }

        setDeletingMovement(true);

        try {
            const response = await fetch(
                    `${API_URL}/transactions/delete/${movementToDelete.id}`,
                    {
                        method: "DELETE",
                        headers
                    }
            );

            if (!response.ok) {
                throw new Error("No se ha podido eliminar el movimiento.");
            }

            setShowDeleteModal(false);
            setMovementToDelete(null);

            await loadData();

        } catch (error) {
            console.error(error);
            alert(error.message);

        } finally {
            setDeletingMovement(false);
        }
    };

    if (loading) {
        return (
                <main className="transactions-page">
                    <p>Cargando presupuesto...</p>
                </main>
                );
    }

    if (error) {
        return (
                <main className="transactions-page">
                    <p>{error}</p>
                    <button
                        className="secondary-button"
                        onClick={loadData}
                        >
                        Reintentar
                    </button>
                </main>
                );
    }

    if (!budget) {
        return null;
    }

    return (
            <main className="transactions-page">
            
                <section className="budget-summary">
            
                    <div className="budget-heading">
            
                        <div>
                            <span className="section-label">
                                DETALLE DEL PRESUPUESTO
                            </span>
            
                            <h2>{budget.nombre}</h2>
            
                            <p>
                                <i className="fa-regular fa-calendar"></i>
                                {formatDate(budget.fechaInicio)}
                                {" - "}
                                {budget.fechaFin
                                            ? formatDate(budget.fechaFin)
                                            : "Sin fecha final"}
                            </p>
                        </div>
            
                        <div className="budget-actions">
            
                            <button
                                className="secondary-button"
                                onClick={openEditBudget}
                                >
                                <i className="fa-solid fa-pen"></i>
                                Editar presupuesto
                            </button>
            
                            <button
                                className="secondary-button"
                                onClick={openDateModal}
                                >
                                <i className="fa-regular fa-calendar-check"></i>
                                {budget.fechaFin
                                            ? "Cambiar fecha final"
                                            : "Establecer fecha final"}
                            </button>
            
                        </div>
            
                    </div>
            
                    <div className="budget-stats">
            
                        <div className="stat-card">
                            <span>Porcentaje a ahorrar</span>
                            <strong>
                                {budget.porcentajeAhorro}%
                            </strong>
                        </div>
            
                        <div className="stat-card">
                            <span>Total ahorrado</span>
                            <strong>
                                {formatMoney(budget.ahorrado)}
                            </strong>
                        </div>
            
                        <div className="stat-card">
                            <span>A usar</span>
                            <strong>
                                {formatMoney(budget.aGastar)}
                            </strong>
                        </div>
            
                        <div className="stat-card">
                            <span>Prev. restante</span>
                            <strong className={prevRestante < 0 ? "negative" : ""}>
                                {formatMoney(prevRestante)}
                            </strong>
                        </div>
            
                    </div>
            
                    <div className="budget-progress">
            
                        <div className="progress-heading">
                            <span>Presupuesto disponible</span>
                            <strong>{progreso.toFixed(1)}%</strong>
                        </div>
            
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{width: `${progreso}%`}}
                                ></div>
                        </div>
            
                        <p>
                            {formatMoney(Math.max(totalDisponible - totalGastos, 0))} disponibles de{" "}
                            {formatMoney(totalDisponible)}.
                        </p>
            
                    </div>
            
                </section>
            
                <section className="movements-section">
            
                    <div className="movements-heading">
            
                        <div>
                            <h2>Movimientos</h2>
                            <p>
                                Consulta y administra tus ingresos y gastos.
                            </p>
                        </div>
            
                        <button
                            className="primary-button"
                            onClick={openNewMovement}
                            >
                            <i className="fa-solid fa-plus"></i>
                            Nuevo
                        </button>
            
                    </div>
            
                    <div className="movements-filters">
            
                        <input
                            type="text"
                            placeholder="Buscar movimiento por nombre..."
                            value={searchName}
                            onChange={e => setSearchName(e.target.value)}
                            />
            
                        <input
                            type="date"
                            value={searchDate}
                            onChange={e => setSearchDate(e.target.value)}
                            />
            
                        {(searchName || searchDate) && (
                            <button
                                type="button"
                                onClick={() => {
                                                    setSearchName("");
                                                    setSearchDate("");
                                                }}
                                >
                                Limpiar filtros
                            </button>
                                    )}
            
                    </div>
            
                    <div className="movements-list">
            
                        {movements.length === 0 ? (
                            <div className="empty-movements">
                                <i className="fa-solid fa-receipt"></i>
                                <h3>No hay movimientos</h3>
                                <p>
                                    Añade tu primer movimiento a este presupuesto.
                                </p>
                            </div>
                                    ) : filteredMovements.length === 0 ? (
                            <div className="empty-movements">
                                <i className="fa-solid fa-magnifying-glass"></i>
                                <h3>No se han encontrado movimientos</h3>
                                <p>
                                    Prueba con otro nombre o fecha.
                                </p>
                            </div>
                                    ) : (
                                    filteredMovements.map(movement => {

                                        const isIncome = Number(movement.idTipo) === 2;

                                        return (
                                        <article
                                            className="movement-card"
                                            key={movement.id}
                                            >
                            
                                            <div className={`movement-icon ${isIncome ? "ingreso" : "gasto"}`}>
                                                <i className={`fa-solid ${
                                                                        isIncome
                                                                        ? "fa-arrow-up"
                                                                        : "fa-arrow-down"
                                                                           }`}></i>
                                            </div>
                            
                                            <div className="movement-info">
                            
                                                <h3>{movement.descripcion}</h3>
                            
                                                <div className="movement-details">
                            
                                                    <span>
                                                        <i className="fa-regular fa-calendar"></i>
                                                        {formatDate(getInputDate(movement.fecha))}
                                                    </span>
                                                    <span>
                                                        <i className="fa-solid fa-tag"></i>
                                                        {movement.idCategoria?.nombre || "Sin categoría"}
                                                    </span>
                            
                                                    <span className={`movement-type ${isIncome ? "ingreso" : "gasto"}`}>
                                                        {isIncome ? "Ingreso" : "Gasto"}
                                                    </span>
                            
                                                </div>
                            
                                            </div>
                            
                                            <strong className={`movement-amount ${isIncome ? "ingreso" : "gasto"}`}>
                                                {isIncome ? "+" : "-"}
                                                {formatMoney(movement.cantidad)}
                                            </strong>
                            
                                            <div className="movement-actions">
                            
                                                <button
                                                    title="Editar movimiento"
                                                    onClick={() => openEditMovement(movement)}
                                                    >
                                                    <i className="fa-solid fa-pen"></i>
                                                </button>
                            
                                                <button
                                                    title="Eliminar movimiento"
                                                    onClick={() => openDeleteModal(movement)}
                                                    >
                                                    <i className="fa-solid fa-trash"></i>
                                                </button>
                            
                                            </div>
                            
                                        </article>
                                                );
                                    })
                                    )}
            
                    </div>
            
                    <button
                        className="primary-button"
                        onClick={openNewMovement}
                        style={{marginTop: "10px"}}
                        >
                        <i className="fa-solid fa-plus"></i>
                        Nuevo
                    </button>
            
                </section>
            
                {showEditModal && (
                            <div className="modal-overlay">
                        
                                <div className="modal">
                        
                                    <div className="modal-heading">
                                        <h2>Editar presupuesto</h2>
                        
                                        <button onClick={() => setShowEditModal(false)}>
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                        
                                    <form onSubmit={handleEditBudget}>
                        
                                        <label>Nombre del presupuesto</label>
                        
                                        <input
                                            type="text"
                                            required
                                            value={editForm.nombre}
                                            onChange={e => setEditForm({
                                                            ...editForm,
                                                            nombre: e.target.value
                                                        })}
                                            />
                        
                                        <label>Sueldo</label>
                        
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            required
                                            value={editForm.sueldo}
                                            onChange={e => setEditForm({
                                                            ...editForm,
                                                            sueldo: e.target.value
                                                        })}
                                            />
                        
                                        <label>Porcentaje de ahorro (%)</label>
                        
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            required
                                            value={editForm.porcentajeAhorro}
                                            onChange={e => setEditForm({
                                                            ...editForm,
                                                            porcentajeAhorro: e.target.value
                                                        })}
                                            />
                        
                                        <button
                                            type="submit"
                                            className="primary-button block-button"
                                            >
                                            Guardar cambios
                                        </button>
                        
                                    </form>
                        
                                </div>
                        
                            </div>
                            )}
            
                {showDateModal && (
                            <div className="modal-overlay">
                        
                                <div className="modal">
                        
                                    <div className="modal-heading">
                                        <h2>Fecha final del periodo</h2>
                        
                                        <button onClick={() => setShowDateModal(false)}>
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                        
                                    <form onSubmit={handleSaveDate}>
                        
                                        <label>Fecha de finalización</label>
                        
                                        <input
                                            type="date"
                                            min={getInputDate(budget.fechaInicio)}
                                            value={finalDate}
                                            onChange={e => setFinalDate(e.target.value)}
                                            />
                        
                                        <button
                                            type="submit"
                                            className="primary-button block-button"
                                            >
                                            Guardar fecha
                                        </button>
                        
                                        <button
                                            type="button"
                                            className="secondary-button block-button"
                                            onClick={() => setFinalDate("")}
                                            >
                                            Quitar fecha final
                                        </button>
                        
                                    </form>
                        
                                </div>
                        
                            </div>
                            )}
            
                {showMovementModal && (
                            <div className="modal-overlay">
                        
                                <div className="modal">
                        
                                    <div className="modal-heading">
                        
                                        <h2>
                                            {editingMovement
                                                            ? "Editar movimiento"
                                                            : "Nuevo movimiento"}
                                        </h2>
                        
                                        <button onClick={() => setShowMovementModal(false)}>
                                            <i className="fa-solid fa-xmark"></i>
                                        </button>
                        
                                    </div>
                        
                                    <form onSubmit={handleSaveMovement}>
                        
                                        <label>Nombre del movimiento</label>
                        
                                        <input
                                            type="text"
                                            required
                                            value={movementForm.descripcion}
                                            onChange={e => setMovementForm({
                                                            ...movementForm,
                                                            descripcion: e.target.value
                                                        })}
                                            />
                        
                                        <label>Tipo de movimiento</label>
                        
                                        <select
                                            value={movementForm.tipo}
                                            onChange={e => setMovementForm({
                                                            ...movementForm,
                                                            tipo: e.target.value,
                                                            categoria: "1"
                                                        })}
                                            >
                                            <option value="1">Gasto</option>
                                            <option value="2">Ingreso</option>
                                        </select>
                        
                                        <label>Cantidad (€)</label>
                        
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            required
                                            value={movementForm.cantidad}
                                            onChange={e => setMovementForm({
                                                            ...movementForm,
                                                            cantidad: e.target.value
                                                        })}
                                            />
                        
                                        <label>Fecha</label>
                        
                                        <input
                                            type="date"
                                            required
                                            value={movementForm.fecha}
                                            onChange={e => setMovementForm({
                                                            ...movementForm,
                                                            fecha: e.target.value
                                                        })}
                                            />
                        
                                        <label>Categoría</label>
                        
                                        <div className="new-category-checkbox">
                                            <label htmlFor="createNewCategory">
                                                Crear una categoría nueva
                                            </label>
                        
                                            <input
                                                type="checkbox"
                                                id="createNewCategory"
                                                checked={createNewCategory}
                                                onChange={(e) => {
                                                            setCreateNewCategory(e.target.checked);
                                                            setNewCategoryName("");

                                                            setMovementForm({
                                                                ...movementForm,
                                                                categoria: "1"
                                                            });
                                                        }}
                                                />
                                        </div>
                        
                                        {!createNewCategory ? (
                                                <select
                                                    value={movementForm.categoria ?? ""}
                                                    onChange={e => setMovementForm({
                                                                                        ...movementForm,
                                                                                        categoria: e.target.value
                                                                                    })}
                                                    >
                                
                                
                                                    {categories.map(category => (
                                                                            <option
                                                                                key={category.id}
                                                                                value={category.id}
                                                                                >
                                                                                {category.nombre}
                                                                            </option>
                                                                                    ))}
                                                </select>
                                                        ) : (
                                                <div className="new-category-form">
                                                    <label htmlFor="newCategoryName">
                                                        Nombre de la nueva categoría
                                                    </label>
                                
                                                    <input
                                                        id="newCategoryName"
                                                        type="text"
                                                        placeholder="Ej. Alimentación"
                                                        value={newCategoryName}
                                                        onChange={e => setNewCategoryName(e.target.value)}
                                                        required
                                                        />
                                                </div>
                                                        )}
                        
                                        <button
                                            type="submit"
                                            className="primary-button block-button"
                                            >
                                            {editingMovement
                                                            ? "Guardar cambios"
                                                            : "Añadir movimiento"}
                                        </button>
                        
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
                        
                                    <h2>¿Eliminar movimiento?</h2>
                        
                                    <p>
                                        ¿Estás seguro de que quieres eliminar
                                        <strong> {movementToDelete?.descripcion}</strong>?
                                    </p>
                        
                                    <p className="delete-warning">
                                        Esta acción no se puede deshacer.
                                    </p>
                        
                                    <div className="modal-actions">
                        
                                        <button
                                            type="button"
                                            className="cancel-btn"
                                            onClick={closeDeleteModal}
                                            disabled={deletingMovement}
                                            >
                                            Cancelar
                                        </button>
                        
                                        <button
                                            type="button"
                                            className="confirm-delete-btn"
                                            onClick={handleDeleteMovement}
                                            disabled={deletingMovement}
                                            >
                                            {deletingMovement ? "Eliminando..." : "Eliminar"}
                                        </button>
                        
                                    </div>
                        
                                </div>
                        
                            </div>
                            )}
            
            </main>
            );
}

export default Transactions;
