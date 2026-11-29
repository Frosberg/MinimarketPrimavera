from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from flask import Blueprint, g, jsonify, request
from backend.app import db
from backend.app.controllers.auth_controller import login_requerido
from backend.app.models import CierreCaja, Producto, Venta

ventas_bp = Blueprint("ventas", __name__, url_prefix="/api/ventas")

METODOS_VALIDOS = {"Efectivo", "Débito", "Crédito", "Transferencia"}


def _ventas_del_dia(target_date: date | None = None):
    hoy = target_date or date.today()
    inicio = datetime.combine(hoy, datetime.min.time())
    fin = datetime.combine(hoy, datetime.max.time())
    return (
        Venta.query.filter(Venta.fecha_hora >= inicio, Venta.fecha_hora <= fin)
        .order_by(Venta.fecha_hora.desc(), Venta.id.desc())
        .all()
    )


def _caja_cerrada(fecha: date):
    return CierreCaja.query.filter_by(fecha=fecha).first() is not None


@ventas_bp.route("/next-number", methods=["GET"])
@login_requerido
def siguiente_boleta():
    ultimo = db.session.query(db.func.max(Venta.id)).scalar() or 0
    return jsonify({"codigo": f"#B-{ultimo + 1:04d}"}), 200


@ventas_bp.route("", methods=["GET"])
@login_requerido
def listar_ventas():
    """Devuelve las ventas de un día (hoy por defecto) y sus KPIs, con filtros opcionales de método y búsqueda."""
    metodo = (request.args.get("metodo") or "Todas").strip()
    q = (request.args.get("q") or "").strip().lower()

    fecha_raw = (request.args.get("fecha") or "").strip()
    try:
        fecha = date.fromisoformat(fecha_raw) if fecha_raw else date.today()
    except ValueError:
        return jsonify({"error": "Fecha no válida", "code": 400}), 400

    ventas_hoy = _ventas_del_dia(fecha)

    completadas = [v for v in ventas_hoy if v.estado == "completada"]
    anuladas = [v for v in ventas_hoy if v.estado == "anulada"]

    total_vendido = sum(float(v.total) for v in completadas)
    total_productos = sum(
        sum(d.cantidad for d in v.detalles) for v in completadas
    )
    ticket_promedio = total_vendido / len(completadas) if completadas else 0.0
    productos_promedio = total_productos / len(completadas) if completadas else 0.0
    anuladas_total = sum(float(v.total) for v in anuladas)

    filtradas = ventas_hoy
    if metodo and metodo != "Todas":
        filtradas = [v for v in filtradas if v.metodo_pago.lower() == metodo.lower()]
    if q:
        filtradas = [
            v
            for v in filtradas
            if q in v.codigo_boleta.lower()
            or (v.usuario and q in v.usuario.nombre.lower())
        ]

    return jsonify({
        "fecha": fecha.strftime("%d/%m/%Y"),
        "cerrada": _caja_cerrada(fecha),
        "kpis": {
            "total_vendido": round(total_vendido, 2),
            "boletas_completadas": len(completadas),
            "ticket_promedio": round(ticket_promedio, 2),
            "productos_promedio": round(productos_promedio, 1),
            "anuladas_count": len(anuladas),
            "anuladas_total": round(anuladas_total, 2),
        },
        "ventas": [v.to_dict(include_items=True) for v in filtradas],
    }), 200


@ventas_bp.route("", methods=["POST"])
@login_requerido
def crear_venta():
    """Registra una venta nueva desde el Punto de Venta y descuenta el stock."""
    if _caja_cerrada(date.today()):
        return jsonify({"error": "La caja de hoy ya fue cerrada: no se pueden registrar ventas", "code": 400}), 400

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Se requiere un cuerpo JSON válido", "code": 400}), 400

    items = data.get("items")
    metodo_pago = data.get("metodo_pago", "Efectivo")
    monto_recibido_raw = data.get("monto_recibido")

    if not isinstance(items, list) or not items:
        return jsonify({"error": "La boleta debe incluir al menos un producto", "code": 400}), 400

    if metodo_pago not in METODOS_VALIDOS:
        return jsonify({"error": "Método de pago no válido", "code": 400}), 400

    monto_recibido = None
    if metodo_pago.lower() == "efectivo":
        try:
            monto_recibido = Decimal(str(monto_recibido_raw))
        except (InvalidOperation, TypeError, ValueError):
            return jsonify({"error": "Ingrese un monto recibido válido", "code": 400}), 400

    venta = Venta(
        metodo_pago=metodo_pago,
        monto_recibido=monto_recibido,
        usuario_id=g.usuario.id,
    )

    try:
        for item in items:
            producto_id = item.get("producto_id")
            cantidad = item.get("cantidad")
            if not isinstance(producto_id, int) or not isinstance(cantidad, int):
                return jsonify({"error": "Formato de producto o cantidad inválido", "code": 400}), 400

            producto = db.session.get(Producto, producto_id)
            if not producto or not producto.activo:
                return jsonify({"error": f"Producto #{producto_id} no disponible", "code": 404}), 404

            venta.agregar_detalle(producto, cantidad)

        venta.confirmar()
    except ValueError as exc:
        return jsonify({"error": str(exc), "code": 400}), 400

    return jsonify({
        "message": f"Boleta {venta.codigo_boleta} registrada con éxito.",
        "venta": venta.to_dict(include_items=True),
    }), 201


@ventas_bp.route("/<int:venta_id>/anular", methods=["POST"])
@login_requerido
def anular_venta(venta_id):
    """Anula una venta existente y devuelve el stock (solo administrador)."""
    venta = db.session.get(Venta, venta_id)
    if not venta:
        return jsonify({"error": "Boleta no encontrada", "code": 404}), 404

    if _caja_cerrada(venta.fecha_hora.date()):
        return jsonify({"error": "No se puede anular: la caja de ese día ya fue cerrada", "code": 400}), 400

    data = request.get_json(silent=True) or {}
    motivo = data.get("motivo") or "Anulación desde historial de ventas"

    try:
        venta.anular(g.usuario, motivo)
    except PermissionError as exc:
        return jsonify({"error": str(exc), "code": 403}), 403
    except ValueError as exc:
        return jsonify({"error": str(exc), "code": 400}), 400

    return jsonify({
        "message": f"Boleta {venta.codigo_boleta} anulada correctamente.",
        "venta": venta.to_dict(include_items=True),
    }), 200