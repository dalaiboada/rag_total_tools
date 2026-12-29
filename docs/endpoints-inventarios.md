# Endpoints de Inventarios (`/inventarios`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/inventarios` | `?productoId=<uuid>`, `?sedeId=<uuid>`, `?bajoStock=true` | Lista existencias filtrables por producto, sede o stock bajo (`cantidad <= stockMinimo`). |
| `GET` | `/inventarios/:id` | `id` (UUID) | Obtiene un registro de inventario por su ID. |
| `POST` | `/inventarios` | — | Registra el stock inicial de un producto en una sede (`201`). |
| `PATCH` | `/inventarios/:id` | `id` (UUID) | Actualiza `cantidad` y/o `stockMinimo`. |
| `DELETE` | `/inventarios/:id` | `id` (UUID) | Elimina un registro de inventario. |

**Entrada (`POST /inventarios`):**

```json
{
  "productoId": "770e8400-e29b-41d4-a716-446655440002",
  "sedeId": "bb0e8400-e29b-41d4-a716-446655440006",
  "cantidad": 25,
  "stockMinimo": 5
}
```

**Salida (`200 OK` / `201 Created` — objeto inventario):**

```json
{
  "id": "cc0e8400-e29b-41d4-a716-446655440007",
  "productoId": "770e8400-e29b-41d4-a716-446655440002",
  "sedeId": "bb0e8400-e29b-41d4-a716-446655440006",
  "cantidad": 25,
  "stockMinimo": 5
}
```

*(En `GET /inventarios` devuelve un arreglo `[ { ... }, ... ]`).*
