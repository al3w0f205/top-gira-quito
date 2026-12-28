# Twenty One Pilots · El reencuentro, Quito (Versión A — Mapa)

Sitio web estático desarrollado con **React + Vite + TypeScript + Tailwind CSS**, basado en el prototipo **Versión A (mapa)** en Figma para el Proyecto Integrador de HCI (ISWZ1202 — UDLA).

> **Nota académica:** Proyecto académico de la UDLA. Sitio ficticio, no es un sitio oficial.

## Funcionalidades incluidas
- **Inicio:** identidad visual Clancy (`#0c0c0e`, `#d62b24`, `#f4d23c`), fecha y acceso rápido a las secciones.
- **Compra de entradas (4 pasos):**
  - Mapa interactivo del **Coliseo General Rumiñahui** con disponibilidad en vivo.
  - Selector de cantidad (`1–5`) que no excede el stock y se conserva al cambiar de zona.
  - **Revisa tu pedido** con desglose de IVA (15%), botones `Cambiar` y **mini-mapa con la zona exacta resaltada**.
  - Pago simulado con **validación en tiempo real** y modal de confirmación previa.
  - **Temporizador real de 5:00 min** con estado de *reserva expirada* recuperable.
  - **Errores recuperables:** *zona agotada* (General Dema), *pago fallido* (toggle demo en checkout) y *reserva expirada*.
- **Discografía:** álbumes con vista previa simulada de **máximo 30 segundos**.
- **Tienda de merchandising:** 4 productos con tallas/variantes y carrito con estado.
- **Club de fans:** formulario con validación en tiempo real.

## Despliegue automático en Coolify (Git)

Opción A (**Static Site / Nixpacks — más rápida**):
- Build Command: `npm run build`
- Publish Directory: `dist`

Opción B (**Dockerfile incluido**):
- Coolify detecta el `Dockerfile` automáticamente, compila con `node:22-alpine` y sirve `dist/` con `nginx:alpine` en el puerto `80`.

Cada `git push` a la rama principal actualizará el sitio automáticamente.

## Desarrollo local
```bash
npm install
npm run dev
```
