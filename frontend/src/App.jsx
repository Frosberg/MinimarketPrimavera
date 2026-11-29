import { useEffect, useState } from "react";
import { api } from "./api/client";
import Sidebar from "./components/Sidebar";
import Spinner from "./components/Spinner";
import LoginPage from "./pages/LoginPage";
import PuntoDeVentaPage from "./pages/PuntoDeVentaPage";
import HistorialVentasPage from "./pages/HistorialVentasPage";
import ResumenCierrePage from "./pages/ResumenCierrePage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("pos");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const handleExpiredSession = () => {
      setUser(null);
      setActiveTab("pos");
      setNotice("Tu sesión expiró. Inicia sesión para continuar.");
    };

    window.addEventListener("auth:session-expired", handleExpiredSession);
    return () =>
      window.removeEventListener("auth:session-expired", handleExpiredSession);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getMe()
      .then((data) => {
        if (active) {
          setUser(data.user);
          setActiveTab(data.user.rol === "administrador" ? "admin" : "pos");
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.logout();
    } finally {
      setLoggingOut(false);
      setUser(null);
      setActiveTab("pos");
      setNotice("Sesión cerrada correctamente");
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-light-surface text-light-on-surface-variant">
        <Spinner className="h-6 w-6 text-light-primary" />
        <p className="text-sm">Cargando Minimarket Primavera...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        initialNotice={notice}
        onLoginSuccess={(loggedUser) => {
          setNotice("");
          setUser(loggedUser);
          setActiveTab(loggedUser.rol === "administrador" ? "admin" : "pos");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {user.rol === "administrador" ? (
          <AdminDashboardPage />
        ) : (
          <>
            {activeTab === "pos" && <PuntoDeVentaPage />}
            {activeTab === "historial" && <HistorialVentasPage user={user} />}
            {activeTab === "cierre" && <ResumenCierrePage user={user} />}
          </>
        )}
      </main>
    </div>
  );
}
