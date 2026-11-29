import { LogOut, Store } from "lucide-react";
import Spinner from "./Spinner";

export default function Navbar({ user, onLogout, loggingOut }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-xs">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
              Minimarket Primavera
            </span>
            <p className="hidden text-xs text-slate-500 sm:block">
              Sistema de Gestión
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-sm text-slate-600">{user.nombre}</span>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              {user.rol}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <Spinner className="h-4 w-4 text-slate-500" />
            ) : (
              <LogOut className="h-4 w-4 text-slate-500" />
            )}
            <span>{loggingOut ? "Saliendo..." : "Cerrar sesión"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
