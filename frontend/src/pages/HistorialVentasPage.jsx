import { useEffect, useState } from "react";
import {
  Ban,
  Calendar,
  CircleDollarSign,
  Search,
  ShoppingBasket,
} from "lucide-react";
import { api, formatPEN } from "../api/client";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

// Fecha local en formato YYYY-MM-DD, el que usa <input type="date">
const todayISO = () => new Date().toLocaleDateString("en-CA");

const METHOD_FILTERS = [
  "Todas",
  "Efectivo",
  "Débito",
  "Crédito",
  "Transferencia",
];

export default function HistorialVentasPage({ user }) {
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(todayISO);
  const [cerrada, setCerrada] = useState(false);
  const [kpis, setKpis] = useState({
    total_vendido: 0,
    boletas_completadas: 0,
    ticket_promedio: 0,
    productos_promedio: 0,
    anuladas_count: 0,
    anuladas_total: 0,
  });
  const [ventas, setVentas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [methodFilter, setMethodFilter] = useState("Todas");
  const [search, setSearch] = useState("");
  const [motivo, setMotivo] = useState("");
  const [voiding, setVoiding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadVentas = async (metodo = methodFilter, q = search) => {
    setLoading(true);
    try {
      const data = await api.getVentas({ metodo, q, fecha: day });
      setCerrada(data.cerrada);
      setKpis(data.kpis);
      setVentas(data.ventas || []);
      setSelectedId((prev) => {
        if (prev && data.ventas?.some((v) => v.id === prev)) return prev;
        return data.ventas?.[0]?.id ?? null;
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Error al cargar el historial de ventas",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVentas(methodFilter, search);
  }, [methodFilter, day]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadVentas(methodFilter, search);
  };

  const selectedVenta = ventas.find((v) => v.id === selectedId) || ventas[0];

  const handleVoid = async () => {
    if (!selectedVenta) return;
    setVoiding(true);
    setFeedback(null);
    try {
      const res = await api.anularVenta(
        selectedVenta.id,
        motivo.trim() || "Anulación desde historial de ventas"
      );
      setFeedback({ type: "success", message: res.message });
      setMotivo("");
      await loadVentas(methodFilter, search);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "No se pudo anular la boleta",
      });
    } finally {
      setVoiding(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-semibold text-light-on-surface tracking-tight">
            Historial de ventas
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-0.5">
            Consulta las boletas de cualquier día, filtra por método de pago o revisa
            el detalle.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2">
          <Calendar className="h-4 w-4 text-light-primary" />
          <input
            type="date"
            aria-label="Fecha del historial"
            value={day}
            max={todayISO()}
            onChange={(e) => {
              setDay(e.target.value || todayISO());
              setFeedback(null);
              setMotivo("");
            }}
            className="bg-transparent font-mono text-xs text-light-on-surface tabular-nums focus:outline-none cursor-pointer"
          />
        </div>
      </header>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Total vendido
            </h2>
            <CircleDollarSign className="h-5 w-5 text-light-primary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {formatPEN(kpis.total_vendido)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              {kpis.boletas_completadas} boletas completadas
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Ticket promedio
            </h2>
            <ShoppingBasket className="h-5 w-5 text-light-primary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {formatPEN(kpis.ticket_promedio)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              {kpis.productos_promedio} productos por boleta
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Boletas anuladas
            </h2>
            <Ban className="h-5 w-5 text-light-secondary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {kpis.anuladas_count}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              Equivalente a {formatPEN(kpis.anuladas_total)}
            </p>
          </div>
        </article>
      </section>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* Filtros */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full sm:w-80">
          <div className="relative flex items-center">
            <Search className="h-4 w-4 text-light-outline absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                setSearch(val);
                if (!val) loadVentas(methodFilter, "");
              }}
              placeholder="Buscar por Nº boleta o cajero..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {METHOD_FILTERS.map((filter) => {
            const active = methodFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setMethodFilter(filter)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tabla + Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-14 gap-2 text-light-on-surface-variant">
              <Spinner className="h-5 w-5 text-light-primary" />
              <span className="text-sm">Cargando boletas...</span>
            </div>
          ) : ventas.length === 0 ? (
            <div className="p-10 text-center text-sm text-light-on-surface-variant">
              No hay boletas registradas en esta fecha con estos filtros.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                    Boleta
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                    Hora
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                    Cajero
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                    Método
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container">
                {ventas.map((v) => {
                  const isSelected = selectedVenta?.id === v.id;
                  const isDone = v.estado === "completada";
                  return (
                    <tr
                      key={v.id}
                      onClick={() => setSelectedId(v.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-light-surface-container-low"
                          : "hover:bg-light-surface-container-low"
                      }`}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-light-primary font-bold">
                        {v.codigo}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-light-on-surface-variant tabular-nums">
                        {v.hora}
                      </td>
                      <td className="px-4 py-3 text-sm text-light-on-surface">
                        {v.cajero}
                      </td>
                      <td className="px-4 py-3 text-sm text-light-on-surface-variant">
                        {v.metodo_pago}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                            isDone
                              ? "bg-success-container text-on-success-container"
                              : "bg-light-error-container text-light-on-error-container"
                          }`}
                        >
                          {v.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm font-bold text-light-on-surface text-right tabular-nums">
                        {formatPEN(v.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Detalle de boleta */}
        <aside className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4">
          {!selectedVenta ? (
            <p className="py-8 text-center text-sm text-light-on-surface-variant">
              Selecciona una boleta para ver su detalle.
            </p>
          ) : (
            <>
              <header className="flex items-start justify-between gap-2 border-b border-light-outline-variant pb-3">
                <div>
                  <p className="text-xs font-semibold text-light-on-surface-variant">
                    Detalle de boleta
                  </p>
                  <h2 className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                    {selectedVenta.codigo}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold capitalize ${
                    selectedVenta.estado === "completada"
                      ? "bg-success-container text-on-success-container"
                      : "bg-light-error-container text-light-on-error-container"
                  }`}
                >
                  {selectedVenta.estado}
                </span>
              </header>

              <div className="grid grid-cols-2 gap-2 bg-light-surface-container-low rounded p-3 border border-light-outline-variant">
                <div>
                  <p className="text-[11px] font-semibold text-light-on-surface-variant">
                    Hora y cajero
                  </p>
                  <p className="text-sm text-light-on-surface tabular-nums">
                    {selectedVenta.hora} · {selectedVenta.cajero}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-light-on-surface-variant">
                    Método de pago
                  </p>
                  <p className="text-sm text-light-on-surface">
                    {selectedVenta.metodo_pago}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-light-on-surface mb-2">
                  Productos vendidos
                </h3>
                <ul className="divide-y divide-light-surface-container">
                  {selectedVenta.items?.map((it) => (
                    <li
                      key={it.id}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm text-light-on-surface">
                          {it.nombre}
                        </p>
                        <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                          {it.cantidad} × {formatPEN(it.precio_unitario)}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-light-on-surface tabular-nums">
                        {formatPEN(it.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-light-outline-variant pt-3 flex items-center justify-between">
                <span className="text-base font-semibold text-light-on-surface">
                  Total pagado
                </span>
                <span className="font-headline text-2xl font-semibold text-light-primary tabular-nums">
                  {formatPEN(selectedVenta.total)}
                </span>
              </div>

              {selectedVenta.motivo_anulacion && (
                <div className="rounded bg-light-error-container/60 px-3 py-2 text-xs text-light-on-error-container">
                  <strong>Motivo de anulación:</strong>{" "}
                  {selectedVenta.motivo_anulacion}
                </div>
              )}

              {selectedVenta.estado === "completada" && (
                <footer className="flex flex-col gap-2 pt-3 border-t border-light-surface-container">
                  {cerrada ? (
                    <p className="text-xs text-light-on-surface-variant text-right">
                      La caja de este día ya fue cerrada: no se puede anular.
                    </p>
                  ) : user.rol === "administrador" ? (
                    <>
                      <input
                        type="text"
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        placeholder="Motivo de anulación (opcional)..."
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-xs text-light-on-surface placeholder:text-light-outline focus:border-light-error focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVoid}
                        disabled={voiding}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-error-container text-light-on-error-container border border-light-error hover:bg-light-error hover:text-light-on-error text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {voiding && <Spinner className="h-4 w-4" />}
                        <span>{voiding ? "Anulando..." : "Anular boleta"}</span>
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-light-on-surface-variant text-right">
                      Solo un administrador puede anular boletas.
                    </p>
                  )}
                </footer>
              )}
            </>
          )}
        </aside>
      </section>
    </div>
  );
}