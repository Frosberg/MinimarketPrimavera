from backend.app import db


class Producto(db.Model):
    __tablename__ = "productos"

    id = db.Column(db.Integer, primary_key=True)
    codigo = db.Column(db.String(50), unique=True, nullable=False)
    nombre = db.Column(db.String(150), nullable=False)
    categoria = db.Column(db.String(50))
    precio = db.Column(db.Numeric(10, 2), nullable=False)
    stock_actual = db.Column(db.Integer, nullable=False, default=0)
    stock_minimo = db.Column(db.Integer, nullable=False, default=5)
    imagen_url = db.Column(db.String(500))
    activo = db.Column(db.Boolean, nullable=False, default=True)

    def descontar_stock(self, cantidad):
        if cantidad <= 0:
            raise ValueError("La cantidad debe ser mayor a 0")
        if cantidad > self.stock_actual:
            raise ValueError(
                f"Stock insuficiente de {self.nombre}: quedan {self.stock_actual}"
            )
        self.stock_actual -= cantidad

    def reponer_stock(self, cantidad):
        if cantidad <= 0:
            raise ValueError("La cantidad debe ser mayor a 0")
        self.stock_actual += cantidad

    def requiere_reposicion(self):
        return self.stock_actual <= self.stock_minimo

    def to_dict(self):
        return {
            "id": self.id,
            "codigo": self.codigo,
            "nombre": self.nombre,
            "categoria": self.categoria or "General",
            "precio": float(self.precio),
            "stock_actual": self.stock_actual,
            "imagen_url": self.imagen_url or "",
            "activo": self.activo,
        }
