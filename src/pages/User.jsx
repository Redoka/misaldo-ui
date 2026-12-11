
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
faUser,
        faWallet,
        faPiggyBank,
        faLock,
        faPen,
        faSave,
        faXmark,
        faEye,
        faEyeSlash,
        faCheck,
        faCircleExclamation
        } from "@fortawesome/free-solid-svg-icons";

import "../style/user.css";

const API_URL = import.meta.env.VITE_API_URL;

function getUserIdFromToken(token) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return Number(payload.id);
    } catch {
        return null;
    }
}

function User() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingSalary, setSavingSalary] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [profileForm, setProfileForm] = useState({
        username: "",
        email: "",
        defaultPercent: 0
    });

    const [salaryForm, setSalaryForm] = useState({
        descripcion: "",
        cantidad: ""
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [editingProfile, setEditingProfile] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const userId = token ? getUserIdFromToken(token) : null;

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadUser = async () => {
        if (!token || !userId) {
            window.location.href = "/login";
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                    `${API_URL}/users/user/${userId}`,
                    {headers}
            );

            if (!response.ok) {
                throw new Error("No se han podido cargar los datos del usuario");
            }

            const data = await response.json();

            console.log("Salario recibido:", data.idSalario);
            console.log("Cantidad recibida:", data.idSalario?.cantidad);

            setUser(data);

            setProfileForm({
                username: data.username || "",
                email: data.email || "",
                defaultPercent: data.defaultPercent ?? 0
            });

            setSalaryForm({
                descripcion: data.idSalario?.descripcion || "",
                cantidad: data.idSalario?.id
                        ? String(data.idSalario.cantidad ?? "")
                        : ""
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const handleProfileChange = (e) => {
        const {name, value} = e.target;

        setProfileForm(prev => ({
                ...prev,
                [name]: name === "defaultPercent" ? value : value
            }));
    };

    const handleSalaryChange = (e) => {
        const {name, value} = e.target;

        setSalaryForm(prev => ({
                ...prev,
                [name]: value
            }));
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        const percent = Number(profileForm.defaultPercent);

        if (!profileForm.username.trim() || !profileForm.email.trim()) {
            setError("Completa todos los datos personales.");
            return;
        }

        if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
            setError("El porcentaje de ahorro debe estar entre 0 y 100.");
            return;
        }

        try {
            setSavingProfile(true);

            const response = await fetch(`${API_URL}/users/update`, {
                method: "PUT",
                headers,
                body: JSON.stringify({
                    id: userId,
                    username: profileForm.username.trim(),
                    email: profileForm.email.trim(),
                    defaultPercent: percent,
                    idSalario: user?.idSalario || null
                })
            });

            if (!response.ok) {
                throw new Error(await response.text() || "No se ha podido actualizar el perfil.");
            }
            localStorage.setItem("username", profileForm.username.trim());

            setEditingProfile(false);
            setMessage("Datos personales actualizados correctamente.");
            await loadUser();

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingProfile(false);
        }
    };


    const handleSavePercent = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        const percent = Number(profileForm.defaultPercent);

        if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
            setError("El porcentaje de ahorro debe estar entre 0 y 100.");
            return;
        }

        try {
            setSavingProfile(true);

            const response = await fetch(`${API_URL}/users/update`, {
                method: "PUT",
                headers,
                body: JSON.stringify({
                    id: userId,
                    username: user.username,
                    email: user.email,
                    defaultPercent: percent,
                    idSalario: user.idSalario || null
                })
            });

            if (!response.ok) {
                throw new Error(
                        await response.text() || "No se ha podido actualizar el porcentaje."
                        );
            }
            localStorage.setItem("porcentajePorDefecto", String(percent));
            setMessage("Porcentaje de ahorro actualizado correctamente.");
            await loadUser();

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingProfile(false);
        }
    };


    const handleSaveSalary = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        const descripcion = salaryForm.descripcion.trim();
        const cantidad = Number(salaryForm.cantidad);

        if (!descripcion) {
            setError("Introduce una descripción para el salario.");
            return;
        }

        if (!Number.isFinite(cantidad) || cantidad <= 0) {
            setError("Introduce una cantidad válida.");
            return;
        }

        try {
            setSavingSalary(true);

            const currentSalary = user?.idSalario;
            const sameDescription =
                    currentSalary?.id > 0 &&
                    currentSalary.descripcion?.trim().toLowerCase() ===
                    descripcion.toLowerCase();

            const salaryId = sameDescription ? currentSalary.id : 0;

            const response = await fetch(`${API_URL}/salaries/recurrent`, {
                method: "POST",
                headers,
                body: JSON.stringify({
                    id: salaryId,
                    descripcion,
                    cantidad,
                    idUsuario: {id: userId},
                    fechaCobrado: currentSalary?.fechaCobrado || null
                })
            });

            if (!response.ok) {
                throw new Error(await response.text() || "No se ha podido guardar el salario.");
            }

            setMessage(
                    sameDescription
                    ? "Salario recurrente actualizado correctamente."
                    : "Nuevo salario recurrente creado correctamente."
                    );

            await loadUser();

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingSalary(false);
        }
    };

    const handlePasswordChange = (e) => {
        const {name, value} = e.target;

        setPasswordForm(prev => ({
                ...prev,
                [name]: value
            }));
    };

    const handleSavePassword = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!passwordForm.currentPassword || !passwordForm.newPassword) {
            setError("Completa los campos de contraseña.");
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setError("La nueva contraseña debe tener al menos 8 caracteres.");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError("Las nuevas contraseñas no coinciden.");
            return;
        }

        try {
            setSavingPassword(true);

            const response = await fetch(`${API_URL}/users/update-password`, {
                method: "PUT",
                headers,
                body: JSON.stringify({
                    id: userId,
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            });

            if (!response.ok) {
                throw new Error(
                        await response.text() || "No se ha podido cambiar la contraseña."
                        );
            }

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setMessage("Contraseña actualizada correctamente.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingPassword(false);
        }
    };

    if (loading) {
        return (
                <div className="user-page">
                    <div className="user-loading">Cargando perfil...</div>
                </div>
                );
    }

    return (
            <div className="user-page">
                <div className="user-heading">
                    <div>
                        <h1>Mi perfil</h1>
                        <p>Gestiona tus datos personales y tu configuración financiera</p>
                    </div>
            
                    <div className="user-avatar">
                        <FontAwesomeIcon icon={faUser} />
                    </div>
                </div>
            
                {message && (
                                    <div className="user-message success">
                                        <FontAwesomeIcon icon={faCheck} />
                                        {message}
                                        <button onClick={() => setMessage("")}>
                                            <FontAwesomeIcon icon={faXmark} />
                                        </button>
                                    </div>
                                    )}
            
                {error && (
                            <div className="user-message error">
                                <FontAwesomeIcon icon={faCircleExclamation} />
                                {error}
                                <button onClick={() => setError("")}>
                                    <FontAwesomeIcon icon={faXmark} />
                                </button>
                            </div>
                            )}
            
                <div className="user-grid">
                    <section className="user-card">
                        <div className="user-card-heading">
                            <div className="user-card-icon blue">
                                <FontAwesomeIcon icon={faUser} />
                            </div>
            
                            <div>
                                <h2>Datos personales</h2>
                                <p>Información de tu cuenta</p>
                            </div>
            
                            {!editingProfile && (
                            <button
                                className="user-edit-button"
                                onClick={() => setEditingProfile(true)}
                                title="Editar perfil"
                                >
                                <FontAwesomeIcon icon={faPen} />
                            </button>
                                        )}
                        </div>
            
                        <form onSubmit={handleSaveProfile}>
                            <div className="user-field">
                                <label>Nombre de usuario</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={profileForm.username}
                                    onChange={handleProfileChange}
                                    disabled={!editingProfile}
                                    required
                                    />
                            </div>
            
                            <div className="user-field">
                                <label>Correo electrónico</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profileForm.email}
                                    onChange={handleProfileChange}
                                    disabled={!editingProfile}
                                    required
                                    />
                            </div>
            
                            {editingProfile && (
                            <div className="user-form-actions">
                                <button
                                    type="button"
                                    className="user-button secondary"
                                    onClick={() => {
                                                            setEditingProfile(false);
                                                            setProfileForm({
                                                                username: user.username || "",
                                                                email: user.email || "",
                                                                defaultPercent: user.defaultPercent ?? 0
                                                            });
                                                        }}
                                    >
                                    Cancelar
                                </button>
            
                                <button
                                    type="submit"
                                    className="user-button primary"
                                    disabled={savingProfile}
                                    >
                                    <FontAwesomeIcon icon={faSave} />
                                    {savingProfile ? "Guardando..." : "Guardar cambios"}
                                </button>
                            </div>
                                        )}
                        </form>
                    </section>
            
                    <section className="user-card">
                        <div className="user-card-heading">
                            <div className="user-card-icon green">
                                <FontAwesomeIcon icon={faWallet} />
                            </div>
            
                            <div>
                                <h2>Configuración financiera</h2>
                                <p>Valores predeterminados para tus presupuestos</p>
                            </div>
                        </div>
            
                        <form onSubmit={handleSaveSalary}>
                            <div className="user-subsection-title">
                                <FontAwesomeIcon icon={faWallet} />
                                <h3>Salario recurrente</h3>
                            </div>
            
                            <div className="user-field">
                                <label>Descripción</label>
                                <input
                                    type="text"
                                    name="descripcion"
                                    placeholder="Ej. Nómina"
                                    value={salaryForm.descripcion}
                                    onChange={handleSalaryChange}
                                    maxLength={100}
                                    required
                                    />
                            </div>
            
                            <div className="user-field">
                                <label>Cantidad mensual (€)</label>
                                <input
                                    type="number"
                                    name="cantidad"
                                    placeholder="1500"
                                    value={salaryForm.cantidad === "" ? "" : Number(salaryForm.cantidad).toFixed(2)}
                                    onChange={handleSalaryChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                    />
                            </div>
            
                            <button
                                type="submit"
                                className="user-button primary full"
                                disabled={savingSalary}
                                >
                                <FontAwesomeIcon icon={faSave} />
                                {savingSalary ? "Guardando..." : "Guardar salario"}
                            </button>
                        </form>
            
                        <div className="user-section-divider" />
            
                        <form onSubmit={handleSavePercent}>
                            <div className="user-subsection-title">
                                <FontAwesomeIcon icon={faPiggyBank} />
                                <h3>Ahorro recurrente</h3>
                            </div>
            
                            <div className="user-field">
                                <label>Porcentaje de ahorro habitual</label>
            
                                <div className="user-percent-input">
                                    <input
                                        type="number"
                                        name="defaultPercent"
                                        value={profileForm.defaultPercent}
                                        onChange={handleProfileChange}
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        required
                                        />
                                    <span>%</span>
                                </div>
                            </div>
            
                            <div className="user-savings-preview">
                                <div className="user-savings-track">
                                    <div
                                        className="user-savings-progress"
                                        style={{
                                                width: `${Math.min(
                                                        100,
                                                        Math.max(0, Number(profileForm.defaultPercent) || 0)
                                                        )}%`
                                            }}
                                        />
                                </div>
                                <span>{profileForm.defaultPercent || 0}% de ahorro</span>
                            </div>
            
                            <button
                                type="submit"
                                className="user-button primary full"
                                disabled={savingProfile}
                                >
                                <FontAwesomeIcon icon={faSave} />
                                {savingProfile ? "Guardando..." : "Guardar porcentaje"}
                            </button>
                        </form>
                    </section>
            
                    <section className="user-card user-security-card">
                        <div className="user-card-heading">
                            <div className="user-card-icon orange">
                                <FontAwesomeIcon icon={faLock} />
                            </div>
            
                            <div>
                                <h2>Seguridad</h2>
                                <p>Cambia la contraseña de tu cuenta</p>
                            </div>
                        </div>
            
                        <form onSubmit={handleSavePassword}>
                            <div className="user-field">
                                <label>Contraseña actual</label>
            
                                <div className="user-password-input">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        name="currentPassword"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        autoComplete="current-password"
                                        required
                                        />
            
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        aria-label="Mostrar u ocultar contraseña actual"
                                        >
                                        <FontAwesomeIcon icon={showCurrentPassword ? faEyeSlash : faEye} />
                                    </button>
                                </div>
                            </div>
            
                            <div className="user-field">
                                <label>Nueva contraseña</label>
            
                                <div className="user-password-input">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        name="newPassword"
                                        value={passwordForm.newPassword}
                                        onChange={handlePasswordChange}
                                        autoComplete="new-password"
                                        required
                                        />
            
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        aria-label="Mostrar u ocultar nueva contraseña"
                                        >
                                        <FontAwesomeIcon icon={showNewPassword ? faEyeSlash : faEye} />
                                    </button>
                                </div>
                            </div>
            
                            <div className="user-field">
                                <label>Confirmar nueva contraseña</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordForm.confirmPassword}
                                    onChange={handlePasswordChange}
                                    autoComplete="new-password"
                                    required
                                    />
                            </div>
            
                            <button
                                type="submit"
                                className="user-button primary"
                                disabled={savingPassword}
                                >
                                <FontAwesomeIcon icon={faLock} />
                                {savingPassword ? "Actualizando..." : "Cambiar contraseña"}
                            </button>
                        </form>
                    </section>
                </div>
            </div>
            );
}

export default User;

