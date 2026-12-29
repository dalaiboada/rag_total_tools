# Endpoints de Clientes (`/clientes`)

Un cliente puede ser creado en la base de datos por un administrador (o automáticamente desde WhatsApp) con `cuentaActiva: false` y sin contraseña. Si desea acceder a la plataforma web, puede registrarse mediante `POST /clientes/registro`.

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/clientes/registro` | Público | Registra un cliente nuevo o activa la cuenta web de uno existente por `telefono` (`201`). |
| `POST` | `/clientes/login` | Público | Inicia sesión con `telefono` y `password`, emite JWT y establece la cookie de sesión. |
| `POST` | `/clientes/logout` | Público | Cierra la sesión limpiando la cookie. |
| `GET` | `/clientes/perfil` | Cliente | Obtiene los datos del cliente autenticado. |
| `PATCH` | `/clientes/perfil` | Cliente | Actualiza los datos propios del cliente. |
| `PATCH` | `/clientes/cambiar-password` | Cliente | Cambia la contraseña verificando `passwordActual` y `passwordNueva`. |
| `GET` | `/clientes` | Admin | Lista clientes (`?activos=true`, `?botHabilitado=true\|false`, `?cuentaActiva=true\|false`). |
| `GET` | `/clientes/:id` | Admin | Obtiene un cliente por su ID (`UUID`). |
| `POST` | `/clientes` | Admin | Crea un cliente en la base de datos sin activar cuenta web por defecto (`201`). |
| `PATCH` | `/clientes/:id` | Admin | Actualiza un cliente (incluyendo `botHabilitado`, `activo` y `cuentaActiva`). |
| `DELETE` | `/clientes/:id` | Admin | Elimina un cliente por su ID. |

**Entrada (`POST /clientes/registro`):**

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

**Salida (`POST /clientes/registro` `201 Created` y `POST /clientes/login` `200 OK`):**

```json
{
  "cliente": {
    "id": "ff0e8400-e29b-41d4-a716-446655440010",
    "whatsappId": "584141234567@c.us",
    "tipoDocumento": "V",
    "numeroDocumento": "25123456",
    "nombreCompleto": "Carlos Pérez",
    "email": "carlos@ejemplo.com",
    "telefono": "04141234567",
    "cuentaActiva": true,
    "direccionEnvio": null,
    "empresaEnvio": null,
    "latitud": null,
    "longitud": null,
    "botHabilitado": true,
    "activo": true,
    "ultimoAcceso": "2026-12-29T08:00:00.000Z",
    "createdAt": "2026-12-29T08:00:00.000Z",
    "updatedAt": "2026-12-29T08:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Salida (`GET /clientes/perfil`, `GET /clientes/:id`, `POST /clientes`, `PATCH`, `DELETE` — objeto cliente sin `passwordHash`):**

Devuelve el mismo objeto `cliente` mostrado arriba (y en `GET /clientes` un arreglo `[ { ... }, ... ]`).
