import { useState } from "react";
import { Database, ShieldCheck, UserCheck } from "lucide-react";
import Alert from "../components/Alert";
import Navbar from "../components/Navbar";
import Spinner from "../components/Spinner";
import { api } from "../api/client";

export default function PanelPage({ user, onLogout }) {
  const [loggingOut, setLoggingOut] = useState(false);

  const [adminLoading, setAdminLoading] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState(null);

  const [dbLoading, setDbLoading] = useState(false);
  const [dbFeedback, setDbFeedback] = useState(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.logout();
    } finally {
      setLoggingOut(false);
      onLogout();
    }
  };

  const handleCheckAdmin = async () => {
    setAdminLoading(true);
    setAdminFeedback(null);
    try {
      const data = await api.checkAdminAccess();
      setAdminFeedback({ type: "success", message: data.message });
    } catch (err) {
      setAdminFeedback({
        type: "error",
        message: err.message || "No se pudo verificar el acceso",
      });
    } finally {
      setAdminLoading(false);
    }
  };

  const handleCheckDb = async () => {
    setDbLoading(true);
    setDbFeedback(null);
    try {
      const data = await api.checkDbHealth();
      setDbFeedback({ type: "success", message: data.message });
    } catch (err) {
      setDbFeedback({
        type: "error",
        message: err.message || "Error de conexión con la base de datos",
      });
    } finally {
      setDbLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} onLogout={handleLogout} loggingOut={loggingOut} />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Bienvenido, {user.nombre}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Sesión iniciada como{" "}
            <span className="font-medium text-slate-700">@{user.username}</span>{" "}
            con rol{" "}
            <span className="font-medium capitalize text-emerald-700">
              {user.rol}
            </span>
            .
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Zona de Administrador
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Comprueba el control de acceso basado en roles. Solo los usuarios
                con rol <span className="font-medium text-slate-700">administrador</span>{" "}
                tienen permiso.
              </p>

              {adminFeedback && (
                <div className="mt-4">
                  <Alert
                    type={adminFeedback.type}
                    message={adminFeedback.message}
                    onClose={() => setAdminFeedback(null)}
                  />
                </div>
              )}
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleCheckAdmin}
                disabled={adminLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {adminLoading && <Spinner className="h-4 w-4 text-white" />}
                <span>
                  {adminLoading ? "Verificando..." : "Probar zona de administrador"}
                </span>
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Database className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Estado del Sistema
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Verifica la conectividad en tiempo real entre la API REST en Flask
                y la base de datos PostgreSQL.
              </p>

              {dbFeedback && (
                <div className="mt-4">
                  <Alert
                    type={dbFeedback.type}
                    message={dbFeedback.message}
                    onClose={() => setDbFeedback(null)}
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCheckDb}
                disabled={dbLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {dbLoading && <Spinner className="h-4 w-4 text-slate-500" />}
                <span>{dbLoading ? "Comprobando..." : "Probar base de datos"}</span>
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                Cuenta activa
              </span>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
