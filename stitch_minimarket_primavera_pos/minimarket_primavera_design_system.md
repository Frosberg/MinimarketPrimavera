---
name: "Minimarket Primavera — Sistema de Ventas"
description: "Sistema de diseño de mostrador cálido y preciso para el gestor de ventas de Minimarket Primavera, con paleta botánica fresca, tipografía editorial y estructura tipo libro de caja."
---

## Overview

**Minimarket Primavera** es un gestor de ventas de mostrador diseñado para un equipo familiar que atiende rápido y cierra caja sin fricciones. Su personalidad combina la calidez de un almacén de barrio fresco con la precisión de un libro de caja moderno: tipografía editorial amable en títulos, lectura instantánea en montos y un ritmo visual ordenado que evita la fatiga visual en turnos largos.

El estilo sigue una línea **Botanical Fresh + Sharp Ledger**: superficies claras ligeramente verdosas, verde primavera profundo para acciones principales, acento mandarina cálido para alertas y promociones, bordes nítidos de 1px y radios contenidos de 4px que mantienen la pantalla despejada y tabular.

## Colors

La paleta parte de un verde primavera profundo (`#004526` / `#1B5E3A`) para acciones de cobro y navegación activa, acompañado de un acento mandarina tostado (`#984800` / `#E07A2F`) para destacar métodos de pago, diferencias de caja y alertas operativas. Los fondos usan un blanco botánico suave (`#F8FAF4`) que reduce el brillo frente a pantallas de mostrador.

- **Primary:** Verde primavera profundo; comunica acción confirmada, cobro y estado activo.
- **Secondary:** Mandarina cálida; señala atajos de pago, descuentos aplicados y alertas de arqueo.
- **Neutral:** Grises verdosos de alto contraste para lectura rápida de precios, códigos y totales.

```yaml
colors:
  success: "#004526"
  on-success: "#FFFFFF"
  success-container: "#C1FFD3"
  on-success-container: "#00210F"
  warning: "#984800"
  on-warning: "#FFFFFF"
  warning-container: "#FFDBC8"
  on-warning-container: "#311300"
  light:
    primary: "#004526"
    on-primary: "#FFFFFF"
    primary-container: "#1B5E3A"
    on-primary-container: "#92D5A8"
    secondary: "#984800"
    on-secondary: "#FFFFFF"
    secondary-container: "#FF9245"
    on-secondary-container: "#6B3100"
    tertiary: "#662731"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#823D47"
    on-tertiary-container: "#FFB2BA"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAF4"
    on-background: "#191C19"
    surface: "#F8FAF4"
    surface-dim: "#D8DBD5"
    surface-bright: "#F8FAF4"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F4EF"
    surface-container: "#ECEFE9"
    surface-container-high: "#E6E9E3"
    surface-container-highest: "#E1E3DE"
    on-surface: "#191C19"
    surface-variant: "#DCE5DB"
    on-surface-variant: "#404942"
    outline: "#707971"
    outline-variant: "#C0C9BF"
    inverse-surface: "#2E312E"
    inverse-on-surface: "#EFF2EC"
    inverse-primary: "#92D5A8"
  dark:
    primary: "#92D5A8"
    on-primary: "#00391E"
    primary-container: "#1B5E3A"
    on-primary-container: "#92D5A8"
    secondary: "#FFB689"
    on-secondary: "#512300"
    secondary-container: "#AA5100"
    on-secondary-container: "#FFE8DB"
    tertiary: "#FFB2BA"
    on-tertiary: "#571C26"
    tertiary-container: "#823D47"
    on-tertiary-container: "#FFB2BA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111411"
    on-background: "#E1E3DE"
    surface: "#111411"
    surface-dim: "#111411"
    surface-bright: "#363A36"
    surface-container-lowest: "#0B0F0C"
    surface-container-low: "#191C19"
    surface-container: "#1D201D"
    surface-container-high: "#272B27"
    surface-container-highest: "#323632"
    on-surface: "#E1E3DE"
    surface-variant: "#404942"
    on-surface-variant: "#C0C9BF"
    outline: "#8A938A"
    outline-variant: "#404942"
    inverse-surface: "#E1E3DE"
    inverse-on-surface: "#2E312E"
    inverse-primary: "#296A45"
```

## Typography

La jerarquía combina tres familias de Google Fonts: **Fraunces** aporta calidez de barrio en encabezados de pantalla y totales destacados; **Plus Jakarta Sans** garantiza lectura veloz en botones, filtros y filas de tabla; y **Space Mono** alinea con precisión tabular los precios, códigos de boleta, horas y montos de cierre. Todos los importes y conteos usan `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Fraunces"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Fraunces"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-lg:
    fontFamily: "Space Mono"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

El sistema usa un **Layout de Barra Lateral Compacta + Área de Trabajo Fluida** optimizado para pantallas de caja de escritorio (`1280px` o superior). Una barra lateral fija de `208px` aloja la marca, las 3 vistas principales de ventas y el turno activo; el área principal se organiza con CSS Grid y una escala estricta basada en múltiplos de `4px` y `8px` (`Comfortable Counter`: ritmo cómodo para clic rápido y lectura sin saturación).

En pantallas menores a `1024px`, los paneles divididos de dos columnas (como el catálogo + boleta en Caja) pasan a una sola columna apilada manteniendo los controles de cobro accesibles.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Siguiendo el enfoque **Sharp Ledger**, la jerarquía visual se construye mediante **superficies planas de alto contraste y bordes nítidos de 1px** (`outline-variant`), sin sombras pesadas ni efectos de desenfoque (`backdrop-blur` prohibido). El fondo general (`surface`) sostiene tarjetas blancas (`surface-container-lowest`) o paneles secundarios suaves (`surface-container-low`), separando los bloques de trabajo con divisores tabulares limpios.

## Shapes

Las esquinas son contenidas y estructuradas (`4px` como radio base para tarjetas, botones e inputs), evocando un talonario o libro contable ordenado. Los chips de filtro y estados pueden usar `4px` o `9999px` únicamente para insignias de estado muy pequeñas.

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 4px
  lg: 8px
  xl: 12px
  full: 9999px
```

## Motion & Micro-interaction

Las transiciones son breves y secas para acompañar el ritmo de caja: los cambios de estado en botones, filas y fichas ocurren en `100ms`, mientras que la apertura de paneles o detalles se completa en `180ms` con desaceleración suave. No se animan propiedades de layout ni se usan bucles decorativos; se respeta `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono de voz:** Directo, cercano y práctico. Español neutro latinoamericano/chileno de mostrador; sin tecnicismos ni jerga de software.
- **Capitalización:** Tipo oración (`Sentence case`) en títulos, botones, etiquetas y encabezados de tabla.
- **Terminología:** Usar siempre *Venta*, *Boleta*, *Caja*, *Turno*, *Efectivo*, *Débito*, *Crédito*, *Transferencia* y *Cierre diario* (evitar sinónimos mezclados como *orden*, *ticket* o *factura* cuando se refiere a la boleta de mostrador).
- **Etiquetas de acción:** Verbos concretos orientados al resultado (`Cobrar $12.450`, `Registrar venta`, `Anular boleta`, `Cerrar caja del día`), nunca genéricos como `Aceptar` o `Enviar`.
- **Estados vacíos y errores:** Mensajes breves con el siguiente paso claro (ej. *"No hay productos en la boleta. Busca por nombre o código para agregar."*).
- **Números y fechas:** Moneda en pesos con separador de miles por punto (`$12.450`), fechas `DD/MM/AAAA` y horas `HH:MM` en formato 24h.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
