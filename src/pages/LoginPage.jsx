import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/login.css";


function LoginPage() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        password: ""
    });

    const API_URL = import.meta.env.VITE_API_URL;

//    const login = async () => {
//        try {
//            const res = await fetch(`${API_URL}/users/login`, {
//                method: "POST",
//                headers: {
//                    "Content-Type": "application/json"
//                },
//                body: JSON.stringify(form)
//            });
//
//            if (!res.ok) {
//                throw new Error("Login failed");
//            }
//
//            const token  = await res.text();
//
//            console.log("Respuesta del backend:", token);
//            console.log("Tipo de respuesta:", res.headers.get("content-type"));
//
//            const parts = token?.split(".");
//
//            if (!token || parts.length !== 3 || !parts[1]) {
//                throw new Error("Token JWT no válido");
//            }
//
//            const payloadBase64 = parts[1]
//                    .replace(/-/g, "+")
//                    .replace(/_/g, "/");
//
//            const payload = JSON.parse(atob(payloadBase64));
//
//            localStorage.setItem("token", token);
//            localStorage.setItem("username", payload.sub);
//            localStorage.setItem("idUsuario", payload.id);
//            localStorage.setItem("porcentajePorDefecto", payload.porcentaje_por_defecto);
//
//            navigate("/");
//
//        } catch (err) {
//            console.error(err);
//            alert("Usuario o contraseña incorrecta");
//        }
//    };

    const login = async () => {
        try {
            const res = await fetch(`${API_URL}/users/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            });

            console.log("HTTP status:", res.status);
            console.log("HTTP OK:", res.ok);
            console.log("URL:", res.url);

            const respuesta = await res.text();

            console.log("Longitud respuesta:", respuesta.length);
            console.log("Respuesta:", respuesta || "[VACÍA]");

            if (!res.ok) {
                throw new Error(respuesta || "Error en login");
            }

            if (!respuesta) {
                throw new Error("El backend ha devuelto una respuesta vacía");
            }

            const token = respuesta;
            const parts = token.split(".");

            if (parts.length !== 3) {
                throw new Error("El formato JWT no es válido");
            }

            const payloadBase64 = parts[1]
                    .replace(/-/g, "+")
                    .replace(/_/g, "/");

            const payload = JSON.parse(atob(payloadBase64));

            localStorage.setItem("token", token);
            localStorage.setItem("username", payload.sub);
            localStorage.setItem("idUsuario", payload.id);
            localStorage.setItem("porcentajePorDefecto", payload.porcentaje_por_defecto);

            navigate("/");

        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };

    return (
            <div className="login-container">
                <div className="login-box">
            
                    <h2 className="login-title">Login</h2>
            
                    <input
                        className="login-input"
                        placeholder="username"
                        onChange={e =>
                                setForm({...form, username: e.target.value})
                                                                                                        }
                        />
            
                    <input
                        className="login-input"
                        type="password"
                        placeholder="password"
                        onChange={e =>
                                setForm({...form, password: e.target.value})
                                                                                                        }
                        />
            
                    <button className="login-button" onClick={login}>
                        Login
                    </button>
            
                    <p
                        className="login-register"
                        onClick={() => navigate("/register")}>
                        Don't have an account? Register
                    </p>
            
                </div>
            </div>
            );
}

export default LoginPage;