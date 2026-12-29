# Endpoints de Ciudades (`/ciudades`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/ciudades` | `?estadoId=<uuid>` | Lista las ciudades, opcionalmente filtradas por estado. |
| `GET` | `/ciudades/:id` | `id` (UUID) | Obtiene una ciudad por su ID. |
| `POST` | `/ciudades` | — | Crea una ciudad (`201`). |
| `PATCH` | `/ciudades/:id` | `id` (UUID) | Actualiza parcialmente una ciudad. |
| `DELETE` | `/ciudades/:id` | `id` (UUID) | Elimina una ciudad (falla con `409` si tiene sedes asociadas). |

**Entrada (`POST /ciudades`):**

```json
{
  "nombre": "Barcelona",
  "estadoId": "990e8400-e29b-41d4-a716-446655440004"
}
```

**Salida (`200 OK` / `201 Created` — objeto ciudad):**

```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440005",
  "nombre": "Barcelona",
  "estadoId": "990e8400-e29b-41d4-a716-446655440004"
}
```

*(En `GET /ciudades` devuelve un arreglo `[ { ... }, ... ]`).*
