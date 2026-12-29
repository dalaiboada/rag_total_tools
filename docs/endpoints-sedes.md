# Endpoints de Sedes (`/sedes`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/sedes` | `?activas=true`, `?ciudadId=<uuid>` | Lista las sedes filtrables por estado operativo y ciudad. |
| `GET` | `/sedes/:id` | `id` (UUID) | Obtiene una sede por su ID. |
| `POST` | `/sedes` | — | Crea una sede (`201`). |
| `PATCH` | `/sedes/:id` | `id` (UUID) | Actualiza parcialmente una sede. |
| `DELETE` | `/sedes/:id` | `id` (UUID) | Elimina una sede. |

**Entrada (`POST /sedes`):**

```json
{
  "nombre": "Sucursal Las Delicias",
  "ciudadId": "aa0e8400-e29b-41d4-a716-446655440005",
  "activa": true,
  "direccion": "Av. Las Delicias, CC Las Américas",
  "telefono": "04141234567",
  "latitud": 10.2468,
  "longitud": -67.5958,
  "imagenUrl": "https://ejemplo.com/sede.jpg"
}
```

**Salida (`200 OK` / `201 Created` — objeto sede):**

```json
{
  "id": "bb0e8400-e29b-41d4-a716-446655440006",
  "nombre": "Sucursal Las Delicias",
  "ciudadId": "aa0e8400-e29b-41d4-a716-446655440005",
  "activa": true,
  "direccion": "Av. Las Delicias, CC Las Américas",
  "telefono": "04141234567",
  "latitud": 10.2468,
  "longitud": -67.5958,
  "imagenUrl": "https://ejemplo.com/sede.jpg"
}
```

*(En `GET /sedes` devuelve un arreglo `[ { ... }, ... ]`).*
