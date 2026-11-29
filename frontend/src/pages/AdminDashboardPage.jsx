import { Fragment, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  KeyRound,
  Pencil,
  ShieldCheck,
  UserPlus,
  UsersRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from "lucide-react";
import { api, formatPEN } from "../api/client";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

const EMPTY_FORM = { nombre: "", username: "", password: "" };

function MonthlyChart({ title, months, metric, formatValue, color }) {
  const maxValue = Math.max(1, ...months.map((month) => month[metric]));

  return (
    <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-light-on-surface">{title}</h2>
      <div
        role="img"
        aria-label={`${title}, últimos doce meses`}
        className="mt-5 grid h-48 grid-cols-12 items-end gap-1 sm:gap-2"
      >
        {months.map((month) => {
          const value = month[metric];
          const height = value ? Math.max(5, (value / maxValue) * 100) : 0;
          return (
            <div
              key={month.periodo}
              className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
              title={`${month.mes}: ${formatValue(value)}`}
            >
              <div className="flex h-full w-full items-end">
                <div
                  className={`w-full rounded-t-md ${color}`}
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="truncate text-[9px] text-light-on-surface-variant sm:text-[10px]">
                {month.mes.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-light-on-surface-variant">
        Cada barra representa un mes; el último incluye el mes en curso.
      </p>
    </article>
  );
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newSeller, setNewSeller] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ nombre: "", username: "" });
  const [passwordSellerId, setPasswordSellerId] = useState(null);
  const [newPassword, setNewPassword] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [summaryData, sellerData] = await Promise.all([
        api.getAdminResumen(),
        api.getVendedores(),
      ]);
      setSummary(summaryData);
      setSellers(sellerData.vendedores || []);
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "No se pudo cargar el panel de administración",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const activeSellerCount = useMemo(
    () => sellers.filter((seller) => seller.activo).length,
    [sellers]
  );

  const createSeller = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const result = await api.crearVendedor(newSeller);
      setNewSeller(EMPTY_FORM);
      setFeedback({ type: "success", message: result.message });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "No se pudo crear la cuenta",
      });
    } finally {
      setSaving(false);
    }
  };

  const saveSeller = async (event, sellerId) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const result = await api.actualizarVendedor(sellerId, editForm);
      setEditingId(null);
      setFeedback({ type: "success", message: result.message });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "No se pudieron guardar los cambios",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSellerStatus = async (seller) => {
    setSaving(true);
    setFeedback(null);
    try {
      const result = await api.actualizarVendedor(seller.id, {
        activo: !seller.activo,
      });
      setFeedback({ type: "success", message: result.message });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "No se pudo actualizar el estado de la cuenta",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSellerPassword = async (event, sellerId) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const result = await api.cambiarPasswordVendedor(sellerId, newPassword);
      setPasswordSellerId(null);
      setNewPassword("");
      setFeedback({ type: "success", message: result.message });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "No se pudo cambiar la contraseña",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-success-container px-3 py-1 text-xs font-semibold text-on-success-container">
            <ShieldCheck className="h-4 w-4" />
            Administración
          </div>
          <h1 className="font-headline text-3xl font-semibold tracking-tight text-light-on-surface">
            Panel de administración
          </h1>
          <p className="mt-1 text-sm text-light-on-surface-variant">
            Resumen mensual de ventas y administración de cuentas de vendedores.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface-variant">
          <UsersRound className="h-4 w-4 text-light-primary" />
          {activeSellerCount} vendedores activos
        </div>
      </header>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {loading && !summary ? (
        <div className="flex items-center justify-center gap-2 py-20 text-light-on-surface-variant">
          <Spinner className="h-5 w-5 text-light-primary" />
          <span className="text-sm">Cargando datos de administración...</span>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">
                Ventas completadas · 12 meses
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-light-primary">
                {formatPEN(summary?.total_12_meses)}
              </p>
            </article>
            <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">
                Boletas completadas · 12 meses
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-light-on-surface">
                {summary?.ventas_12_meses ?? 0}
              </p>
            </article>
            <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">
                Cuentas de vendedor activas
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-light-on-surface">
                {activeSellerCount}
              </p>
            </article>
          </section>

          <section aria-labelledby="monthly-reports-heading" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-light-primary" />
              <h2
                id="monthly-reports-heading"
                className="font-headline text-xl font-semibold text-light-on-surface"
              >
                Gráficos mensuales
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <MonthlyChart
                title="Monto de ventas (S/.)"
                months={summary?.meses || []}
                metric="total"
                formatValue={formatPEN}
                color="bg-light-primary"
              />
              <MonthlyChart
                title="Cantidad de boletas"
                months={summary?.meses || []}
                metric="ventas"
                formatValue={(value) => `${value} boletas`}
                color="bg-light-secondary"
              />
            </div>
          </section>

          <section
            aria-labelledby="seller-accounts-heading"
            className="flex flex-col gap-4"
          >
            <div>
              <h2
                id="seller-accounts-heading"
                className="font-headline text-xl font-semibold text-light-on-surface"
              >
                Cuentas de vendedores
              </h2>
              <p className="mt-1 text-sm text-light-on-surface-variant">
                Crea cuentas, modifica sus datos, restablece contraseñas o desactiva accesos.
                Las contraseñas actuales nunca se muestran.
              </p>
            </div>

            <form
              onSubmit={createSeller}
              className="grid grid-cols-1 gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] sm:p-5"
            >
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Nombre</span>
                <input
                  required
                  maxLength={100}
                  value={newSeller.nombre}
                  onChange={(event) =>
                    setNewSeller({ ...newSeller, nombre: event.target.value })
                  }
                  placeholder="Nombre del vendedor"
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Usuario</span>
                <input
                  required
                  minLength={3}
                  maxLength={50}
                  pattern="[A-Za-z0-9._-]+"
                  value={newSeller.username}
                  onChange={(event) =>
                    setNewSeller({ ...newSeller, username: event.target.value })
                  }
                  placeholder="usuario"
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Contraseña inicial
                </span>
                <input
                  required
                  type="password"
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={newSeller.password}
                  onChange={(event) =>
                    setNewSeller({ ...newSeller, password: event.target.value })
                  }
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 self-end rounded-lg bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? <Spinner className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                Crear vendedor
              </button>
            </form>

            <div className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
              {sellers.length === 0 ? (
                <p className="p-8 text-center text-sm text-light-on-surface-variant">
                  Aún no hay cuentas de vendedor.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left">
                    <thead className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <tr>
                        <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                          Vendedor
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                          Usuario
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant">
                          Estado
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-light-on-surface-variant">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-surface-container">
                      {sellers.map((seller) => (
                        <Fragment key={seller.id}>
                        <tr>
                          <td className="px-4 py-3 text-sm font-medium text-light-on-surface">
                            {editingId === seller.id ? (
                              <input
                                required
                                maxLength={100}
                                value={editForm.nombre}
                                onChange={(event) =>
                                  setEditForm({ ...editForm, nombre: event.target.value })
                                }
                                aria-label="Nombre del vendedor"
                                className="w-full rounded-lg border border-light-outline-variant px-2 py-1.5"
                              />
                            ) : (
                              seller.nombre
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-light-on-surface-variant">
                            {editingId === seller.id ? (
                              <input
                                required
                                minLength={3}
                                maxLength={50}
                                pattern="[A-Za-z0-9._-]+"
                                value={editForm.username}
                                onChange={(event) =>
                                  setEditForm({ ...editForm, username: event.target.value })
                                }
                                aria-label="Usuario del vendedor"
                                className="w-full rounded-lg border border-light-outline-variant px-2 py-1.5"
                              />
                            ) : (
                              seller.username
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                seller.activo
                                  ? "bg-success-container text-on-success-container"
                                  : "bg-light-surface-container text-light-on-surface-variant"
                              }`}
                            >
                              {seller.activo ? "Activo" : "Inactivo"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-2">
                              {editingId === seller.id ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={(event) => saveSeller(event, seller.id)}
                                    disabled={saving}
                                    aria-label="Guardar cambios"
                                    className="rounded-lg p-2 text-light-primary hover:bg-light-surface-container disabled:opacity-60"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    aria-label="Cancelar edición"
                                    className="rounded-lg p-2 text-light-on-surface-variant hover:bg-light-surface-container"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(seller.id);
                                    setEditForm({
                                      nombre: seller.nombre,
                                      username: seller.username,
                                    });
                                    setPasswordSellerId(null);
                                  }}
                                  aria-label={`Editar cuenta de ${seller.nombre}`}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-light-on-surface-variant hover:bg-light-surface-container"
                                >
                                  <Pencil className="h-4 w-4" />
                                  Editar
                                </button>
                              )}
                              {editingId !== seller.id && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPasswordSellerId(
                                      passwordSellerId === seller.id ? null : seller.id
                                    );
                                    setNewPassword("");
                                    setEditingId(null);
                                  }}
                                  aria-label={`Cambiar contraseña de ${seller.nombre}`}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-light-on-surface-variant hover:bg-light-surface-container"
                                >
                                  <KeyRound className="h-4 w-4" />
                                  Contraseña
                                </button>
                              )}
                              {editingId !== seller.id && (
                                <button
                                  type="button"
                                  onClick={() => updateSellerStatus(seller)}
                                  disabled={saving}
                                  aria-label={`${seller.activo ? "Desactivar" : "Activar"} cuenta de ${seller.nombre}`}
                                  className="rounded-lg p-2 text-light-on-surface-variant hover:bg-light-surface-container disabled:opacity-60"
                                >
                                  {seller.activo ? (
                                    <UserRoundX className="h-4 w-4" />
                                  ) : (
                                    <UserRoundCheck className="h-4 w-4" />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {passwordSellerId === seller.id && (
                          <tr>
                            <td colSpan={4} className="px-4 pb-4">
                              <form
                                onSubmit={(event) =>
                                  updateSellerPassword(event, seller.id)
                                }
                                className="flex flex-wrap items-end gap-2 rounded-lg bg-light-surface-container-low p-3"
                              >
                                <label className="flex min-w-56 flex-1 flex-col gap-1">
                                  <span className="text-xs font-semibold text-light-on-surface">
                                    Nueva contraseña para {seller.username}
                                  </span>
                                  <input
                                    required
                                    type="password"
                                    minLength={8}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(event) => setNewPassword(event.target.value)}
                                    placeholder="Mínimo 8 caracteres"
                                    className="rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
                                  />
                                </label>
                                <button
                                  type="submit"
                                  disabled={saving}
                                  className="rounded-lg bg-light-primary px-3 py-2 text-sm font-semibold text-light-on-primary disabled:opacity-60"
                                >
                                  Actualizar contraseña
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPasswordSellerId(null)}
                                  aria-label="Cancelar cambio de contraseña"
                                  className="rounded-lg border border-light-outline-variant bg-white p-2 text-light-on-surface-variant"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </form>
                            </td>
                          </tr>
                        )}
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
