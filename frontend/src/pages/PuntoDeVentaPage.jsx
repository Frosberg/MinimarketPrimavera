import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Search, Trash2 } from "lucide-react";
import { api, formatPEN } from "../api/client";
import Alert from "../components/Alert";
import Boleta from "../components/Boleta";
import PrimaveraLogo from "../components/PrimaveraLogo";
import Spinner from "../components/Spinner";

const PAYMENT_METHODS = ["Efectivo", "Débito", "Crédito", "Transferencia"];
const QUICK_CASH = [10, 20, 50, 100];
const PRODUCTS_PER_PAGE = 12;

export default function PuntoDeVentaPage() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState(["Todos"]);
  const [nextCode, setNextCode] = useState("#B-0001");
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);

  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Efectivo");
  const [cashReceived, setCashReceived] = useState("20");

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [boleta, setBoleta] = useState(null);

  const loadCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const [prodData, nextData] = await Promise.all([
        api.getProductos(),
        api.getNextSaleNumber(),
      ]);
      setProductos(prodData.productos || []);
      setCategorias(prodData.categorias || ["Todos"]);
      setNextCode(nextData.codigo || "#B-0001");
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Error al cargar productos",
      });
    } finally {
      setLoadingCatalog(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productos.filter((p) => {
      const matchCat =
        activeCategory === "Todos" || p.categoria === activeCategory;
      const matchSearch =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [productos, search, activeCategory]);

  const totals = useMemo(() => {
    const total = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
    const totalQty = cart.reduce((sum, item) => sum + item.cantidad, 0);
    const neto = total / 1.18;
    const igv = total - neto;
    return { total, totalQty, neto, igv };
  }, [cart]);

  const cashDiff = (Number(cashReceived) || 0) - totals.total;

  const addToCart = (producto) => {
    setFeedback(null);
    if (producto.stock_actual <= 0) {
      setFeedback({
        type: "error",
        message: `${producto.nombre} no tiene stock disponible.`,
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === producto.id);
      if (existing) {
        if (existing.cantidad >= producto.stock_actual) {
          setFeedback({
            type: "warning",
            message: `Stock máximo alcanzado para ${producto.nombre} (${producto.stock_actual}).`,
          });
          return prev;
        }
        return prev.map((i) =>
          i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setFeedback(null);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const next = item.cantidad + delta;
          if (next > item.stock_actual) {
            setFeedback({
              type: "warning",
              message: `Solo quedan ${item.stock_actual} unidades de ${item.nombre}.`,
            });
            return item;
          }
          return { ...item, cantidad: next };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const removeFromCart = (id) => {
    setFeedback(null);
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCharge = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === "Efectivo" && cashDiff < -0.001) {
      setFeedback({
        type: "error",
        message: "El efectivo recibido es menor al total a cobrar.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        metodo_pago: paymentMethod,
        monto_recibido:
          paymentMethod === "Efectivo"
            ? Number(cashReceived) || 0
            : Number(totals.total.toFixed(2)),
        items: cart.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
        })),
      };
      const res = await api.createVenta(payload);
      setFeedback({
        type: "success",
        message: `${res.message} (${paymentMethod})`,
      });
      setBoleta(res.venta);
      setCart([]);
      await loadCatalog();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "No se pudo registrar la venta",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Izquierda: Catálogo rápido */}
      <section className="xl:col-span-7 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-semibold text-light-on-surface tracking-tight">
              Punto de venta
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-0.5">
              Busca por nombre o código SKU, o toca un producto peruano para agregarlo.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2">
              <Clock className="h-4 w-4 text-light-primary" />
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                Venta {nextCode}
              </span>
            </div>
          </div>
        </header>

        <div className="relative flex items-center">
          <Search className="h-5 w-5 text-light-outline absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PRODUCTS_PER_PAGE);
            }}
            placeholder="Buscar producto, marca o SKU (ej. Gloria, Don Vittorio)..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-3 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filtrar por categoría"
        >
          {categorias.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setVisibleCount(PRODUCTS_PER_PAGE);
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loadingCatalog ? (
          <div className="flex items-center justify-center py-16 text-light-on-surface-variant gap-2">
            <Spinner className="h-5 w-5 text-light-primary" />
            <span className="text-sm">Cargando catálogo...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center text-sm text-light-on-surface-variant">
            No se encontraron productos para esa búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-stretch">
            {filteredProducts.slice(0, visibleCount).map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => addToCart(prod)}
                disabled={prod.stock_actual <= 0}
                className="h-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-2.5 hover:border-light-primary hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex flex-col gap-2">
                  <div className="h-24 w-full rounded bg-light-surface-container-low border border-light-surface-container flex items-center justify-center overflow-hidden p-1.5">
                    {prod.imagen_url ? (
                      <img
                        src={prod.imagen_url}
                        alt={prod.nombre}
                        loading="lazy"
                        className="h-full w-full object-contain rounded"
                      />
                    ) : (
                      <PrimaveraLogo className="h-10 w-10 opacity-70" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-light-on-surface leading-snug">
                      {prod.nombre}
                    </h3>
                    <p className="font-mono text-[11px] text-light-outline mt-0.5">
                      {prod.codigo} · {prod.categoria} · Stock: {prod.stock_actual}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-surface-container">
                  <span className="font-mono text-sm font-bold text-light-primary tabular-nums">
                    {formatPEN(prod.precio)}
                  </span>
                  <span className="text-xs font-semibold text-light-on-surface-variant">
                    {prod.stock_actual > 0 ? "+ Agregar" : "Sin stock"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {!loadingCatalog && filteredProducts.length > visibleCount && (
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + PRODUCTS_PER_PAGE)}
            className="self-center px-5 py-2.5 rounded border border-light-primary bg-light-surface-container-lowest text-sm font-semibold text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            Ver más productos ({filteredProducts.length - visibleCount} restantes)
          </button>
        )}
      </section>

      {/* Derecha: Boleta actual */}
      <aside className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4">
        <header className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              Boleta actual
            </h2>
            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-light-primary text-light-on-primary font-mono text-xs tabular-nums">
              {totals.totalQty}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCart([]);
              setFeedback(null);
            }}
            className="px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low text-xs font-semibold transition-colors cursor-pointer"
          >
            Limpiar boleta
          </button>
        </header>

        <div className="divide-y divide-light-surface-container max-h-72 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="py-8 text-center text-sm text-light-on-surface-variant">
              No hay productos en la boleta. Busca o toca un producto para
              agregar.
            </p>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-light-on-surface truncate">
                    {item.nombre}
                  </p>
                  <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                    {formatPEN(item.precio)} c/u
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    aria-label="Disminuir cantidad"
                    className="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-mono text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-mono text-sm font-bold tabular-nums">
                    {item.cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    aria-label="Aumentar cantidad"
                    className="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-mono text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="w-20 text-right font-mono text-sm font-bold text-light-on-surface tabular-nums shrink-0">
                  {formatPEN(item.precio * item.cantidad)}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label="Quitar producto"
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totales */}
        <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-sm text-light-on-surface-variant">
            <span>Op. Gravada</span>
            <span className="font-mono font-bold tabular-nums">
              {formatPEN(totals.neto)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm text-light-on-surface-variant">
            <span>IGV (18%)</span>
            <span className="font-mono font-bold tabular-nums">
              {formatPEN(totals.igv)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-light-surface-container">
            <span className="text-lg font-semibold text-light-on-surface">
              Total a cobrar
            </span>
            <span className="font-headline text-3xl font-semibold text-light-primary tabular-nums">
              {formatPEN(totals.total)}
            </span>
          </div>
        </div>

        {/* Método de pago */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-light-on-surface">
            Método de pago
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const active = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`px-2.5 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
                  }`}
                >
                  {method === "Transferencia" ? "Transf." : method}
                </button>
              );
            })}
          </div>
        </div>

        {/* Efectivo y vuelto */}
        {paymentMethod === "Efectivo" && (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-light-on-surface">
                Efectivo recibido (S/.)
              </span>
              <div className="flex items-center gap-1.5">
                {QUICK_CASH.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCashReceived(String(val))}
                    className="px-2 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-xs text-light-on-surface hover:border-light-primary cursor-pointer"
                  >
                    S/. {val}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <input
                type="number"
                min="0"
                step="0.10"
                value={cashReceived}
                onChange={(e) => setCashReceived(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-sm font-bold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
              />
              <div className="flex items-center justify-between px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Vuelto
                </span>
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    cashDiff >= -0.001 ? "text-light-primary" : "text-light-error"
                  }`}
                >
                  {cashDiff >= -0.001
                    ? formatPEN(Math.max(0, cashDiff))
                    : `Falta ${formatPEN(Math.abs(cashDiff))}`}
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleCharge}
          disabled={cart.length === 0 || submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <Spinner className="h-5 w-5 text-light-on-primary" />
          ) : (
            <CheckCircle2 className="h-5 w-5" />
          )}
          <span className="text-sm font-semibold tabular-nums">
            {submitting ? "Registrando..." : `Cobrar ${formatPEN(totals.total)}`}
          </span>
        </button>

        {feedback && (
          <Alert
            type={feedback.type}
            message={feedback.message}
            onClose={() => setFeedback(null)}
          />
        )}
      </aside>

      {boleta && <Boleta venta={boleta} onClose={() => setBoleta(null)} />}
    </div>
  );
}