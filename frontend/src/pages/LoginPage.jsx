import { useState } from "react";
import Alert from "../components/Alert";
import PrimaveraLogo from "../components/PrimaveraLogo";
import Spinner from "../components/Spinner";
import { api } from "../api/client";

export default function LoginPage({ onLoginSuccess, initialNotice }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(username.trim(), password);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-light-primary bg-cover bg-center px-4 py-16"
      style={{ backgroundImage: "url('/login-bg.svg')" }}
    >
      <div className="relative z-10 w-full max-w-sm mt-12">
        <div className="rounded-xl border border-light-outline-variant/80 bg-light-surface-container-lowest/95 p-7 shadow-xl backdrop-blur-sm">
          <div className="mb-6 text-center">
            <PrimaveraLogo className="mx-auto mb-3 h-14 w-14 shadow-sm" />
            <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
              Minimarket Primavera
            </h1>
            <p className="mt-1 text-xs font-medium text-light-on-surface-variant">
              Gestor de Ventas · Caja en Soles (S/.)
            </p>
          </div>

          <div className="space-y-3">
            {initialNotice && !error && (
              <Alert type="success" message={initialNotice} />
            )}
            {error && (
              <Alert
                type="error"
                message={error}
                onClose={() => setError("")}
              />
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold text-light-on-surface"
              >
                Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. admin o vendedor1"
                className="mt-1.5 block w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-light-on-surface"
              >
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 block w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container focus:outline-none focus:ring-2 focus:ring-light-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loading && <Spinner className="h-4 w-4 text-light-on-primary" />}
              <span>{loading ? "Ingresando..." : "Ingresar a caja"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
