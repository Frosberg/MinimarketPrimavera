from flask import jsonify
from werkzeug.exceptions import HTTPException


def register_error_handlers(app):
    """Registra manejadores globales para devolver respuestas JSON consistentes."""

    @app.errorhandler(400)
    def bad_request(error):
        msg = getattr(error, "description", "Solicitud inválida")
        return jsonify({"error": msg, "code": 400}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        msg = getattr(error, "description", "No autenticado")
        return jsonify({"error": msg, "code": 401}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({
            "error": "Acceso denegado: no tiene permisos para esta sección",
            "code": 403,
        }), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Recurso no encontrado", "code": 404}), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({"error": "Método HTTP no permitido", "code": 405}), 405

    @app.errorhandler(Exception)
    def internal_error(error):
        if isinstance(error, HTTPException):
            return jsonify({"error": error.description, "code": error.code}), error.code
        app.logger.exception("Error interno no controlado")
        return jsonify({"error": "Error interno del servidor", "code": 500}), 500
