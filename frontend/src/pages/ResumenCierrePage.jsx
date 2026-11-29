import { useEffect, useState } from "react";
import {
  Banknote,
  CreditCard,
  Lock,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { api, formatPEN } from "../api/client";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

export default function ResumenCierrePage({ user }) {
  const [loading, setLoading] = useState(true);
  const [resumen, setResumen] = useState(null);
  const [countedCash, setCountedCash] = useState("");
  const [observacion, setObservacion] = useState("");
  const [closing, setClosing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadResumen = async () => {
    setLoading(true);
    try {
      const data = await api.getCierreResumen();
      setResumen(data);
      if (data.cierre) {
        setCountedCash(String(data.cierre.efectivo_contado));
        setObservacion(data.cierre.observacion || "");
      } else {
        setCountedCash(String(data.kpis.efectivo_esperado));
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Error al cargar el resumen diario",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumen();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-light-on-surface-variant">
        <Spinner className="h-5 w-5 text-light-primary" />
        <span className="text-sm">Calculando resumen del día...</span>
      </div>
    );
  }

  if (!resumen) {
    return (
      <Alert
        type="error"
        message={feedback?.message || "No se pudo cargar el resumen"}
      />
    );
  }

  const { kpis, desglose_metodos, top_productos, cerrada, fecha } = resumen;
  const diff = (Number(countedCash) || 0) - kpis.efectivo_esperado;

  const handleCloseRegister = async () => {
    setClosing(true);
    setFeedback(null);
    try {
      const res = await api.registrarCierre({
        fondo_inicial: kpis.fondo_inicial,
        efectivo_contado: Number(countedCash) || 0,
        observacion,
      });
      setFeedback({ type: "success", message: res.message });
      await loadResumen();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "No se pudo registrar el cierre",
      });
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-semibold text-light-on-surface tracking-tight">
            Resumen y cierre diario
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-0.5">
            Balance de ventas del día y arqueo de efectivo para cerrar la
            jornada.
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded text-xs font-semibold ${
            cerrada
              ? "bg-success-container text-on-success-container"
              : "bg-warning-container text-on-warning-container"
          }`}
        >
          {cerrada
            ? `Caja cerrada · ${fecha}`
            : "Caja abierta · Pendiente de cierre"}
        </span>
      </header>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* 4 KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Ventas totales del día
            </h2>
            <TrendingUp className="h-5 w-5 text-light-primary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-primary tabular-nums">
              {formatPEN(kpis.total_ventas)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              {kpis.boletas_validas} boletas válidas
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Efectivo esperado
            </h2>
            <Banknote className="h-5 w-5 text-light-primary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {formatPEN(kpis.efectivo_esperado)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              Incluye {formatPEN(kpis.fondo_inicial)} de fondo inicial
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Pagos electrónicos
            </h2>
            <CreditCard className="h-5 w-5 text-light-primary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {formatPEN(kpis.pagos_electronicos)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              {kpis.ops_electronicas} operaciones electrónicas
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-light-on-surface-variant">
              Boletas anuladas
            </h2>
            <Receipt className="h-5 w-5 text-light-secondary" />
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-light-on-surface tabular-nums">
              {formatPEN(kpis.anuladas_total)}
            </p>
            <p className="text-xs text-light-on-surface-variant mt-1">
              {kpis.anuladas_count} boletas descontadas
            </p>
          </div>
        </article>
      </section>

      {/* Desglose + Arqueo */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 flex flex-col gap-6">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="px-4 py-3 border-b border-light-outline-variant bg-light-surface-container-low">
              <h2 className="text-base font-semibold text-light-on-surface">
                Desglose por método de pago
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface-variant">
                    Método
                  </th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface-variant text-right">
                    Boletas
                  </th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface-variant text-right">
                    Participación
                  </th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface-variant text-right">
                    Total vendido
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container">
                {desglose_metodos.map((row) => (
                  <tr key={row.metodo}>
                    <td className="px-4 py-3 text-sm text-light-on-surface">
                      {row.metodo}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-light-on-surface-variant text-right tabular-nums">
                      {row.boletas}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-light-on-surface-variant text-right tabular-nums">
                      {row.participacion}%
                    </td>
                    <td className="px-4 py-3 font-mono text-sm font-bold text-light-on-surface text-right tabular-nums">
                      {formatPEN(row.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="px-4 py-3 border-b border-light-outline-variant bg-light-surface-container-low">
              <h2 className="text-base font-semibold text-light-on-surface">
                Productos más vendidos hoy
              </h2>
            </div>
            {top_productos.length === 0 ? (
              <p className="p-6 text-center text-sm text-light-on-surface-variant">
                Aún no hay productos vendidos en la jornada de hoy.
              </p>
            ) : (
              <ul className="divide-y divide-light-surface-container">
                {top_productos.map((p) => (
                  <li
                    key={p.nombre}
                    className="px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm text-light-on-surface">{p.nombre}</p>
                      <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                        {p.unidades} unidades vendidas
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold text-light-primary tabular-nums">
                      {formatPEN(p.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Arqueo y cierre */}
        <article className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4">
          <header className="border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              Arqueo y cierre de caja
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-0.5">
              Caja 1 · {user.nombre}
            </p>
          </header>

          <div className="flex flex-col gap-2 bg-light-surface-container-low border border-light-outline-variant rounded p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-light-on-surface-variant">
                Fondo inicial de caja
              </span>
              <span className="font-mono font-bold text-light-on-surface tabular-nums">
                {formatPEN(kpis.fondo_inicial)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-light-on-surface-variant">
                Ventas en efectivo del día
              </span>
              <span className="font-mono font-bold text-light-primary tabular-nums">
                +{formatPEN(kpis.ventas_efectivo)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
              <span className="text-base font-semibold text-light-on-surface">
                Efectivo esperado
              </span>
              <span className="font-mono text-lg font-bold text-light-on-surface tabular-nums">
                {formatPEN(kpis.efectivo_esperado)}
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-light-on-surface">
              Efectivo contado en gaveta
            </span>
            <input
              type="number"
              min="0"
              step="0.10"
              disabled={cerrada}
              value={countedCash}
              onChange={(e) => setCountedCash(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-mono text-sm font-bold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums disabled:opacity-70"
            />
            <span className="text-xs text-light-on-surface-variant">
              Ingresa el total físico de billetes y monedas
            </span>
          </label>

          <div
            className={`flex items-center justify-between px-3 py-2.5 rounded ${
              diff === 0
                ? "bg-success-container text-on-success-container"
                : diff > 0
                ? "bg-warning-container text-on-warning-container"
                : "bg-light-error-container text-light-on-error-container"
            }`}
          >
            <span className="text-xs font-semibold">Diferencia de arqueo</span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {Math.abs(diff) < 0.01
                ? "S/. 0.00 · Cuadrado"
                : diff > 0
                ? `+${formatPEN(diff)} · Sobrante`
                : `-${formatPEN(Math.abs(diff))} · Faltante`}
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-light-on-surface">
              Observación de cierre (opcional)
            </span>
            <textarea
              rows="2"
              disabled={cerrada}
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              placeholder="Ej. Sin novedades en turno tarde..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-70"
            />
          </label>

          <footer className="flex flex-col gap-2 pt-2 border-t border-light-surface-container">
            <button
              type="button"
              onClick={handleCloseRegister}
              disabled={cerrada || closing}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded text-sm font-semibold transition-colors ${
                cerrada
                  ? "bg-light-surface-container-highest text-light-outline border border-light-outline-variant cursor-not-allowed"
                  : "bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              }`}
            >
              {closing ? (
                <Spinner className="h-4 w-4 text-light-on-primary" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {cerrada
                  ? "Caja cerrada"
                  : closing
                  ? "Cerrando caja..."
                  : "Cerrar caja del día"}
              </span>
            </button>
          </footer>
        </article>
      </section>
    </div>
  );
}
