# Endpoints del Asistente (`/asistente`)

Permite monitorear y reiniciar el canal de WhatsApp, configurar el comportamiento del agente (prompt, temperatura, estado) y consultar el historial y auditoría de las conversaciones.

| Método | Ruta | Query / Params | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/asistente/estado` | — | Devuelve el estado actual de la conexión de WhatsApp (`desconectado`, `conectando`, `conectado` o `error`). |
| `POST` | `/asistente/reiniciar` | — | Detiene y reinicia el canal de WhatsApp para restablecer la sesión. |
| `GET` | `/asistente/configuracion` | — | Obtiene la configuración activa del agente (crea la de defecto si no existe). |
| `PATCH` | `/asistente/configuracion` | — | Actualiza parcialmente la configuración del agente (`activo`, `nombreAgente`, `systemPrompt`, `maxMsgsHist`, `temperatura`). |
| `GET` | `/asistente/conversaciones` | `?clienteId=<uuid>`, `?estado=activa\|pausada\|cerrada` | Lista las conversaciones registradas ordenadas por actividad reciente. |
| `GET` | `/asistente/conversaciones/:id/mensajes` | `id` (UUID) | Obtiene el historial completo de mensajes y auditoría de una conversación. |
| `PATCH` | `/asistente/conversaciones/:id/estado` | `id` (UUID) | Cambia el estado de una conversación (`activa`, `pausada` o `cerrada`). |

**Entrada (`PATCH /asistente/configuracion`):**

```json
{
  "activo": true,
  "nombreAgente": "Asistente Total Tools",
  "systemPrompt": "Eres el asistente virtual oficial de Total Tools...",
  "maxMsgsHist": 10,
  "temperatura": 0.2
}
```

**Entrada (`PATCH /asistente/conversaciones/:id/estado`):**

```json
{
  "estado": "pausada"
}
```

**Salida (`GET /asistente/estado` y `POST /asistente/reiniciar` `200 OK`):**

```json
{
  "estado": "conectado"
}
```

**Salida (`GET` / `PATCH /asistente/configuracion` `200 OK`):**

```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440020",
  "activo": true,
  "nombreAgente": "Asistente Total Tools",
  "systemPrompt": "Eres el asistente virtual oficial de Total Tools...",
  "maxMsgsHist": 10,
  "temperatura": 0.2,
  "updatedAt": "2026-12-30T11:00:00.000Z"
}
```

**Salida (`GET /asistente/conversaciones/:id/mensajes` `200 OK`):**

```json
[
  {
    "id": "bb0e8400-e29b-41d4-a716-446655440021",
    "conversacionId": "cc0e8400-e29b-41d4-a716-446655440022",
    "rol": "asistente",
    "contenido": "El precio de la Lijadora de Palma 240W es de 44.39.",
    "contextoUsado": {
      "productos": [],
      "sedes": [],
      "manuales": []
    },
    "modeloLlm": "command-r-plus-08-2024",
    "latenciaMs": 2450,
    "error": null,
    "createdAt": "2026-12-30T11:00:02.000Z"
  }
]
```
