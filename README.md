# Minimarket Primavera

Sistema web de ventas (punto de venta) para Minimarket Primavera.

## Funcionalidades

- **Inicio de sesión** con dos roles: administrador y vendedor.
- **Punto de venta:** catálogo con búsqueda y categorías, carga progresiva ("Ver más productos"), pago en efectivo, débito, crédito o transferencia, y cálculo de vuelto.
- **Boleta:** se muestra al cobrar y se puede imprimir o guardar como PDF.
- **Historial de ventas:** consulta por fecha, método de pago, número de boleta o cajero.
- **Anulación de ventas:** solo el administrador; devuelve el stock.
- **Resumen y cierre de caja:** totales del día y diferencia de efectivo. Con la caja cerrada no se puede vender ni anular ventas de ese día.
- **Panel de administración:** ventas de los últimos 12 meses y gestión de cuentas de vendedores.

| Sección | Administrador | Vendedor |
|---|:---:|:---:|
| Punto de venta, historial y cierre | Sí | Sí |
| Anular ventas | Sí | No |
| Panel de administración | Sí | No |

## Tecnologías

- **Backend:** Python, Flask, SQLAlchemy (API REST)
- **Frontend:** React, Vite, Tailwind CSS
- **Base de datos:** PostgreSQL (Neon)

## Estructura

```
backend/
  app/controllers/   Rutas de la API
  app/models/        Usuario, Producto, Venta, DetalleVenta, CierreCaja
  scripts/           Carga del catálogo y creación de usuarios
frontend/
  src/pages/         Pantallas
  src/components/    Componentes reutilizables
```

## Instalación local (Windows / PowerShell)

Requisitos: Python 3.12 o superior, Node.js 20 o superior y una base de datos PostgreSQL.

### 1. Backend

Desde la raíz del proyecto:

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

Edita `backend\.env` con tu `DATABASE_URL` y una `SECRET_KEY` propia.

### 2. Datos iniciales (solo la primera vez)

```powershell
# Crea las tablas y carga el catálogo de 300 productos
python backend\scripts\seed_productos_peru.py

# Crea el usuario "admin"
$env:ADMIN_PASSWORD="elige-una-clave"
python backend\scripts\probar_modelos.py

# Crea el usuario "vendedor1"
$env:VENDEDOR_PASSWORD="elige-otra-clave"
python backend\scripts\crear_vendedor.py
```

> `probar_modelos.py` además registra el producto de prueba `P001` y una venta anulada.

### 3. Ejecutar

Terminal 1, en la raíz:

```powershell
venv\Scripts\activate
python backend\run.py
```

Terminal 2:

```powershell
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173

## Despliegue en Render

Crea un **Web Service** conectado a este repositorio:

| Campo | Valor |
|---|---|
| Language | Python 3 |
| Branch | main |
| Build Command | `pip install -r requirements.txt && npm run heroku-postbuild` |
| Start Command | `gunicorn backend.run:app --bind 0.0.0.0:$PORT` |
| Instance Type | Free |

Variables de entorno:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Cadena de conexión de PostgreSQL |
| `SECRET_KEY` | Texto largo y aleatorio |
| `FLASK_ENV` | `production` |
| `TZ` | `America/Lima` |
| `PYTHON_VERSION` | `3.12.10` |

El plan gratuito se suspende tras un periodo sin visitas; la primera carga posterior tarda más.

## Integrantes

1. Fabio Cruz
2. Josue Biminchumo
3. Enrique Dextre
4. Jose Carlos Olivares
5. Mathias Herrera