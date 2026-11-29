import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { formatPEN } from "../api/client";

export default function Boleta({ venta, onClose }) {
  const neto = venta.total / 1.18;

  return createPortal(
    <div className="boleta-fondo fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Boleta ${venta.codigo}`}
        className="boleta-hoja w-full max-w-sm max-h-full overflow-y-auto rounded bg-white p-6 font-mono text-xs text-black"
      >
        <div className="text-center border-b border-dashed border-black pb-3">
          <img src="/logo.png" alt="Minimarket Primavera" className="mx-auto mb-2 w-40" />
          <p>Boleta {venta.codigo}</p>
          <p>{new Date(venta.fecha_hora).toLocaleString("es-PE")}</p>
          <p>Cajero: {venta.cajero}</p>
        </div>

        <ul className="py-3 flex flex-col gap-2 border-b border-dashed border-black">
          {venta.items.map((item) => (
            <li key={item.id}>
              <p>{item.nombre}</p>
              <div className="flex justify-between gap-2">
                <span>
                  {item.cantidad} × {formatPEN(item.precio_unitario)}
                </span>
                <span>{formatPEN(item.subtotal)}</span>
              </div>
            </li>
          ))}
        </ul>

        <dl className="py-3 grid grid-cols-2 gap-y-1 [&>dd]:text-right">
          <dt>Op. Gravada</dt>
          <dd>{formatPEN(neto)}</dd>
          <dt>IGV (18%)</dt>
          <dd>{formatPEN(venta.total - neto)}</dd>
          <dt className="text-sm font-bold">TOTAL</dt>
          <dd className="text-sm font-bold">{formatPEN(venta.total)}</dd>
          <dt>Método de pago</dt>
          <dd>{venta.metodo_pago}</dd>
          <dt>Recibido</dt>
          <dd>{formatPEN(venta.monto_recibido)}</dd>
          <dt>Vuelto</dt>
          <dd>{formatPEN(venta.vuelto)}</dd>
        </dl>

        <p className="text-center">¡Gracias por su compra!</p>

        <div className="no-imprimir mt-4 flex gap-2 font-sans">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-light-primary px-3 py-2 text-sm font-semibold text-light-on-primary cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded border border-light-outline-variant px-3 py-2 text-sm font-semibold cursor-pointer"
          >
            <X className="h-4 w-4" />
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}