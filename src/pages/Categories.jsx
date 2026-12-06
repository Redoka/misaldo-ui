import { useState, useEffect } from "react";
import "../style/categories.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
faUtensils,
        faCar,
        faHouse,
        faGamepad,
        faTag,
        faLock,
        faPlus,
        faPen,
        faTrash,
        faXmark
        } from "@fortawesome/free-solid-svg-icons";

const API_URL = import.meta.env.VITE_API_URL;

function getUserIdFromToken(token) {
    try {
        if (!token || typeof token !== "string") {
            return null;
        }

        const parts = token.split(".");

        if (parts.length !== 3 || !parts[1]) {
            return null;
        }

        const payload = parts[1];

        const base64 = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const decoded = JSON.parse(atob(base64));

        return decoded.id ? Number(decoded.id) : null;

    } catch (error) {
        console.error("Error leyendo el token:", error);
        return null;
    }
}

const defaultIcons = {
    "alimentación": faUtensils,
    "alimentacion": faUtensils,
    "transporte": faCar,
    "hogar": faHouse,
    "ocio": faGamepad
};

function getCategoryIcon(category) {
    if (Number(category.idUsuario) === 0) {
        const name = category.nombre.toLowerCase().trim();
        return defaultIcons[name] || faTag;
    }

    return faTag;
}

function Categories() {

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryToDelete, setCategoryToDelete] = useState(null);

    const [categoryName, setCategoryName] = useState("");
    const [searchName, setSearchName] = useState("");
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const idUsuario = token ? getUserIdFromToken(token) : null;

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadCategories = async () => {
        if (!idUsuario) {
            setError("No se ha podido identificar al usuario.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                    `${API_URL}/categories/user/${idUsuario}`,
                    {headers}
            );

            if (!response.ok) {
                throw new Error("No se pudieron cargar las categorías");
            }

            const data = await response.json();

            setCategories(data);

        } catch (error) {
            console.error(error);
            setError("Error cargando las categorías.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const openCreateModal = () => {
        setEditingCategory(null);
        setCategoryName("");
        setError("");
        setShowModal(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);
        setCategoryName(category.nombre);
        setError("");
        setShowModal(true);
    };

    const saveCategory = async (e) => {
        e.preventDefault();

        const nombre = categoryName.trim();

        if (!nombre) {
            setError("Introduce un nombre para la categoría.");
            return;
        }

        if (nombre.length > 50) {
            setError("El nombre no puede superar los 50 caracteres.");
            return;
        }

        const category = {
            id: editingCategory ? editingCategory.id : 0,
            idUsuario: idUsuario,
            nombre: nombre
        };

        try {
            const response = await fetch(
                    `${API_URL}/categories/save`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify(category)
                    }
            );

            if (!response.ok) {
                throw new Error("No se pudo guardar la categoría.");
            }

            setShowModal(false);
            setEditingCategory(null);
            setCategoryName("");

            await loadCategories();

        } catch (error) {
            console.error(error);
            setError("No se pudo guardar la categoría.");
        }
    };

    const openDeleteModal = (category) => {
        setCategoryToDelete(category);
        setShowDeleteModal(true);
    };

    const deleteCategory = async () => {
        if (!categoryToDelete) {
            return;
        }

        try {
            const response = await fetch(
                    `${API_URL}/categories/delete/${categoryToDelete.id}`,
                    {
                        method: "DELETE",
                        headers
                    }
            );

            if (!response.ok) {
                throw new Error("No se pudo eliminar la categoría.");
            }

            setShowDeleteModal(false);
            setCategoryToDelete(null);

            await loadCategories();

        } catch (error) {
            console.error(error);
            setError("No se pudo eliminar la categoría.");
            setShowDeleteModal(false);
        }
    };

    const filteredCategories = categories.filter(category =>
        String(category.nombre || "")
                .toLowerCase()
                .includes(searchName.toLowerCase())
    );

    const defaultCategories = filteredCategories.filter(
            c => Number(c.idUsuario) === 0
    );

    const personalCategories = filteredCategories.filter(
            c => Number(c.idUsuario) !== 0
    );

    return (
            <div className="categories-page">
            
                <div className="categories-heading">
                    <div>
                        <h1>Mis categorías</h1>
                        <p>
                            Organiza tus movimientos a tu manera.
                        </p>
                    </div>
            
                    <div className="categories-count">
                        <strong>{categories.length}</strong>
                        <span>Categorías en total</span>
                    </div>
                </div>
            
                <div className="categories-toolbar">
                    <button
                        className="category-create-button"
                        onClick={openCreateModal}
                        >
                        <FontAwesomeIcon icon={faPlus} />
                        Nuevo
                    </button>
            
                    <div className="categories-search">
                        <input
                            type="text"
                            placeholder="Buscar categoría por nombre..."
                            value={searchName}
                            onChange={e => setSearchName(e.target.value)}
                            />
            
                        {searchName && (
                            <button
                                onClick={() => setSearchName("")}
                                title="Limpiar búsqueda"
                                >
                                <FontAwesomeIcon icon={faXmark} />
                            </button>
                                    )}
                    </div>
                </div>
            
                {error && (
                            <div className="category-error">
                                {error}
                            </div>
                            )}
            
                {loading ? (
                            <div className="categories-empty">
                                Cargando categorías...
                            </div>
                            ) : (
                            <>
                            <section className="category-section">
                        
                                <div className="category-section-heading">
                                    <h2>Predeterminadas</h2>
                                    <span className="category-protected-label">
                                        4 protegidas
                                    </span>
                                </div>
                        
                                {defaultCategories.length === 0 ? (
                                                        <div className="categories-empty">
                                                            No se han encontrado categorías predeterminadas.
                                                        </div>
                                                        ) : (
                                                <div className="categories-grid">
                                        
                                                    {defaultCategories.map(category => (
                                                                                    <div
                                                                                        className="category-card default-category"
                                                                                        key={category.id}
                                                                                        >
                                                                                        <div className="category-card-top">
                                                                        
                                                                                            <div className="category-icon">
                                                                                                <FontAwesomeIcon
                                                                                                    icon={getCategoryIcon(category)}
                                                                                                    />
                                                                                            </div>
                                                                        
                                                                                            <FontAwesomeIcon
                                                                                                icon={faLock}
                                                                                                className="category-lock"
                                                                                                title="Categoría protegida"
                                                                                                />
                                                                        
                                                                                        </div>
                                                                        
                                                                                        <div className="category-card-info">
                                                                                            <h3>{category.nombre}</h3>
                                                                                            <span>Predeterminada</span>
                                                                                        </div>
                                                                                    </div>
                                                                                    ))}
                                        
                                                </div>
                                                )}
                        
                            </section>
                        
                            <section className="category-section">
                        
                                <div className="category-section-heading">
                                    <h2>Mis categorías</h2>
                                    <span className="category-personal-label">
                                        Personalizadas
                                    </span>
                                </div>
                        
                                {personalCategories.length === 0 ? (
                                                <div className="categories-empty">
                                                    {searchName ? (
                                                                                <>
                                                                                <FontAwesomeIcon icon={faTag} />
                                                                                <h3>No se han encontrado categorías</h3>
                                                                                <p>Prueba con otro nombre.</p>
                                                                                </>
                                                                                ) : (
                                                                        <>
                                                                        <FontAwesomeIcon icon={faTag} />
                                                                        <h3>Aún no tienes categorías propias</h3>
                                                                        <p>
                                                                            Crea una categoría para organizar
                                                                            mejor tus movimientos.
                                                                        </p>
                                                                        </>
                                                                        )}
                                                </div>
                                                ) : (
                                                <div className="categories-list">
                                        
                                                    {personalCategories.map(category => (
                                                                                    <div
                                                                                        className="category-card personal-category"
                                                                                        key={category.id}
                                                                                        >
                                                                        
                                                                                        <div className="category-icon">
                                                                                            <FontAwesomeIcon icon={faTag} />
                                                                                        </div>
                                                                        
                                                                                        <div className="category-card-info">
                                                                                            <h3>{category.nombre}</h3>
                                                                                            <span>Categoría personal</span>
                                                                                        </div>
                                                                        
                                                                                        <div className="category-actions">
                                                                        
                                                                                            <button
                                                                                                className="category-edit-button"
                                                                                                title="Editar categoría"
                                                                                                onClick={() => openEditModal(category)}
                                                                                                >
                                                                                                <FontAwesomeIcon icon={faPen} />
                                                                                            </button>
                                                                        
                                                                                            <button
                                                                                                className="category-delete-button"
                                                                                                title="Eliminar categoría"
                                                                                                onClick={() => openDeleteModal(category)}
                                                                                                >
                                                                                                <FontAwesomeIcon icon={faTrash} />
                                                                                            </button>
                                                                        
                                                                                        </div>
                                                                                    </div>
                                                                                    ))}
                                        
                                                </div>
                                                )}                        
                            </section>
                            <div style={{display: "flex", justifyContent: "center"}}>
                                <button
                                    className="category-create-button"
                                    onClick={openCreateModal}
                                    >
                                    <FontAwesomeIcon icon={faPlus} />
                                    Nuevo
                                </button>
                            </div>
                            </>
                            )}
            
                {showModal && (
                            <div
                                className="category-modal-overlay"
                                onClick={() => setShowModal(false)}
                                >
                                <div
                                    className="category-modal"
                                    onClick={e => e.stopPropagation()}
                                    >
                        
                                    <div className="category-modal-heading">
                                        <h2>
                                            {editingCategory
                                                            ? "Editar categoría"
                                                            : "Nueva categoría"}
                                        </h2>
                        
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="category-close-button"
                                            >
                                            <FontAwesomeIcon icon={faXmark} />
                                        </button>
                                    </div>
                        
                                    <form onSubmit={saveCategory}>
                        
                                        <label htmlFor="categoryName">
                                            Nombre de la categoría
                                        </label>
                        
                                        <input
                                            id="categoryName"
                                            type="text"
                                            placeholder="Ej. Mascotas"
                                            value={categoryName}
                                            onChange={e => setCategoryName(e.target.value)}
                                            maxLength={50}
                                            autoFocus
                                            />
                        
                                        {error && (
                                                <p className="category-error">
                                                    {error}
                                                </p>
                                                        )}
                        
                                        <div className="category-modal-actions">
                        
                                            <button
                                                type="button"
                                                className="category-cancel-button"
                                                onClick={() => setShowModal(false)}
                                                >
                                                Cancelar
                                            </button>
                        
                                            <button
                                                type="submit"
                                                className="category-save-button"
                                                >
                                                Guardar
                                            </button>
                        
                                        </div>
                        
                                    </form>
                                </div>
                            </div>
                            )}
            
                {showDeleteModal && categoryToDelete && (
                            <div
                                className="category-modal-overlay"
                                onClick={() => setShowDeleteModal(false)}
                                >
                                <div
                                    className="category-modal category-delete-modal"
                                    onClick={e => e.stopPropagation()}
                                    >
                        
                                    <div className="category-delete-icon">
                                        <FontAwesomeIcon icon={faTrash} />
                                    </div>
                        
                                    <h2>Eliminar categoría</h2>
                        
                                    <p>
                                        ¿Seguro que quieres eliminar
                                        <strong> {categoryToDelete.nombre}</strong>?
                                    </p>
                        
                                    <p>
                                        Esta acción no se puede deshacer.
                                    </p>
                        
                                    <div className="category-modal-actions">
                        
                                        <button
                                            className="category-cancel-button"
                                            onClick={() => setShowDeleteModal(false)}
                                            >
                                            Cancelar
                                        </button>
                        
                                        <button
                                            className="category-confirm-delete-button"
                                            onClick={deleteCategory}
                                            >
                                            Eliminar
                                        </button>
                        
                                    </div>
                        
                                </div>
                            </div>
                            )}
            
            </div>
            );
}

export default Categories;
