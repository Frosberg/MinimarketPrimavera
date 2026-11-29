from collections import defaultdict
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from flask import Blueprint, g, jsonify, request
from backend.app import db
from backend.app.controllers.auth_controller import login_requerido
from backend.app.models import CierreCaja, Venta

cierre_bp = Blueprint("cierre", __name__, url_prefix="/api/cierre")

FONDO_INICIAL_DEFAULT = 100.0
METODOS_ORDEN = ["Efectivo", "Débito", "Transferencia", "Crédito"]


def _calcular_resumen_dia(fondo_inicial: float = FONDO_INICIAL_DEFAULT):
    hoy = date.today()
    inicio = datetime.combine(hoy, datetime.min.time())
    fin = datetime.combine(hoy, datetime.max.time())
    ventas_hoy = Venta.query.filter(
        Venta.fecha_hora >= inicio, Venta.fecha_hora <= fin
    ).all()

    completadas = [v for v in ventas_hoy if v.estado == "completada"]
    anuladas = [v for v in ventas_hoy if v.estado == "anulada"]

    total_ventas = sum(float(v.total) for v in completadas)
    anuladas_total = sum(float(v.total) for v in anuladas)

    por_metodo = {m: {"boletas": 0, "total": 0.0} for m in METODOS_ORDEN}
    productos_map = defaultdict(lambda: {"nombre": "", "unidades": 0, "total": 0.0})

    for v in completadas:
        metodo = v.metodo_pago if v.metodo_pago in por_metodo else "Efectivo"
        por_metodo[metodo]["boletas"] += 1
        por_metodo[metodo]["total"] += float(v.total)

        for d in v.detalles:
            pid = d.producto_id
            productos_map[pid]["nombre"] = (
                d.producto.nombre if d.producto else f"Producto #{pid}"
            )
            productos_map[pid]["unidades"] += d.cantidad
            productos_map[pid]["total"] += float(d.subtotal)

    ventas_efectivo = por_metodo["Efectivo"]["total"]
    pagos_electronicos = total_ventas - ventas_efectivo
    ops_electronicas = len(completadas) - por_metodo["Efectivo"]["boletas"]
    efectivo_esperado = fondo_inicial + ventas_efectivo

    desglose_metodos = []
    for m in METODOS_ORDEN:
        info = por_metodo[m]
        pct = (info["total"] / total_ventas * 100) if total_ventas > 0 else 0.0
        desglose_metodos.append({
            "metodo": m,
            "boletas": info["boletas"],
            "participacion": round(pct, 1),
            "total": round(info["total"], 2),
        })

    top_productos = sorted(
        productos_map.values(),
        key=lambda x: x["total"],
        reverse=True,
    )[:5]

    cierre_existente = CierreCaja.query.filter_by(fecha=hoy).first()

    return {
        "fecha": hoy.strftime("%d/%m/%Y"),
        "cerrada": cierre_existente is not None,
        "cierre": cierre_existente.to_dict() if cierre_existente else None,
        "kpis": {
            "total_ventas": round(total_ventas, 2),
            "boletas_validas": len(completadas),
            "fondo_inicial": round(fondo_inicial, 2),
            "ventas_efectivo": round(ventas_efectivo, 2),
            "efectivo_esperado": round(efectivo_esperado, 2),
            "pagos_electronicos": round(pagos_electronicos, 2),
            "ops_electronicas": ops_electronicas,
            "anuladas_count": len(anuladas),
            "anuladas_total": round(anuladas_total, 2),
        },
        "desglose_metodos": desglose_metodos,
        "top_productos": [
            {
                "nombre": p["nombre"],
                "unidades": p["unidades"],
                "total": round(p["total"], 2),
            }
            for p in top_productos
        ],
    }


@cierre_bp.route("/resumen", methods=["GET"])
@login_requerido
def obtener_resumen():
    return jsonify(_calcular_resumen_dia()), 200


@cierre_bp.route("", methods=["POST"])
@login_requerido
def registrar_cierre():
    hoy = date.today()
    if CierreCaja.query.filter_by(fecha=hoy).first():
        return jsonify({"error": "La caja de hoy ya fue cerrada", "code": 400}), 400

    data = request.get_json(silent=True) or {}
    try:
        fondo_inicial = Decimal(str(data.get("fondo_inicial", FONDO_INICIAL_DEFAULT)))
        efectivo_contado = Decimal(str(data.get("efectivo_contado")))
    except (InvalidOperation, TypeError, ValueError):
        return jsonify({"error": "Monto de efectivo contado inválido", "code": 400}), 400

    if efectivo_contado < 0 or fondo_inicial < 0:
        return jsonify({"error": "Los montos no pueden ser negativos", "code": 400}), 400

    resumen = _calcular_resumen_dia(float(fondo_inicial))
    kpis = resumen["kpis"]
    efectivo_esperado = Decimal(str(kpis["efectivo_esperado"]))
    diferencia = efectivo_contado - efectivo_esperado

    cierre = CierreCaja(
        fecha=hoy,
        fondo_inicial=fondo_inicial,
        ventas_efectivo=Decimal(str(kpis["ventas_efectivo"])),
        pagos_electronicos=Decimal(str(kpis["pagos_electronicos"])),
        total_ventas=Decimal(str(kpis["total_ventas"])),
        efectivo_esperado=efectivo_esperado,
        efectivo_contado=efectivo_contado,
        diferencia=diferencia,
        observacion=(data.get("observacion") or "").strip()[:255],
        usuario_id=g.usuario.id,
    )
    db.session.add(cierre)
    db.session.commit()

    return jsonify({
        "message": "Cierre diario registrado. Resumen listo para respaldo.",
        "cierre": cierre.to_dict(),
    }), 201
