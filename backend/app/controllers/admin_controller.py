import re
from datetime import date, datetime
from decimal import Decimal

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from backend.app import db
from backend.app.controllers.auth_controller import rol_requerido
from backend.app.models import Usuario, Venta

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

MESES = (
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
)
USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9._-]+$")
PASSWORD_MIN_LENGTH = 8


def _inicio_mes(year, month):
    return date(year, month, 1)


def _desplazar_mes(year, month, offset):
    month_index = year * 12 + month - 1 + offset
    return month_index // 12, month_index % 12 + 1


def _validar_datos_vendedor(data, password_required=False):
    if not isinstance(data, dict):
        return None, "Se requiere un cuerpo JSON válido"

    nombre = data.get("nombre")
    username = data.get("username")
    password = data.get("password")

    if not isinstance(nombre, str) or not nombre.strip() or len(nombre.strip()) > 100:
        return None, "El nombre es obligatorio y no debe exceder 100 caracteres"
    if (
        not isinstance(username, str)
        or not 3 <= len(username.strip()) <= 50
        or not USERNAME_PATTERN.fullmatch(username.strip())
    ):
        return None, "El usuario debe tener 3 a 50 caracteres: letras, números, punto, guion o guion bajo"
    if password_required or password is not None:
        if (
            not isinstance(password, str)
            or not PASSWORD_MIN_LENGTH <= len(password) <= 128
        ):
            return None, "La contraseña debe tener entre 8 y 128 caracteres"

    return {
        "nombre": nombre.strip(),
        "username": username.strip(),
        "password": password,
    }, None


def _username_en_uso(username, excluding_id=None):
    query = Usuario.query.filter(db.func.lower(Usuario.username) == username.lower())
    if excluding_id is not None:
        query = query.filter(Usuario.id != excluding_id)
    return query.first() is not None


@admin_bp.route("/resumen", methods=["GET"])
@rol_requerido("administrador")
def obtener_resumen():
    hoy = date.today()
    primer_mes_year, primer_mes_month = _desplazar_mes(hoy.year, hoy.month, -11)
    inicio = datetime.combine(_inicio_mes(primer_mes_year, primer_mes_month), datetime.min.time())
    year_fin, month_fin = _desplazar_mes(hoy.year, hoy.month, 1)
    fin_exclusivo = datetime.combine(_inicio_mes(year_fin, month_fin), datetime.min.time())

    ventas = Venta.query.filter(
        Venta.fecha_hora >= inicio,
        Venta.fecha_hora < fin_exclusivo,
        Venta.estado == "completada",
    ).all()

    por_mes = {}
    for offset in range(12):
        year, month = _desplazar_mes(primer_mes_year, primer_mes_month, offset)
        por_mes[(year, month)] = {
            "periodo": f"{year:04d}-{month:02d}",
            "mes": f"{MESES[month - 1]} {year}",
            "total": Decimal("0"),
            "ventas": 0,
        }

    for venta in ventas:
        month_data = por_mes.get((venta.fecha_hora.year, venta.fecha_hora.month))
        if month_data:
            month_data["total"] += Decimal(venta.total)
            month_data["ventas"] += 1

    meses = [
        {
            **item,
            "total": round(float(item["total"]), 2),
        }
        for item in por_mes.values()
    ]
    return jsonify({
        "meses": meses,
        "total_12_meses": round(sum(item["total"] for item in meses), 2),
        "ventas_12_meses": sum(item["ventas"] for item in meses),
        "vendedores_activos": Usuario.query.filter_by(
            rol="vendedor", activo=True
        ).count(),
    }), 200


@admin_bp.route("/vendedores", methods=["GET"])
@rol_requerido("administrador")
def listar_vendedores():
    vendedores = (
        Usuario.query.filter_by(rol="vendedor")
        .order_by(Usuario.nombre.asc(), Usuario.username.asc())
        .all()
    )
    return jsonify({"vendedores": [vendedor.to_dict() for vendedor in vendedores]}), 200


@admin_bp.route("/vendedores", methods=["POST"])
@rol_requerido("administrador")
def crear_vendedor():
    data, error = _validar_datos_vendedor(request.get_json(silent=True), password_required=True)
    if error:
        return jsonify({"error": error, "code": 400}), 400
    if _username_en_uso(data["username"]):
        return jsonify({"error": "Ese nombre de usuario ya está en uso", "code": 409}), 409

    vendedor = Usuario(
        nombre=data["nombre"],
        username=data["username"],
        rol="vendedor",
        activo=True,
    )
    vendedor.set_password(data["password"])
    db.session.add(vendedor)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Ese nombre de usuario ya está en uso", "code": 409}), 409

    return jsonify({
        "message": "Cuenta de vendedor creada",
        "vendedor": vendedor.to_dict(),
    }), 201


@admin_bp.route("/vendedores/<int:vendedor_id>", methods=["PATCH"])
@rol_requerido("administrador")
def actualizar_vendedor(vendedor_id):
    vendedor = db.session.get(Usuario, vendedor_id)
    if not vendedor or vendedor.rol != "vendedor":
        return jsonify({"error": "Vendedor no encontrado", "code": 404}), 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not data:
        return jsonify({"error": "Se requiere al menos un campo para actualizar", "code": 400}), 400

    if "nombre" in data:
        nombre = data["nombre"]
        if not isinstance(nombre, str) or not nombre.strip() or len(nombre.strip()) > 100:
            return jsonify({"error": "El nombre es obligatorio y no debe exceder 100 caracteres", "code": 400}), 400
        vendedor.nombre = nombre.strip()

    if "username" in data:
        username = data["username"]
        if (
            not isinstance(username, str)
            or not 3 <= len(username.strip()) <= 50
            or not USERNAME_PATTERN.fullmatch(username.strip())
        ):
            return jsonify({"error": "El usuario debe tener 3 a 50 caracteres: letras, números, punto, guion o guion bajo", "code": 400}), 400
        username = username.strip()
        if _username_en_uso(username, excluding_id=vendedor.id):
            return jsonify({"error": "Ese nombre de usuario ya está en uso", "code": 409}), 409
        vendedor.username = username

    if "activo" in data:
        if not isinstance(data["activo"], bool):
            return jsonify({"error": "El estado activo debe ser verdadero o falso", "code": 400}), 400
        vendedor.activo = data["activo"]

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Ese nombre de usuario ya está en uso", "code": 409}), 409

    return jsonify({
        "message": "Cuenta de vendedor actualizada",
        "vendedor": vendedor.to_dict(),
    }), 200


@admin_bp.route("/vendedores/<int:vendedor_id>/password", methods=["POST"])
@rol_requerido("administrador")
def cambiar_password_vendedor(vendedor_id):
    vendedor = db.session.get(Usuario, vendedor_id)
    if not vendedor or vendedor.rol != "vendedor":
        return jsonify({"error": "Vendedor no encontrado", "code": 404}), 404

    data = request.get_json(silent=True)
    password = data.get("password") if isinstance(data, dict) else None
    if not isinstance(password, str) or not PASSWORD_MIN_LENGTH <= len(password) <= 128:
        return jsonify({"error": "La contraseña debe tener entre 8 y 128 caracteres", "code": 400}), 400

    vendedor.set_password(password)
    db.session.commit()
    return jsonify({"message": "Contraseña del vendedor actualizada"}), 200
