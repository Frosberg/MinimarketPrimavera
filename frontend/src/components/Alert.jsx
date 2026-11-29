import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const STYLES = {
  error: {
    container: "bg-light-error-container border-light-error/30 text-light-on-error-container",
    Icon: AlertCircle,
  },
  success: {
    container: "bg-success-container border-success/20 text-on-success-container",
    Icon: CheckCircle2,
  },
  warning: {
    container: "bg-warning-container border-warning/20 text-on-warning-container",
    Icon: AlertCircle,
  },
  info: {
    container: "bg-light-surface-container border-light-outline-variant text-light-on-surface",
    Icon: Info,
  },
};

export default function Alert({ type = "info", message, onClose }) {
  if (!message) return null;
  const { container, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded border px-3.5 py-2.5 text-sm ${container}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1 leading-snug font-medium">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 opacity-70 transition hover:opacity-100 cursor-pointer"
          aria-label="Cerrar alerta"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
