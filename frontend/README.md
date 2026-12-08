# Cliente Web - Chat en Tiempo Real

Aplicación cliente desarrollada con **React**, **Vite**, **Tailwind CSS 4** y **Socket.IO Client** para la gestión de conversaciones y mensajería instantánea, integrada con una API RESTful y WebSockets sobre **Bun**, **Express**, **Prisma** y **PostgreSQL**.

## Requisitos previos

- **Bun** instalado (`v1.x` o superior)
- **Docker** activo para el contenedor de PostgreSQL
- **Backend** en ejecución en `http://localhost:3000`

## Instalación y configuración

1. Instalar las dependencias del proyecto:
   ```powershell
   bun install
   ```

2. Configurar las variables de entorno copiando la plantilla de ejemplo:
   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Verificar que el archivo `.env.local` apunte a la URL del servidor backend:
   ```env
   VITE_BACKEND_URL=http://localhost:3000
   ```

## Comandos de ejecución

- **Servidor de desarrollo:**
  ```powershell
  bun --bun run dev --host localhost --port 5173 --strictPort
  ```
- **Compilación para producción:**
  ```powershell
  bun --bun run build
  ```

## Estructura del proyecto

```text
frontend/
├── public/                 # Recursos estáticos
├── src/
│   ├── components/         # AuthForm, Chat, ConnectionBadge, ConversationSidebar, MessageComposer, MessageList
│   ├── hooks/              # useChatSocket (gestión de conexión y eventos Socket.IO)
│   ├── services/           # api.js (cliente HTTP para peticiones REST con JWT)
│   ├── App.jsx             # Controlador principal de sesión
│   ├── index.css           # Configuración de Tailwind CSS 4
│   └── main.jsx            # Punto de entrada de React
├── .env.example            # Plantilla de variables de entorno
├── index.html              # Documento HTML base
├── package.json            # Dependencias y scripts
└── vite.config.js          # Configuración de Vite y Tailwind
```

## Arquitectura de comunicación

- **API REST (`/api`):** Registro e inicio de sesión con tokens JWT, listado de usuarios, creación de conversaciones y carga inicial del historial de mensajes persistidos en PostgreSQL.
- **Socket.IO:** Conexión autenticada mediante JWT para el envío (`message:send`) y recepción instantánea (`message:new`) de mensajes en tiempo real, con deduplicación en cliente por identificador único de mensaje.