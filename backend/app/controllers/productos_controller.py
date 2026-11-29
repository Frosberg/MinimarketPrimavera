from flask import Blueprint, jsonify, request
from backend.app.controllers.auth_controller import login_requerido
from backend.app.models import Producto

productos_bp = Blueprint("productos", __name__, url_prefix="/api/productos")


@productos_bp.route("", methods=["GET"])
@login_requerido
def listar_productos():
    """Lista los productos activos para el catálogo rápido del punto de venta."""
    q = (request.args.get("q") or "").strip().lower()
    categoria = (request.args.get("categoria") or "").strip()

    query = Producto.query.filter_by(activo=True)
    if categoria and categoria != "Todos":
        query = query.filter_by(categoria=categoria)

    productos = query.order_by(Producto.nombre.asc()).all()
    if q:
        productos = [
            p
            for p in productos
            if q in p.nombre.lower() or q in p.codigo.lower()
        ]

    categorias = sorted(
        {
            p.categoria
            for p in Producto.query.filter_by(activo=True).all()
            if p.categoria
        }
    )

    return jsonify({
        "productos": [p.to_dict() for p in productos],
        "categorias": ["Todos", *categorias],
    }), 200
