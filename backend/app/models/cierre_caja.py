from datetime import datetime, date
from backend.app import db


class CierreCaja(db.Model):
    __tablename__ = "cierres_caja"

    id = db.Column(db.Integer, primary_key=True)
    fecha = db.Column(db.Date, nullable=False, unique=True, default=date.today)
    fecha_cierre = db.Column(db.DateTime, nullable=False, default=datetime.now)
    fondo_inicial = db.Column(db.Numeric(10, 2), nullable=False, default=30000)
    ventas_efectivo = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    pagos_electronicos = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    total_ventas = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    efectivo_esperado = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    efectivo_contado = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    diferencia = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    observacion = db.Column(db.String(255))
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuarios.id"), nullable=False)

    usuario = db.relationship("Usuario", foreign_keys=[usuario_id])

    def to_dict(self):
        return {
            "id": self.id,
            "fecha": self.fecha.isoformat(),
            "fecha_cierre": self.fecha_cierre.isoformat(),
            "fondo_inicial": float(self.fondo_inicial),
            "ventas_efectivo": float(self.ventas_efectivo),
            "pagos_electronicos": float(self.pagos_electronicos),
            "total_ventas": float(self.total_ventas),
            "efectivo_esperado": float(self.efectivo_esperado),
            "efectivo_contado": float(self.efectivo_contado),
            "diferencia": float(self.diferencia),
            "observacion": self.observacion or "",
            "cajero": self.usuario.nombre if self.usuario else "Sistema",
        }
