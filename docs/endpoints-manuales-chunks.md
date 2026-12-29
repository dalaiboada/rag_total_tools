# Endpoints de Manuales Chunks (`/manuales-chunks`)

Endpoints de solo lectura para consultar, inspeccionar y probar la búsqueda híbrida sobre fragmentos de manuales. La creación, actualización y eliminación de fragmentos se gestiona internamente desde el servicio de productos.

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/manuales-chunks` | `?productoId=<uuid>` | Lista fragmentos de manuales ordenados por producto y `chunkIndex`. |
| `GET` | `/manuales-chunks/buscar` | `?q=...`, `?productoId=<uuid>`, `?limite=5` | Búsqueda híbrida (semántica + léxica) sobre los fragmentos. |
| `GET` | `/manuales-chunks/producto/:productoId` | `productoId` (UUID) | Lista los fragmentos de un producto ordenados secuencialmente. |
| `GET` | `/manuales-chunks/:id` | `id` (UUID) | Obtiene un fragmento por su ID. |

**Salida (`200 OK` — objeto fragmento):**

```json
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "productoId": "770e8400-e29b-41d4-a716-446655440002",
  "chunkIndex": 0,
  "contenido": "Instrucciones de seguridad: utilice siempre gafas protectoras...",
  "createdAt": "2026-12-29T08:00:00.000Z"
}
```

*(En `GET /manuales-chunks`, `/manuales-chunks/buscar` y `/manuales-chunks/producto/:productoId` devuelve un arreglo `[ { ... }, ... ]`).*
