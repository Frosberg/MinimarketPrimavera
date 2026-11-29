from functools import wraps
from flask import Blueprint, request, session, g, jsonify
from backend.app import db
from backend.app.models import Usuario

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.before_app_request
def cargar_usuario():
    """Carga en g.usuario al usuario de la sesión, si existe y está activo."""
    usuario_id = session.get("usuario_id")
    g.usuario = db.session.get(Usuario, usuario_id) if usuario_id else None
    if g.usuario is not None and not g.usuario.activo:
        session.clear()
        g.usuario = None


def login_requerido(f):
    """Exige que haya un usuario con sesión iniciada."""
    @wraps(f)
    def envoltura(*args, **kwargs):
        if g.usuario is None:
            return jsonify({"error": "Debe iniciar sesión para continuar", "code": 401}), 401
        return f(*args, **kwargs)
    return envoltura


def rol_requerido(*roles):
    """Exige sesión iniciada y que el rol del usuario esté entre los permitidos."""
    def decorador(f):
        @wraps(f)
        def envoltura(*args, **kwargs):
            if g.usuario is None:
                return jsonify({"error": "Debe iniciar sesión para continuar", "code": 401}), 401
            if g.usuario.rol not in roles:
                return jsonify({
                    "error": "Acceso denegado: no tiene permisos para esta sección",
                    "code": 403,
                }), 403
            return f(*args, **kwargs)
        return envoltura
    return decorador


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Se requiere un cuerpo JSON válido", "code": 400}), 400

    username = data.get("username")
    password = data.get("password")

    if not isinstance(username, str) or not username.strip() or not isinstance(password, str) or not password:
        return jsonify({"error": "Debe ingresar usuario y contraseña", "code": 400}), 400

    usuario = Usuario.query.filter_by(username=username.strip()).first()
    if usuario and usuario.autenticar(password):
        session.clear()
        session["usuario_id"] = usuario.id
        return jsonify({
            "message": "Inicio de sesión exitoso",
            "user": usuario.to_dict(),
        }), 200

    return jsonify({"error": "Usuario o contraseña incorrectos", "code": 401}), 401


@auth_bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Sesión cerrada correctamente"}), 200


@auth_bp.route("/me", methods=["GET"])
@login_requerido
def me():
    return jsonify({"user": g.usuario.to_dict()}), 200


@auth_bp.route("/admin-prueba", methods=["GET"])
@rol_requerido("administrador")
def admin_prueba():
    return jsonify({
        "message": "Zona exclusiva del administrador: acceso permitido",
        "user": g.usuario.to_dict(),
    }), 200
