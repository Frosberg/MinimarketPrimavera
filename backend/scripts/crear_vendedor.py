import os
import sys

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.app import create_app, db
from backend.app.models import Usuario

app = create_app()

with app.app_context():
    if Usuario.query.filter_by(username="vendedor1").first():
        print("El vendedor ya existe")
    else:
        password = os.getenv("VENDEDOR_PASSWORD")
        if not password:
            raise RuntimeError(
                "Define VENDEDOR_PASSWORD en el entorno antes de crear el vendedor."
            )
        u = Usuario(nombre="Vendedor 1", username="vendedor1", rol="vendedor")
        u.set_password(password)
        db.session.add(u)
        db.session.commit()
        print("Vendedor creado")
