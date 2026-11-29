import {
  BarChart3,
  Calculator,
  ClipboardList,
  LogOut,
  ReceiptText,
} from "lucide-react";
import PrimaveraLogo from "./PrimaveraLogo";
import Spinner from "./Spinner";

const SELLER_NAV_ITEMS = [
  { id: "pos", label: "Punto de venta", Icon: Calculator },
  { id: "historial", label: "Historial de ventas", Icon: ReceiptText },
  { id: "cierre", label: "Resumen y cierre", Icon: ClipboardList },
];

const ADMIN_NAV_ITEMS = [
  { id: "admin", label: "Panel de administración", Icon: BarChart3 },
  ...SELLER_NAV_ITEMS,
];

export default function Sidebar({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  loggingOut,
}) {
  const today = new Date().toLocaleDateString("es-PE");
  const isAdmin = user.rol === "administrador";
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : SELLER_NAV_ITEMS;

  return (
    <aside className="w-full lg:w-60 shrink-0 bg-light-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant p-4 flex flex-col justify-between gap-6 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="flex items-center gap-2.5">
            <PrimaveraLogo className="w-9 h-9 shrink-0 shadow-xs" />
            <div>
              <p className="font-headline text-base font-semibold text-light-on-surface leading-tight">
                Minimarket Primavera
              </p>
              <p className="text-[11px] font-semibold text-light-on-surface-variant tracking-wide">
                Gestor de Ventas · Perú
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface"
          >
            {loggingOut ? <Spinner className="h-3.5 w-3.5" /> : <LogOut className="h-3.5 w-3.5" />}
            Salir
          </button>
        </div>

        <nav
          aria-label="Navegación principal"
          className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-semibold whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                  active
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:flex flex-col gap-3">
        <div className="flex flex-col gap-1 p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-light-primary">
              {user.rol}
            </span>
            {!isAdmin && (
              <span className="font-mono text-xs text-light-outline tabular-nums">
                Caja 1
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-light-on-surface truncate">
            {user.nombre}
          </p>
          <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
            {today}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer disabled:opacity-60"
        >
          {loggingOut ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          <span>{loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}</span>
        </button>
      </div>
    </aside>
  );
}