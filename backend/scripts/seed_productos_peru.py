import json
import os
import sys
from decimal import Decimal

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.app import create_app, db
from backend.app.models import Producto

PRODUCTOS_PERU = [
    {
        "codigo": "PE-1001",
        "nombre": "Leche Evaporada Gloria 390g",
        "categoria": "Lácteos",
        "precio": Decimal("4.50"),
        "stock_actual": 60,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/36336931/20402655.jpg?v=639268160104170000",
    },
    {
        "codigo": "PE-1002",
        "nombre": "Fideos Don Vittorio Spaghetti 500g",
        "categoria": "Abarrotes",
        "precio": Decimal("3.80"),
        "stock_actual": 50,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/35462839/20501452.jpg?v=639207698083300000",
    },
    {
        "codigo": "PE-1003",
        "nombre": "Arroz Extra Costeño 750g",
        "categoria": "Abarrotes",
        "precio": Decimal("4.20"),
        "stock_actual": 45,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/27552446/433778.jpg?v=638313120991600000",
    },
    {
        "codigo": "PE-1004",
        "nombre": "Aceite Primor Clásico 900ml",
        "categoria": "Abarrotes",
        "precio": Decimal("9.90"),
        "stock_actual": 35,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/36303074/20281566.jpg?v=639264188955000000",
    },
    {
        "codigo": "PE-1005",
        "nombre": "Inca Kola 1.5L",
        "categoria": "Bebidas",
        "precio": Decimal("7.50"),
        "stock_actual": 40,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/36303698-1000-1000/73035.jpg",
    },
    {
        "codigo": "PE-1006",
        "nombre": "Azúcar Rubia Cartavio 1kg",
        "categoria": "Abarrotes",
        "precio": Decimal("5.50"),
        "stock_actual": 50,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/28650077/20184796.jpg?v=638411617015600000",
    },
    {
        "codigo": "PE-1007",
        "nombre": "Filete de Atún Florida 140g",
        "categoria": "Conservas",
        "precio": Decimal("5.90"),
        "stock_actual": 40,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/34361360/20327560.jpg?v=639125053480000000",
    },
    {
        "codigo": "PE-1008",
        "nombre": "Galletas Soda Field Pack x6",
        "categoria": "Snacks",
        "precio": Decimal("3.80"),
        "stock_actual": 55,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/28080599/K0000008638.jpg?v=638338422241730000",
    },
    {
        "codigo": "PE-1009",
        "nombre": "Agua San Mateo 600ml",
        "categoria": "Bebidas",
        "precio": Decimal("2.00"),
        "stock_actual": 80,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/36302686/737791.jpg?v=639264187389770000",
    },
    {
        "codigo": "PE-1010",
        "nombre": "Pan de Molde Bimbo Blanco",
        "categoria": "Panadería",
        "precio": Decimal("8.90"),
        "stock_actual": 25,
        "imagen_url": "https://plazavea.vteximg.com.br/arquivos/ids/30571302/20468213.jpg?v=638746626030830000",
    },
]

CATALOGO_PLAZA_VEA_PATH = os.path.join(
    ROOT_DIR, "backend", "data", "productos_plaza_vea.json"
)


def seed():
    with open(CATALOGO_PLAZA_VEA_PATH, encoding="utf-8") as catalogo_file:
        catalogo_plaza_vea = json.load(catalogo_file)

    productos_catalogo = PRODUCTOS_PERU + catalogo_plaza_vea["productos"]
    if len(productos_catalogo) != 300:
        raise ValueError(
            f"El catálogo debe tener 300 productos; tiene {len(productos_catalogo)}."
        )

    app = create_app()
    with app.app_context():
        db.create_all()

        codigos_catalogo = {item["codigo"] for item in productos_catalogo}
        for prod in Producto.query.all():
            if prod.codigo not in codigos_catalogo:
                prod.activo = False

        for item in productos_catalogo:
            prod = Producto.query.filter_by(codigo=item["codigo"]).first()
            if prod:
                prod.nombre = item["nombre"]
                prod.categoria = item["categoria"]
                prod.precio = Decimal(str(item["precio"]))
                prod.imagen_url = item["imagen_url"]
                prod.activo = True
            else:
                db.session.add(
                    Producto(
                        codigo=item["codigo"],
                        nombre=item["nombre"],
                        categoria=item["categoria"],
                        precio=Decimal(str(item["precio"])),
                        stock_actual=item["stock_actual"],
                        stock_minimo=5,
                        imagen_url=item["imagen_url"],
                        activo=True,
                    )
                )

        db.session.commit()
        print(f"Catálogo actualizado: {len(productos_catalogo)} productos activos.")


if __name__ == "__main__":
    seed()
