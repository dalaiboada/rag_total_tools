# Endpoints de Sistema y Errores

Incluye los endpoints de monitoreo, estadísticas generales y el formato estándar de respuestas de error de la API.

---

## Salud del servicio (`/health`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Reporta el estado del servidor, tiempo activo y dependencias (`baseDeDatos`, `embeddings`, `llm` y `whatsapp`). Devuelve `200` si todas están operativas o `503` si alguna está degradada. |

**Salida (`200 OK` o `503 Service Unavailable`):**

```json
{
  "estado": "ok",
  "entorno": "development",
  "tiempoActivo": 124.53,
  "fecha": "2026-12-29T08:00:00.000Z",
  "dependencias": {
    "baseDeDatos": "conectada",
    "embeddings": "conectado",
    "llm": "conectado",
    "whatsapp": "conectado"
  }
}
```

---

## Estadísticas (`/estadisticas`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/estadisticas` | Devuelve el conteo total de `productos`, `categorias`, `subcategorias`, `sedes` y `clientes`. |

**Salida (`200 OK`):**

```json
{
  "productos": 150,
  "categorias": 12,
  "subcategorias": 34,
  "sedes": 5,
  "clientes": 420
}
```

---

## Manejo de Errores

Todas las respuestas de error siguen un formato JSON uniforme sin exponer detalles internos de la base de datos:

**Error general (`401`, `404`, `409`, `500`, etc.):**

```json
{
  "error": "Mensaje descriptivo del error"
}
```

**Error de validación de entrada (`400 Bad Request` — Zod):**

```json
{
  "error": "Datos de entrada inválidos",
  "detalles": [
    {
      "campo": "nombre",
      "mensaje": "String must contain at least 2 character(s)"
    }
  ]
}
```

Códigos HTTP principales:
- `400 Bad Request`: errores de validación de entrada (Zod), formato inválido (`22P02`) o violación de restricciones `CHECK` (`23514`).
- `401 Unauthorized`: token faltante, inválido o credenciales incorrectas.
- `404 Not Found`: recurso no encontrado.
- `409 Conflict`: duplicidad de claves únicas (`23505`) o violación de clave foránea (`23503`).
- `500 Internal Server Error`: errores inesperados del servidor.
