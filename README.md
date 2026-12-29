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

La referencia completa de la API (rutas, parámetros, ejemplos de entrada y **formatos de salida JSON** para frontend) está organizada por entidad en la carpeta `docs/`:

| Recurso | Ruta base | Documentación |
| :--- | :--- | :--- |
| Sistema y Errores (`/health`, `/estadisticas`) | `/health`, `/estadisticas` | [docs/endpoints-sistema.md](./docs/endpoints-sistema.md) |
| Categorías | `/categorias` | [docs/endpoints-categorias.md](./docs/endpoints-categorias.md) |
| Subcategorías | `/subcategorias` | [docs/endpoints-subcategorias.md](./docs/endpoints-subcategorias.md) |
| Productos | `/productos` | [docs/endpoints-productos.md](./docs/endpoints-productos.md) |
| Manuales Chunks | `/manuales-chunks` | [docs/endpoints-manuales-chunks.md](./docs/endpoints-manuales-chunks.md) |
| Estados | `/estados` | [docs/endpoints-estados.md](./docs/endpoints-estados.md) |
| Ciudades | `/ciudades` | [docs/endpoints-ciudades.md](./docs/endpoints-ciudades.md) |
| Sedes | `/sedes` | [docs/endpoints-sedes.md](./docs/endpoints-sedes.md) |
| Inventarios | `/inventarios` | [docs/endpoints-inventarios.md](./docs/endpoints-inventarios.md) |
| Administradores | `/administradores` | [docs/endpoints-administradores.md](./docs/endpoints-administradores.md) |
| Clientes | `/clientes` | [docs/endpoints-clientes.md](./docs/endpoints-clientes.md) |
