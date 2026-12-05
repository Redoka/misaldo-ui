
import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState(null);
    const timerRef = useRef(null);

    const showToast = useCallback((message, type = "success") => {
        clearTimeout(timerRef.current);

        setToast({ message, type });

        timerRef.current = setTimeout(() => {
            setToast(null);
        }, 3500);
    }, []);

    useEffect(() => {
        return () => clearTimeout(timerRef.current);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            {toast && (
                <div className={`app-toast ${toast.type}`} role="status">
                    <span className="toast-icon">
                        {toast.type === "success" ? "✓" : "!"}
                    </span>

                    <span>{toast.message}</span>

                    <button onClick={() => setToast(null)}>
                        ×
                    </button>
                </div>
            )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast debe utilizarse dentro de ToastProvider");
    }

    return context;
}
