# OverloadLab — frontend

Aplicación web para seguir un programa progresivo de flexiones. Permite crear una cuenta, hacer el test inicial, completar sesiones y consultar el progreso.

## Funcionalidades

- Registro e inicio de sesión con email y contraseña.
- Panel de entrenamiento con el estado y la sesión disponible.
- Test inicial para asignar el nivel.
- Registro de series, temporizador de descanso y resultado de la sesión.
- Historial de tests y entrenamientos.
- Guardado local del borrador de una sesión para poder retomarla.

La autenticación y los datos de entrenamiento se obtienen de la API. El plan de niveles y sesiones se define en `src/data/program/progresion_flexiones.json`.

## Tecnologías

- React 19, TypeScript y Vite.
- React Router para las rutas.
- TanStack Query para consultar y actualizar datos de la API.
- Tailwind CSS 4 y estilos compartidos en `src/index.css`.

## Requisitos

- Node.js compatible con la versión de Vite del proyecto.
- npm.
- API de OverloadLab disponible para iniciar sesión y cargar los datos de entrenamiento.

## Puesta en marcha

Desde esta carpeta (`frontend/OverloadLab-app`):

```bash
npm install
```

Copia `.env.example` a `.env` y configura la URL de la API:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

La aplicación usa `http://localhost:8080` si no se define esta variable. Después, inicia el servidor de desarrollo:

```bash
npm run dev
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Comprueba los tipos y genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la versión compilada. |
| `npm run lint` | Ejecuta ESLint. |

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Landing pública. |
| `/login` | Inicio de sesión y creación de cuenta. |
| `/inicio` | Panel principal de entrenamiento. |
| `/test` | Test inicial de repeticiones. |
| `/hoy` | Sesión disponible y temporizador de descanso. |
| `/resultado` | Resultado de la última sesión. |
| `/historial` | Historial y progreso. |

Las rutas de entrenamiento requieren autenticación. Si no hay un token guardado, se redirige a `/login`; si la API rechaza el token, se elimina la sesión local y también se redirige al login.

## Integración con la API

La URL base se configura con `VITE_API_BASE_URL`. El cliente HTTP añade el token como `Bearer` en las peticiones protegidas. Si la API devuelve `401`, se limpia la sesión local y se redirige al login.

La aplicación utiliza estos endpoints:

| Método | Endpoint | Uso |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Crear una cuenta. |
| `POST` | `/api/auth/login` | Iniciar sesión. |
| `GET` | `/api/me/state` | Obtener el estado de entrenamiento. |
| `GET` | `/api/me/history?page=<page>&size=<size>` | Consultar el historial paginado. |
| `POST` | `/api/me/test` | Guardar el resultado del test inicial. |
| `POST` | `/api/me/sessions` | Guardar una sesión completada. |

El token de autenticación y el borrador de sesión se guardan en el almacenamiento local del navegador.

## Estructura principal

```text
src/
├── app/                 # Rutas, layouts, autenticación y hooks
├── data/
│   ├── api/             # Cliente HTTP, autenticación y repositorio de entrenamiento
│   ├── program/         # Definición del programa de flexiones
│   └── repository/      # Contratos del repositorio
├── domain/
│   ├── program/         # Tipos y acceso a niveles y sesiones
│   └── progression/     # Estado y reglas de progresión
├── lib/                 # Utilidades comunes, como fechas
└── pages/               # Landing, login y páginas de entrenamiento
```
