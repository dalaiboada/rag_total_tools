# Endpoints de Subcategorías (`/subcategorias`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/subcategorias` | `?activas=true`, `?categoriaId=<uuid>` | Lista las subcategorías filtrables por estado y categoría padre. |
| `GET` | `/subcategorias/slug/:slug` | `slug` | Obtiene una subcategoría por su slug. |
| `GET` | `/subcategorias/:id` | `id` (UUID) | Obtiene una subcategoría por su ID. |
| `POST` | `/subcategorias` | — | Crea una subcategoría (`201`). Genera `slug` automáticamente si se omite. |
| `PATCH` | `/subcategorias/:id` | `id` (UUID) | Actualiza parcialmente una subcategoría. |
| `DELETE` | `/subcategorias/:id` | `id` (UUID) | Elimina una subcategoría. |

**Entrada (`POST /subcategorias`):**

```json
{
  "categoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Taladros",
  "activa": true
}
```

**Salida (`200 OK` / `201 Created` — objeto subcategoría):**

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "categoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Taladros",
  "slug": "taladros",
  "activa": true,
  "createdAt": "2026-12-29T08:00:00.000Z",
  "updatedAt": "2026-12-29T08:00:00.000Z"
}
```

*(En `GET /subcategorias` devuelve un arreglo `[ { ... }, ... ]`).*
