# Endpoints de Productos (`/productos`)

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/productos` | `?activos=true`, `?subcategoriaId=<uuid>` | Lista productos filtrables por disponibilidad y subcategoría. |
| `GET` | `/productos/mas-vendidos` | `?limite=10` (opcional, máx. `50`) | Lista los productos activos más vendidos. |
| `GET` | `/productos/sku/:sku` | `sku` | Obtiene un producto por su código SKU exacto. |
| `GET` | `/productos/:id` | `id` (UUID) | Obtiene un producto por su ID. |
| `POST` | `/productos` | — | Crea un producto (`201`). |
| `PATCH` | `/productos/:id` | `id` (UUID) | Actualiza parcialmente un producto. |
| `DELETE` | `/productos/:id` | `id` (UUID) | Elimina un producto. |

**Entrada (`POST /productos` — especificaciones planas):**

```json
{
  "sku": "TG211166",
  "subcategoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Taladro Percutor Industrial 1100W 1/2\"",
  "descripcion": "Taladro de uso industrial con velocidad variable.",
  "precio": "120.50",
  "activo": true,
  "anchoCm": "10.00",
  "largoCm": "30.00",
  "altoCm": "25.00",
  "pesoKg": "2.500",
  "imagenes": ["https://ejemplo.com/taladro.jpg"],
  "caracteristicas": ["Mandril metálico", "Velocidad variable"],
  "especificaciones": { "voltaje": "110V", "potencia": "1100W" },
  "incluye": ["Llave de ajuste", "Mango auxiliar"],
  "manualUrl": "https://ejemplo.com/manual.pdf"
}
```

**Entrada 2 (`POST /productos` — especificaciones por componente):**

```json
{
  "sku": "TOSLI241182",
  "subcategoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Combo Taladro de Impacto + Amoladora 20V",
  "descripcion": "Kit inalámbrico de herramientas 20V con motor sin escobillas.",
  "precio": "245.00",
  "activo": true,
  "anchoCm": "32.00",
  "largoCm": "45.00",
  "altoCm": "14.00",
  "pesoKg": "4.200",
  "imagenes": ["https://ejemplo.com/combo-20v.jpg"],
  "caracteristicas": ["Motor brushless", "Baterías intercambiables 20V"],
  "especificaciones": {
    "taladro_impacto_20v": {
      "velocidad_sin_carga": "0-500/0-2000 rpm",
      "par_maximo": "66 Nm",
      "capacidad_del_mandril": "13 mm"
    },
    "afinadora_20v": {
      "motor": "Sin escobillas",
      "potencia_maxima_de_entrada": "1200W",
      "diametro_del_disco": "115 mm"
    }
  },
  "incluye": ["2 baterías 20V", "1 cargador rápido", "Maletín plástico"]
}
```

**Salida (`200 OK` / `201 Created` — objeto producto):**

```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "sku": "TG211166",
  "subcategoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Taladro Percutor Industrial 1100W 1/2\"",
  "descripcion": "Taladro de uso industrial con velocidad variable.",
  "precio": "120.50",
  "activo": true,
  "anchoCm": "10.00",
  "largoCm": "30.00",
  "altoCm": "25.00",
  "pesoKg": "2.500",
  "imagenes": ["https://ejemplo.com/taladro.jpg"],
  "caracteristicas": ["Mandril metálico", "Velocidad variable"],
  "especificaciones": { "voltaje": "110V", "potencia": "1100W" },
  "incluye": ["Llave de ajuste", "Mango auxiliar"],
  "manualUrl": "https://ejemplo.com/manual.pdf",
  "vendidos": 0,
  "createdAt": "2026-12-29T08:00:00.000Z",
  "updatedAt": "2026-12-29T08:00:00.000Z"
}
```

*(En `GET /productos` y `GET /productos/mas-vendidos` devuelve un arreglo `[ { ... }, ... ]`).*
