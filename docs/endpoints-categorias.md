# Endpoints de Categorías (`/categorias`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/categorias` | `?activas=true` | Lista las categorías ordenadas por nombre. |
| `GET` | `/categorias/slug/:slug` | `slug` | Obtiene una categoría por su slug. |
| `GET` | `/categorias/:id` | `id` (UUID) | Obtiene una categoría por su ID. |
| `POST` | `/categorias` | — | Crea una categoría (`201`). Si no se envía `slug`, se genera desde `nombre`. |
| `PATCH` | `/categorias/:id` | `id` (UUID) | Actualiza parcialmente una categoría. |
| `DELETE` | `/categorias/:id` | `id` (UUID) | Elimina una categoría (falla con `409` si tiene subcategorías o productos). |

**Entrada (`POST /categorias`):**

```json
{
  "nombre": "Herramientas Eléctricas",
  "slug": "herramientas-electricas",
  "activa": true
}
```

*(También puede enviarse solo `{"nombre": "Herramientas Eléctricas"}`; `slug` se genera automáticamente y `activa` es `true` por defecto).*

**Salida (`200 OK` / `201 Created` — objeto categoría):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Herramientas Eléctricas",
  "slug": "herramientas-electricas",
  "activa": true,
  "createdAt": "2026-12-29T08:00:00.000Z",
  "updatedAt": "2026-12-29T08:00:00.000Z"
}
```

*(En `GET /categorias` devuelve un arreglo `[ { ... }, ... ]`).*
