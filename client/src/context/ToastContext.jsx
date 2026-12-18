import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2Icon, HeartIcon } from "../components/Icons.jsx";

const ToastContext = createContext({ push: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const push = useCallback((message, tone = "success") => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, message, tone }]);
    setTimeout(() => {
      setItems((s) => s.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div aria-live="polite" className="toast-stack">
        {items.map((t) => (
          <div key={t.id} className="toast-item">
            {t.tone === "heart" ? (
              <HeartIcon filled size={16} className="toast-icon-heart" />
            ) : (
              <CheckCircle2Icon size={16} className="toast-icon-check" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
