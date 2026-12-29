# Endpoints de Administradores (`/administradores`)

No existe registro público: los administradores solo pueden ser creados por otro administrador autenticado. Las rutas protegidas aceptan el JWT mediante cookie `httpOnly` (`token` por defecto) o cabecera `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/administradores/login` | Público | Autentica con `correo` y `password`, emite JWT y establece la cookie de sesión. |
| `POST` | `/administradores/logout` | Público | Cierra la sesión limpiando la cookie. |
| `GET` | `/administradores/perfil` | Autenticado | Obtiene los datos del administrador autenticado. |
| `PATCH` | `/administradores/perfil` | Autenticado | Actualiza los datos propios (`nombre`, `apellido`, `correo`). |
| `PATCH` | `/administradores/cambiar-password` | Autenticado | Cambia la contraseña verificando `passwordActual` y `passwordNueva`. |
| `GET` | `/administradores` | Autenticado | Lista los administradores (`?activos=true` opcional). |
| `GET` | `/administradores/:id` | Autenticado | Obtiene un administrador por su ID (`UUID`). |
| `POST` | `/administradores` | Autenticado | Crea un nuevo administrador (`201`). |
| `PATCH` | `/administradores/:id` | Autenticado | Actualiza parcialmente un administrador (`nombre`, `apellido`, `correo`, `activo`). |
| `DELETE` | `/administradores/:id` | Autenticado | Elimina un administrador (impide eliminarse a sí mismo). |

**Entrada (`POST /administradores/login`):**

```json
{
  "correo": "admin@totaltools.com",
  "password": "MiPasswordSeguro123"
}
```

**Salida (`POST /administradores/login` — `200 OK`):**

```json
{
  "administrador": {
    "id": "dd0e8400-e29b-41d4-a716-446655440008",
    "nombre": "Carlos",
    "apellido": "Admin",
    "correo": "admin@totaltools.com",
    "activo": true,
    "createdAt": "2026-12-29T08:00:00.000Z",
    "updatedAt": "2026-12-29T08:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Salida (`POST /administradores/logout` y `PATCH /administradores/cambiar-password` — `200 OK`):**

```json
{
  "mensaje": "Sesión cerrada correctamente"
}
```

*(Para `cambiar-password` el mensaje es `"Contraseña actualizada correctamente"`).*

**Entrada (`POST /administradores`):**

```json
{
  "nombre": "María",
  "apellido": "González",
  "correo": "maria@totaltools.com",
  "password": "admin123",
  "activo": true
}
```

**Salida (`GET /administradores/perfil`, `GET /administradores/:id`, `POST /administradores`, `PATCH`, `DELETE` — objeto administrador sin `passwordHash`):**

```json
{
  "id": "ee0e8400-e29b-41d4-a716-446655440009",
  "nombre": "María",
  "apellido": "González",
  "correo": "maria@totaltools.com",
  "activo": true,
  "createdAt": "2026-12-29T08:00:00.000Z",
  "updatedAt": "2026-12-29T08:00:00.000Z"
}
```

*(En `GET /administradores` devuelve un arreglo `[ { ... }, ... ]`).*
