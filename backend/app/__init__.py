import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text
from backend.config import Config

db = SQLAlchemy()

FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")
)


def create_app():
    has_frontend_build = os.path.isdir(FRONTEND_DIST)
    app = Flask(
        __name__,
        static_folder=FRONTEND_DIST if has_frontend_build else None,
        static_url_path="/",
    )
    app.config.from_object(Config)

    db.init_app(app)
    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    from backend.app import models  # noqa: F401
    from backend.app.controllers.auth_controller import auth_bp
    from backend.app.controllers.admin_controller import admin_bp
    from backend.app.controllers.productos_controller import productos_bp
    from backend.app.controllers.ventas_controller import ventas_bp
    from backend.app.controllers.cierre_controller import cierre_bp
    from backend.app.utils.errors import register_error_handlers

    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(productos_bp)
    app.register_blueprint(ventas_bp)
    app.register_blueprint(cierre_bp)
    register_error_handlers(app)

    @app.route("/api/health/db", methods=["GET"])
    def db_test():
        try:
            db.session.execute(text("SELECT 1"))
            return jsonify({
                "status": "ok",
                "message": "Conexión a la base de datos OK",
            }), 200
        except Exception:
            app.logger.exception("Error de conexión a la base de datos")
            return jsonify({
                "status": "error",
                "error": "No se pudo conectar a la base de datos",
            }), 500

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        if path.startswith("api/"):
            return jsonify({"error": "Endpoint no encontrado", "code": 404}), 404
        if has_frontend_build:
            file_path = os.path.join(FRONTEND_DIST, path)
            if path and os.path.isfile(file_path):
                return send_from_directory(FRONTEND_DIST, path)
            return send_from_directory(FRONTEND_DIST, "index.html")
        return jsonify({
            "service": "Minimarket Primavera POS API",
            "status": "running",
        }), 200

    return app
