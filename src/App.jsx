
import { useState } from "react";
import {
Routes,
        Route,
        Link,
        useNavigate,
        useLocation
} from "react-router-dom";
import { ToastProvider } from "./pages/components/Toast";
import "./style/toast.css";
import "./App.css";
import "./style/budgets.css";
import "./style/transactions.css";
import "./style/theme.css";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Budgets from "./pages/Budgets";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";
import PrivateRoute from "./pages/components/PrivateRoute";
import User from "./pages/User";
import Statistics from "./pages/Statistics";
import Dashboard from "./pages/Dashboard";

function App() {

    const navigate = useNavigate();
    const location = useLocation();

    const [showUserMenu, setShowUserMenu] = useState(false);

    return (
            <ToastProvider>
                <Routes>
            
                    <Route
                        path="/login"
                        element={ < LoginPage / > }
                        />
            
                    <Route
                        path="/register"
                        element={ < RegisterPage / > }
                        />
            
                    <Route
                        path="/*"
                        element={
                                    <PrivateRoute>
                        
                                        <div className="app-layout">
                        
                                            <header className="home-header">
                        
                                                <div className="header-top">
                        
                                                    <div className="header-brand">
                        
                                                        <div className="brand-icon">
                                                            <i className="fa-solid fa-wallet"></i>
                                                        </div>
                        
                                                        <span>MiSaldo</span>
                        
                                                    </div>
                        
                                                    <div className="user-menu">
                        
                                                        <button
                                                            className="user-menu-button"
                                                            onClick={() => setShowUserMenu(!showUserMenu)}
                                                            >
                                                            <div className="user-avatar">
                                                                <i className="fa-solid fa-user"></i>
                                                            </div>
                        
                                                            <i className="fa-solid fa-chevron-down"></i>
                                                        </button>
                        
                                                        {showUserMenu && (
                                                    <div className="user-dropdown">
                    
                                                        <button
                                                            onClick={() => {
                                                                                                    setShowUserMenu(false);
                                                                                                    navigate("/profile");
                                                                                                }}
                                                            >
                                                            <i className="fa-solid fa-user-gear"></i>
                                                            Mi perfil
                                                        </button>
                    
                                                        <button
                                                            onClick={() => {
                                                                                                    localStorage.removeItem("token");
                                                                                                    localStorage.removeItem("username");
                                                                                                    localStorage.removeItem("idUsuario");
                                                                                                    localStorage.removeItem("porcentajePorDefecto");

                                                                                                    window.location.href = "/login";
                                                                                                }}
                                                            >
                                                            <i className="fa-solid fa-right-from-bracket"></i>
                                                            Cerrar sesión
                                                        </button>
                    
                                                    </div>

                                                                                )}
                        
                                                    </div>
                        
                                                </div>
                        
                                                <div className="header-content">
                        
                                                    <span className="welcome-label">
                                                        BIENVENIDO DE NUEVO
                                                    </span>
                        
                                                    <h1>
                                                        ¡Hola, {localStorage.getItem("username")}!
                                                    </h1>
                        
                                                    <p>
                                                        Gestiona tus finanzas y presupuestos.
                                                    </p>
                        
                                                </div>
                        
                                                <nav className="header-navigation">
                        
                                                    <Link
                                                        className={`nav-item ${
                                                                                location.pathname === "/" ? "active" : ""
                                                                                }`}
                                                        to="/"
                                                        >
                                                    <i className="fa-solid fa-house"></i>
                                                    Inicio
                                                    </Link>
                        
                                                    <Link
                                                        className={`nav-item ${
                                                                                location.pathname.startsWith("/budgets") ||
                                                                                location.pathname.startsWith("/transactions")
                                                                                ? "active"
                                                                                : ""
                                                                                }`}
                                                        to="/budgets"
                                                        >
                                                    <i className="fa-solid fa-wallet"></i>
                                                    Presupuestos
                                                    </Link>
                        
                                                    <Link
                                                        className={`nav-item ${
                                                                                location.pathname.startsWith("/categories")
                                                                                ? "active"
                                                                                : ""
                                                                                }`}
                                                        to="/categories"
                                                        >
                                                    <i className="fa-solid fa-tags"></i>
                                                    Categorías
                                                    </Link>
                        
                                                    <Link
                                                        className={`nav-item ${
                                                                                location.pathname.startsWith("/statistics")
                                                                                ? "active"
                                                                                : ""
                                                                                }`}
                                                        to="/statistics"
                                                        >
                                                    <i className="fa-solid fa-chart-pie"></i>
                                                    Estadísticas
                                                    </Link>
                        
                                                </nav>
                        
                                            </header>
                        
                                            <Routes>
                        
                                                <Route
                                                    path="/"
                                                    element={ < Dashboard / > }
                                                    />
                        
                                                <Route
                                                    path="/profile"
                                                    element={ < User / > }
                                                    />
                        
                                                <Route
                                                    path="/budgets"
                                                    element={ < Budgets / > }
                                                    />
                        
                                                <Route
                                                    path="/categories"
                                                    element={ < Categories / > }
                                                    />
                        
                                                <Route
                                                    path="/transactions/:id"
                                                    element={ < Transactions / > }
                                                    />
                        
                                                <Route
                                                    path="/statistics"
                                                    element={ < Statistics / > }
                                                    />
                        
                                            </Routes>
                        
                                        </div>
                        
                                    </PrivateRoute>
                                    }
                                    />
                        
                            </Routes>
                        </ToastProvider>
                                                                );
                                                    }

                                                    export default App;
