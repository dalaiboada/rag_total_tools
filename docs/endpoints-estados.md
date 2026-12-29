# Endpoints de Estados (`/estados`)

| Método | Ruta | Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/estados` | — | Lista todos los estados ordenados por nombre. |
| `GET` | `/estados/:id` | `id` (UUID) | Obtiene un estado por su ID. |
| `POST` | `/estados` | — | Crea un estado (`201`). Normaliza `codigoIso` a mayúsculas. |
| `PATCH` | `/estados/:id` | `id` (UUID) | Actualiza parcialmente un estado. |
| `DELETE` | `/estados/:id` | `id` (UUID) | Elimina un estado (falla con `409` si tiene ciudades asociadas). |

**Entrada (`POST /estados`):**

```json
{
  "codigoIso": "VE-B",
  "nombre": "Anzoátegui"
}
```

**Salida (`200 OK` / `201 Created` — objeto estado):**

```json
{
  "id": "990e8400-e29b-41d4-a716-446655440004",
  "codigoIso": "VE-B",
  "nombre": "Anzoátegui"
}
```

*(En `GET /estados` devuelve un arreglo `[ { ... }, ... ]`).*
