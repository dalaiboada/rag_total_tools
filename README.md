# Backend RAG — Total Tools

Backend en TypeScript para un asistente virtual con arquitectura RAG e integración a WhatsApp, orientado a consultas comerciales. Expone una API REST sobre Express con persistencia en PostgreSQL, validación con Zod y adapters intercambiables para los servicios de IA y mensajería.

---

## Stack Tecnológico

| Tecnología | Versión | Propósito               |
| ----------- | -------- | ------------------------ |
| Node.js     | ≥ 20.16 | Entorno de ejecución    |
| TypeScript  | ^7.0.2   | Tipado estático         |
| ES Modules  | Nativo   | Sistema de módulos      |
| Express     | ^5.3.0   | Framework HTTP           |
| PostgreSQL  | —       | Base de datos relacional |
| Zod         | ^4.6.7   | Validación de esquemas  |

## Dependencias

### Producción

| Paquete             | Versión | Propósito                  |
| ------------------- | -------- | --------------------------- |
| `bcrypt`          | ^6.0.0   | Hash de contraseñas        |
| `cohere-ai`       | ^8.3.1   | Embeddings y LLM            |
| `cookie-parser`   | ^1.4.7   | Lectura de cookies          |
| `cors`            | ^2.8.6   | Control de CORS             |
| `dotenv`          | ^18.0.10 | Variables de entorno        |
| `drizzle-orm`     | ^0.45.4  | ORM para PostgreSQL         |
| `express`         | ^5.3.0   | Servidor HTTP               |
| `jsonwebtoken`    | ^9.0.3   | Tokens JWT                  |
| `morgan`          | ^1.12.1  | Log de peticiones           |
| `pdf-parse`       | ^2.4.5   | Extracción de texto de PDF |
| `pg`              | ^8.23.1  | Cliente PostgreSQL          |
| `whatsapp-web.js` | ^1.34.8  | Integración con WhatsApp   |
| `zod`             | ^4.6.7   | Validación de datos        |

**Modelos de IA (Cohere)**

|                                     | Embeddings                                                             | LLM                                               |
| ----------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------- |
| **Modelo**                    | `embed-multilingual-v3.0`                                            | `command-r-plus-08-2024`                        |
| **Propósito**                | Vectorización de documentos y queries para búsqueda semántica (RAG) | Generación de respuestas con contexto recuperado |
| **Dimensiones / Parámetros** | 1024 dimensiones (float32)                                             | 104B parámetros (dense)                          |
| **Máx. entrada**             | 512 tokens por input                                                   | 128 000 tokens (contexto total)                   |
| **Máx. salida**              | —                                                                     | 4 000 tokens por respuesta                        |
| **Idiomas**                   | 100+                                                                   | Multilingüe (10+ principales)                    |
| **Métrica de similitud**     | Coseno (también dot product y L2)                                     | —                                                |

## Puesta en Marcha

1. Instalar dependencias:
   ```bash
   pnpm install
   ```
2. Configurar variables de entorno tomando como base `.env.example`:
   ```env
   NODE_ENV=development
   PUERTO=3000
   DB_URL=postgresql://user:pass@localhost:5432/db
   JWT_SECRET=tu_secreto_aqui
   ```

| Variable                    | Valor por defecto                                    | Descripción                                        |
| --------------------------- | ---------------------------------------------------- | --------------------------------------------------- |
| `NODE_ENV`                | `development`                                      | Entorno (`development`, `test`, `production`) |
| `PUERTO`                  | `3000`                                             | Puerto del servidor                                 |
| `DB_URL`                  | `postgresql://postgres:postgres@localhost:5432/bd` | Cadena de conexión PostgreSQL                      |
| `COHERE_API_KEY`          | —                                                   | Clave de API de Cohere                              |
| `COHERE_EMBEDDINGS_MODEL` | `embed-multilingual-v3.0`                          | Modelo de embeddings                                |
| `COHERE_LLM_MODEL`        | `command-r-plus-08-2024`                           | Modelo de lenguaje                                  |
| `WHATSAPP_SESSION_PATH`   | `.wwebjs_auth`                                     | Ruta de la sesión de WhatsApp                      |

3. Ejecutar en desarrollo o compilar:
   ```bash
   pnpm dev     # Servidor con recarga automática (tsx watch)
   pnpm build   # Compila TypeScript en dist/
   pnpm start   # Ejecuta dist/index.js
   ```

---

## Documentación de Endpoints

### Salud del servicio

| Método | Ruta        | Descripción                                                                                                                                                                                             |
| :------ | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET` | `/health` | Reporta el estado del servidor, tiempo activo y dependencias (`baseDeDatos`, `embeddings`, `llm` y `whatsapp`). Devuelve `200` si todas están operativas o `503` si alguna está degradada. |

---

### Estadísticas (`/estadisticas`)

| Método | Ruta            | Descripción                                                                                |
| :----- | :-------------- | :----------------------------------------------------------------------------------------- |
| `GET`  | `/estadisticas` | Devuelve el conteo total de `productos`, `categorias`, `subcategorias`, `sedes` y `clientes`. |

---

### Categorías (`/categorias`)

| Método    | Ruta                       | Query / Params    | Descripción                                                                         |
| :--------- | :------------------------- | :---------------- | :----------------------------------------------------------------------------------- |
| `GET`    | `/categorias`            | `?activas=true` | Lista las categorías ordenadas por nombre.                                          |
| `GET`    | `/categorias/slug/:slug` | `slug`          | Obtiene una categoría por su slug.                                                  |
| `GET`    | `/categorias/:id`        | `id` (UUID)     | Obtiene una categoría por su ID.                                                    |
| `POST`   | `/categorias`            | —                | Crea una categoría (`201`). Si no se envía `slug`, se genera desde `nombre`. |
| `PATCH`  | `/categorias/:id`        | `id` (UUID)     | Actualiza parcialmente una categoría.                                               |
| `DELETE` | `/categorias/:id`        | `id` (UUID)     | Elimina una categoría (falla con `409` si tiene subcategorías o productos).      |

**Body ejemplo (`POST /categorias`):**

```json
{
  "nombre": "Herramientas Eléctricas",
  "slug": "herramientas-electricas",
  "activa": true
}
```

o

```json
{
  "nombre": "Herramientas Eléctricas",
}
```

El `slug` se genera automáticamente y `activa` está por defecto en `true`.

---

### Subcategorías (`/subcategorias`)

| Método    | Ruta                          | Query / Params                             | Descripción                                                                    |
| :--------- | :---------------------------- | :----------------------------------------- | :------------------------------------------------------------------------------ |
| `GET`    | `/subcategorias`            | `?activas=true`, `?categoriaId=<uuid>` | Lista las subcategorías filtrables por estado y categoría padre.              |
| `GET`    | `/subcategorias/slug/:slug` | `slug`                                   | Obtiene una subcategoría por su slug.                                          |
| `GET`    | `/subcategorias/:id`        | `id` (UUID)                              | Obtiene una subcategoría por su ID.                                            |
| `POST`   | `/subcategorias`            | —                                         | Crea una subcategoría (`201`). Genera `slug` automáticamente si se omite. |
| `PATCH`  | `/subcategorias/:id`        | `id` (UUID)                              | Actualiza parcialmente una subcategoría.                                       |
| `DELETE` | `/subcategorias/:id`        | `id` (UUID)                              | Elimina una subcategoría.                                                      |

**Body ejemplo (`POST /subcategorias`):**

```json
{
  "categoriaId": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Taladros",
  "activa": true
}
```

---

### Productos (`/productos`)

| Método    | Ruta                        | Query / Params                                | Descripción                                                   |
| :--------- | :-------------------------- | :-------------------------------------------- | :------------------------------------------------------------- |
| `GET`    | `/productos`              | `?activos=true`, `?subcategoriaId=<uuid>` | Lista productos filtrables por disponibilidad y subcategoría. |
| `GET`    | `/productos/sku/:sku`     | `sku`                                       | Obtiene un producto por su código SKU exacto.                 |
| `GET`    | `/productos`              | `?activos=true`, `?subcategoriaId=<uuid>` | Lista productos filtrables por disponibilidad y subcategoría. |
| `GET`    | `/productos/mas-vendidos` | `?limite=10` (opcional, máx. `50`)       | Lista los productos activos más vendidos.                     |
| `GET`    | `/productos/sku/:sku`     | `sku`                                       | Obtiene un producto por su código SKU exacto.                 |
| `GET`    | `/productos/:id`          | `id` (UUID)                                 | Obtiene un producto por su ID.                                 |
| `POST`   | `/productos`              | —                                            | Crea un producto (`201`).                                    |
| `PATCH`  | `/productos/:id`          | `id` (UUID)                                 | Actualiza parcialmente un producto.                            |
| `DELETE` | `/productos/:id`          | `id` (UUID)                                 | Elimina un producto.                                           |

**Body ejemplo (`POST /productos` — especificaciones planas):**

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

**Body ejemplo 2 (`POST /productos` — especificaciones por componente):**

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

---

### Manuales Chunks (`/manuales-chunks`)

Endpoints de solo lectura para consultar, inspeccionar y probar la búsqueda híbrida sobre fragmentos de manuales. La creación, actualización y eliminación de fragmentos se gestiona internamente desde el servicio de productos.

| Método | Ruta                                      | Query / Params                                    | Descripción                                                          |
| :------ | :---------------------------------------- | :------------------------------------------------ | :-------------------------------------------------------------------- |
| `GET` | `/manuales-chunks`                      | `?productoId=<uuid>`                            | Lista fragmentos de manuales ordenados por producto y `chunkIndex`. |
| `GET` | `/manuales-chunks/buscar`               | `?q=...`, `?productoId=<uuid>`, `?limite=5` | Búsqueda híbrida (semántica + léxica) sobre los fragmentos.       |
| `GET` | `/manuales-chunks/producto/:productoId` | `productoId` (UUID)                             | Lista los fragmentos de un producto ordenados secuencialmente.        |
| `GET` | `/manuales-chunks/:id`                  | `id` (UUID)                                     | Obtiene un fragmento por su ID.                                       |

---

### Estados (`/estados`)

| Método    | Ruta             | Params        | Descripción                                                       |
| :--------- | :--------------- | :------------ | :----------------------------------------------------------------- |
| `GET`    | `/estados`     | —            | Lista todos los estados ordenados por nombre.                      |
| `GET`    | `/estados/:id` | `id` (UUID) | Obtiene un estado por su ID.                                       |
| `POST`   | `/estados`     | —            | Crea un estado (`201`). Normaliza `codigoIso` a mayúsculas.   |
| `PATCH`  | `/estados/:id` | `id` (UUID) | Actualiza parcialmente un estado.                                  |
| `DELETE` | `/estados/:id` | `id` (UUID) | Elimina un estado (falla con `409` si tiene ciudades asociadas). |

**Body ejemplo (`POST /estados`):**

```json
{
  "codigoIso": "VE-B",
  "nombre": "Anzoátegui"
}
```

---

### Ciudades (`/ciudades`)

| Método    | Ruta              | Query / Params       | Descripción                                                     |
| :--------- | :---------------- | :------------------- | :--------------------------------------------------------------- |
| `GET`    | `/ciudades`     | `?estadoId=<uuid>` | Lista las ciudades, opcionalmente filtradas por estado.          |
| `GET`    | `/ciudades/:id` | `id` (UUID)        | Obtiene una ciudad por su ID.                                    |
| `POST`   | `/ciudades`     | —                   | Crea una ciudad (`201`).                                       |
| `PATCH`  | `/ciudades/:id` | `id` (UUID)        | Actualiza parcialmente una ciudad.                               |
| `DELETE` | `/ciudades/:id` | `id` (UUID)        | Elimina una ciudad (falla con `409` si tiene sedes asociadas). |

**Body ejemplo (`POST /ciudades`):**

```json
{
  "nombre": "Barcelona",
  "estadoId": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### Sedes (`/sedes`)

| Método    | Ruta           | Query / Params                          | Descripción                                              |
| :--------- | :------------- | :-------------------------------------- | :-------------------------------------------------------- |
| `GET`    | `/sedes`     | `?activas=true`, `?ciudadId=<uuid>` | Lista las sedes filtrables por estado operativo y ciudad. |
| `GET`    | `/sedes/:id` | `id` (UUID)                           | Obtiene una sede por su ID.                               |
| `POST`   | `/sedes`     | —                                      | Crea una sede (`201`).                                  |
| `PATCH`  | `/sedes/:id` | `id` (UUID)                           | Actualiza parcialmente una sede.                          |
| `DELETE` | `/sedes/:id` | `id` (UUID)                           | Elimina una sede.                                         |

**Body ejemplo (`POST /sedes`):**

```json
{
  "nombre": "Sucursal Las Delicias",
  "ciudadId": "550e8400-e29b-41d4-a716-446655440000",
  "activa": true,
  "direccion": "Av. Las Delicias, CC Las Américas",
  "telefono": "04141234567",
  "latitud": 10.2468,
  "longitud": -67.5958,
  "imagenUrl": "https://ejemplo.com/sede.jpg"
}
```

---

### Inventarios (`/inventarios`)

| Método    | Ruta                 | Query / Params                                                  | Descripción                                                                                |
| :--------- | :------------------- | :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| `GET`    | `/inventarios`     | `?productoId=<uuid>`, `?sedeId=<uuid>`, `?bajoStock=true` | Lista existencias filtrables por producto, sede o stock bajo (`cantidad <= stockMinimo`). |
| `GET`    | `/inventarios/:id` | `id` (UUID)                                                   | Obtiene un registro de inventario por su ID.                                                |
| `POST`   | `/inventarios`     | —                                                              | Registra el stock inicial de un producto en una sede (`201`).                             |
| `PATCH`  | `/inventarios/:id` | `id` (UUID)                                                   | Actualiza `cantidad` y/o `stockMinimo`.                                                 |
| `DELETE` | `/inventarios/:id` | `id` (UUID)                                                   | Elimina un registro de inventario.                                                          |

**Body ejemplo (`POST /inventarios`):**

```json
{
  "productoId": "550e8400-e29b-41d4-a716-446655440000",
  "sedeId": "660e8400-e29b-41d4-a716-446655440001",
  "cantidad": 25,
  "stockMinimo": 5
}
```

---

### Administradores (`/administradores`)

No existe registro público: los administradores solo pueden ser creados por otro administrador autenticado. Las rutas protegidas aceptan el JWT mediante cookie `httpOnly` (`token` por defecto) o cabecera `Authorization: Bearer <token>`.

| Método    | Ruta                                  | Acceso      | Descripción                                                                                |
| :--------- | :------------------------------------ | :---------- | :------------------------------------------------------------------------------------------ |
| `POST`   | `/administradores/login`            | Público    | Autentica con `correo` y `password`, emite JWT y establece la cookie de sesión.        |
| `POST`   | `/administradores/logout`           | Público    | Cierra la sesión limpiando la cookie.                                                      |
| `GET`    | `/administradores/perfil`           | Autenticado | Obtiene los datos del administrador autenticado.                                            |
| `PATCH`  | `/administradores/perfil`           | Autenticado | Actualiza los datos propios (`nombre`, `apellido`, `correo`).                         |
| `PATCH`  | `/administradores/cambiar-password` | Autenticado | Cambia la contraseña verificando `passwordActual` y `passwordNueva`.                   |
| `GET`    | `/administradores`                  | Autenticado | Lista los administradores (`?activos=true` opcional).                                     |
| `GET`    | `/administradores/:id`              | Autenticado | Obtiene un administrador por su ID (`UUID`).                                              |
| `POST`   | `/administradores`                  | Autenticado | Crea un nuevo administrador (`201`).                                                      |
| `PATCH`  | `/administradores/:id`              | Autenticado | Actualiza parcialmente un administrador (`nombre`, `apellido`, `correo`, `activo`). |
| `DELETE` | `/administradores/:id`              | Autenticado | Elimina un administrador (impide eliminarse a sí mismo).                                   |

**Body ejemplo (`POST /administradores/login`):**

```json
{
  "correo": "admin@totaltools.com",
  "password": "MiPasswordSeguro123"
}
```

**Body ejemplo (`POST /administradores`):**

```json
{
  "nombre": "María",
  "apellido": "González",
  "correo": "maria@totaltools.com",
  "password": "admin123",
  "activo": true
}
```

**Body ejemplo (`PATCH /administradores/cambiar-password`):**

```json
{
  "passwordActual": "PasswordSegura123",
  "passwordNueva": "NuevaPassword456"
}
```

---

### Clientes (`/clientes`)

Un cliente puede ser creado en la base de datos por un administrador (o automáticamente desde WhatsApp) con `cuentaActiva: false` y sin contraseña. Si desea acceder a la plataforma web, puede registrarse mediante `POST /clientes/registro` (activando su cuenta y definiendo una contraseña).

| Método    | Ruta                           | Acceso   | Descripción                                                                                     |
| :--------- | :----------------------------- | :------- | :----------------------------------------------------------------------------------------------- |
| `POST`   | `/clientes/registro`         | Público | Registra un cliente nuevo o activa la cuenta web de uno existente por `telefono` (`201`).    |
| `POST`   | `/clientes/login`            | Público | Inicia sesión con `telefono` y `password`, emite JWT y establece la cookie de sesión.      |
| `POST`   | `/clientes/logout`           | Público | Cierra la sesión limpiando la cookie.                                                           |
| `GET`    | `/clientes/perfil`           | Cliente  | Obtiene los datos del cliente autenticado.                                                       |
| `PATCH`  | `/clientes/perfil`           | Cliente  | Actualiza los datos propios del cliente.                                                         |
| `PATCH`  | `/clientes/cambiar-password` | Cliente  | Cambia la contraseña verificando `passwordActual` y `passwordNueva`.                        |
| `GET`    | `/clientes`                  | Admin    | Lista clientes (`?activos=true`, `?botHabilitado=true\|false`, `?cuentaActiva=true\|false`). |
| `GET`    | `/clientes/:id`              | Admin    | Obtiene un cliente por su ID (`UUID`).                                                         |
| `POST`   | `/clientes`                  | Admin    | Crea un cliente en la base de datos sin activar cuenta web por defecto (`201`).                |
| `PATCH`  | `/clientes/:id`              | Admin    | Actualiza un cliente (incluyendo `botHabilitado`, `activo` y `cuentaActiva`).              |
| `DELETE` | `/clientes/:id`              | Admin    | Elimina un cliente por su ID.                                                                    |

**Body ejemplo (`POST /clientes/registro`):**

```json
{
  "telefono": "04141234567",
  "password": "MiPasswordSegura123",
  "nombreCompleto": "Carlos Pérez",
  "email": "carlos@ejemplo.com",
  "tipoDocumento": "V",
  "numeroDocumento": "25123456"
}
```

**Body ejemplo (`POST /clientes/login`):**

```json
{
  "telefono": "04141234567",
  "password": "MiPasswordSegura123"
}
```

---

## Manejo de Errores

Todas las respuestas de error siguen un formato uniforme sin exponer detalles internos de la base de datos:

- `400 Bad Request`: errores de validación de entrada (Zod), formato inválido (`22P02`) o violación de restricciones `CHECK` (`23514`).
- `404 Not Found`: recurso no encontrado.
- `409 Conflict`: duplicidad de claves únicas (`23505`) o violación de clave foránea (`23503`).
- `500 Internal Server Error`: errores inesperados del servidor.
