# AGENTS.md

Documento de handoff del proyecto OverloadLab para agentes de IA y personas que se incorporen.

- Última actualización: 2026-12-16
- Repo: `https://github.com/Sergiomsrs/OverloadLab.git`
- Rama: `main`
- HEAD al actualizar: `3758bbc`
- Idioma: español para documentación y UI; identificadores de código en inglés.
- Objetivo de este archivo: explicar el estado actual, la arquitectura, las decisiones, los comandos y el trabajo pendiente. Si cambia el estado del proyecto, actualízalo al final de la sesión.

## 1. Reglas rápidas para agentes

1. La API Spring Boot es la fuente de verdad del estado de entrenamiento. No volver a calcular el progreso en el frontend salvo que se decida explícitamente lo contrario.
2. No reintroducir el repositorio local de eventos en `localStorage`. El único estado local permitido es la sesión de auth (`overloadlab.auth.v1`) y el draft de la sesión en curso (`overloadlab.draft.v1`).
3. No activar Flyway en desarrollo. El entorno de desarrollo actual es H2 en memoria con `spring.jpa.hibernate.ddl-auto=update`.
4. No configurar despliegue ni Dokploy salvo petición explícita.
5. No hacer commit salvo petición explícita del usuario.
6. No ejecutar compilación o tests Java desde el entorno del agente salvo que el usuario lo pida y `JAVA_HOME`/JDK estén disponibles. El usuario ejecuta `./mvnw test`.
7. Después de tocar frontend, ejecutar `npm run lint` y `npm run build`.
8. No copiar secretos reales al repo ni a este documento. Documentar solo nombres de variables.
9. Si se modifica el JSON del programa, sincronizar las tres copias:
   - `docs/progresion_flexiones.json`
   - `backend/OverloadLab-api/src/main/resources/program/progresion_flexiones.json`
   - `frontend/OverloadLab-app/src/data/program/progresion_flexiones.json`
10. Mantener comentarios de código al mínimo; el estilo actual evita comentarios innecesarios.

## 2. Qué es OverloadLab

Aplicación para seguir un plan progresivo de flexiones:

1. El usuario hace un test inicial.
2. La API asigna un nivel según repeticiones.
3. El usuario completa sesiones con series fijas y una serie AMRAP.
4. El servidor evalúa cada sesión, calcula `passed`, actualiza nivel/sesión y fecha de disponibilidad.
5. La UI muestra estado actual, sesión de hoy, resultado y historial.

Reglas de dominio implementadas en backend:

- Un test reinicia la progresión y asigna nivel con `ProgramCatalog.levelForReps(reps)`.
- Una sesión superada avanza a la siguiente sesión, siguiente nivel o mantenimiento.
- Una sesión no superada repite la sesión; si `repeatCycleAfterConsecutiveFails` está configurado, puede reiniciar el ciclo.
- `availableFrom`:
  - tras test: fecha del test;
  - tras sesión: `fecha_sesión + rest_after_days + 1`.
- `canTrainToday = availableFrom == null ? status == IN_PROGRESS : hoy >= availableFrom`.
- `canTrainBeforeAvailableFrom` refleja la configuración `app.progression.allow-train-before-available-from`.
- `TrainingService` rechaza fechas futuras con `400`.
- Si `allow-train-before-available-from=false` y se intenta entrenar antes de `availableFrom`, responde `409`.
- El servidor recalcula `passed`; el frontend no envía ese campo.
- Las fechas de negocio usan `Europe/Madrid`.

## 3. Estructura del repositorio

```text
OverloadLab/
├── AGENTS.md
├── docs/
│   ├── especificacion-app-flexiones.md
│   └── progresion_flexiones.json
├── backend/
│   └── OverloadLab-api/
│       ├── pom.xml
│       ├── mvnw / mvnw.cmd
│       ├── .env.example
│       └── src/main/java/org/mendez/mr/overloadlabapi/
│           ├── config/
│           ├── auth/
│           ├── common/
│           ├── user/
│           ├── program/
│           ├── progression/
│           └── training/
└── frontend/
    └── OverloadLab-app/
        ├── package.json
        ├── .env.example
        ├── index.html
        └── src/
            ├── app/
            ├── data/
            ├── domain/
            ├── lib/
            └── pages/
```

### Backend

Ruta: `backend/OverloadLab-api`

Tecnología: Spring Boot 4.2.0, Java 21, Maven wrapper, JPA, H2/PostgreSQL, Spring Security, JJWT.

Archivos y áreas clave:

- `pom.xml`: dependencias; no incluye Flyway.
- `src/main/resources/application.properties`: H2 por defecto, JWT, CORS, progresión y seed de usuarios.
- `.env.example`: plantilla de variables locales. `.env` existe en local pero está ignorado.
- `config/AppConfig.java`: `Clock` y `ZoneId Europe/Madrid`.
- `config/SecurityConfig.java`: seguridad stateless, CORS, BCrypt y filtro JWT.
- `config/DevDataSeeder.java`: usuarios demo cuando `app.seed.enabled=true`.
- `config/ProgressionProperties.java`: config de progresión.
- `auth/AuthController.java`: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
- `auth/AuthService.java`: alta, login, email normalizado, hash BCrypt.
- `auth/JwtService.java` y `auth/JwtAuthFilter.java`: emisión y validación de Bearer tokens.
- `common/SecurityUtils.java`: obtiene el `UUID` del usuario autenticado.
- `common/exception/GlobalExceptionHandler.java`: respuestas de error, incluido mapeo de conflictos a `409`.
- `program/ProgramCatalog.java`: carga JSON, valida catálogo y calcula siguiente sesión/nivel.
- `program/model/`: `Program`, `Level`, `Workout`, `ProgramSet`, `Maintenance`, `NextWorkout`.
- `progression/ComputeState.java`: deriva `TrainingState` desde eventos.
- `progression/EvaluateSession.java`: valida que todas las series requeridas estén registradas y superadas.
- `training/TrainingController.java`: endpoints `/api/me`.
- `training/TrainingService.java`: registro de test/sesión, validaciones e historial.
- `training/dto/`: contratos de respuesta y petición.
- `training/TestResult.java`, `WorkoutSession.java`, `SetLog.java`: persistencia.
- `src/main/resources/db/migration/V1__app_user.sql` y `V2__training_tables.sql`: SQL presente para una futura activación de Flyway; actualmente no se ejecuta.
- `src/test/`: tests unitarios de catálogo, progresión, evaluación y tests de integración Spring con H2.

### Frontend

Ruta: `frontend/OverloadLab-app`

Tecnología: React 19, TypeScript, Vite 8, React Router 7, TanStack Query 5, Tailwind 4, Fontsource.

Archivos y áreas clave:

- `src/main.tsx`: `QueryClientProvider` + `App`.
- `src/App.tsx`: `RouterProvider`.
- `src/app/router.tsx`: rutas públicas y protegidas.
- `src/app/RequireAuth.tsx`: redirect a `/login` si no hay token.
- `src/app/Layout.tsx`: shell con bottom nav de `/inicio` y `/historial`.
- `src/app/FlowLayout.tsx`: shell para `/test`, `/hoy`, `/resultado`.
- `src/app/AppHeader.tsx`: menú contextual, navegación y logout.
- `src/data/api/config.ts`: `VITE_API_BASE_URL`, default `http://localhost:8080`.
- `src/data/api/http.ts`: `apiFetch`, Bearer token, `ApiError`, redirect en `401`.
- `src/data/api/auth.ts`: login y registro.
- `src/data/api/authStorage.ts`: sesión en `overloadlab.auth.v1`.
- `src/data/api/types.ts`: tipos de respuestas API.
- `src/data/api/apiTrainingRepository.ts`: implementación HTTP de `TrainingRepository` + draft local.
- `src/data/repository/trainingRepository.ts`: contrato del repositorio y tipos de entrada/salida.
- `src/app/hooks.ts`: queries y mutations con TanStack Query.
- `src/pages/LoginPage.tsx`: login/registro.
- `src/pages/HomePage.tsx`: dashboard.
- `src/pages/TestPage.tsx`: test inicial/repetición.
- `src/pages/TodayPage.tsx`: sesión, temporizador, wake lock, draft y guardado.
- `src/pages/ResultPage.tsx`: resultado de sesión.
- `src/pages/HistoryPage.tsx`: progreso e historial.
- `src/pages/LandingPage.tsx`: landing pública.
- `src/domain/program/`: modelos y utilidades del JSON local.
- `src/domain/progression/`: módulos TS antiguos de progresión; actualmente no son usados por la app.
- `src/lib/date.ts`: fecha local, formato y utilidades.
- `src/index.css`: tokens de diseño, componentes y responsive.
- `public/images/`: fondos e imagen de landing.

## 4. Contratos y flujo de datos

Endpoints backend:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

GET  /api/program/levels
GET  /api/program/levels/{levelId}

GET  /api/me/state
POST /api/me/test
POST /api/me/sessions
GET  /api/me/history?page=0&size=20
```

Respuestas importantes:

- `StateResponse`: `status`, `levelId`, `workoutId`, `attempt`, `availableFrom`, `canTrainToday`, `canTrainBeforeAvailableFrom`, `lastEventDate`, `level`, `workout`, `maintenance`.
- `TestResponse`: incluye el `state` resultante.
- `SessionResponse`: `sessionId`, `passed`, `state`.
- `HistoryItem`: `id`, `kind`, `date`, `reps`, `assignedLevelId`, `workoutId`, `levelId`, `passed`, `totalReps`, `sets`.
- `PageResponse<T>`: `content`, `page`, `size`, `totalElements`, `totalPages`.

Flujo frontend:

1. `LoginPage` llama a `/api/auth/login` o `/api/auth/register`.
2. Guarda `{token, user}` en `localStorage`.
3. `RequireAuth` protege las rutas de app.
4. TanStack Query llama a `/api/me/state` y `/api/me/history`.
5. Las páginas renderizan el estado devuelto por la API.
6. `POST /api/me/test` y `POST /api/me/sessions` invalidan queries de estado e historial.
7. `TodayPage` pasa el resultado y las series a `ResultPage` vía router `location.state`.

## 5. Decisiones actuales

- Desarrollo con H2 en memoria; PostgreSQL queda como dependencia/driver para el futuro.
- Sin Flyway activo; `ddl-auto=update` para desarrollo.
- API como fuente de verdad; storage local solo para auth y draft.
- Sin fallback local de entrenamiento.
- Auth JWT con Bearer token en `localStorage`.
- Base URL de API configurada únicamente con `VITE_API_BASE_URL`; no hay proxy Vite.
- CORS local permite `http://localhost:5173`.
- Sin despliegue actual.
- Usuarios seed:
  - `demo@overloadlab.test` / `Password123!`
  - `demo2@overloadlab.test` / `Password123!`
- UI y documentación en español; identificadores de código en inglés.
- El usuario ejecuta tests Java; el agente ejecuta lint/build de frontend.

## 6. Comandos

Desde la raíz del repo:

```bash
# Backend
cd backend/OverloadLab-api && ./mvnw test

# Frontend
cd frontend/OverloadLab-app
npm run lint
npm run build
npm run dev
npm run preview
```

`npm run build` ejecuta `tsc -b && vite build`.

En Windows CMD/PowerShell:

```cmd
cd backend\OverloadLab-api && .\mvnw.cmd test
```

Entorno observado: Node `v22.17.0`, npm `10.9.2`. En el shell del agente no había JDK/`JAVA_HOME`, por eso los tests Java los ejecuta el usuario.

## 7. Estado actual del trabajo

### Backend

- Fase 2 implementada y limpia en git.
- Auth, catálogo, progresión, endpoints `/api/me`, H2 y seeds funcionando.
- Reports ignorados de Surefire muestran 23 tests, 0 fallos y 0 errores; confirmar con `./mvnw test` en entorno del usuario.
- Migraciones SQL existen pero Flyway no está activo.

### Frontend

- La migración a API está implementada en el working tree, aún no commiteada.
- `npm run lint` y `npm run build` pasaron tras la integración.
- Se eliminó `src/data/local/localStorageRepository.ts`.
- Se añadieron `src/data/api/*` y `src/app/RequireAuth.tsx`.
- La UI usa API state/history; el draft sigue en localStorage.

### Snapshot de git al actualizar este documento

Modificados:

```text
frontend/OverloadLab-app/src/app/AppBackground.tsx
frontend/OverloadLab-app/src/app/AppHeader.tsx
frontend/OverloadLab-app/src/app/Layout.tsx
frontend/OverloadLab-app/src/app/hooks.ts
frontend/OverloadLab-app/src/app/router.tsx
frontend/OverloadLab-app/src/data/repository/trainingRepository.ts
frontend/OverloadLab-app/src/index.css
frontend/OverloadLab-app/src/pages/HistoryPage.tsx
frontend/OverloadLab-app/src/pages/HomePage.tsx
frontend/OverloadLab-app/src/pages/LandingPage.tsx
frontend/OverloadLab-app/src/pages/LoginPage.tsx
frontend/OverloadLab-app/src/pages/ResultPage.tsx
frontend/OverloadLab-app/src/pages/TestPage.tsx
frontend/OverloadLab-app/src/pages/TodayPage.tsx
```

Eliminados:

```text
frontend/OverloadLab-app/public/favicon.svg
frontend/OverloadLab-app/src/data/local/localStorageRepository.ts
```

Sin seguimiento:

```text
AGENTS.md
frontend/OverloadLab-app/.env.example
frontend/OverloadLab-app/public/images/favicon.svg
frontend/OverloadLab-app/src/app/RequireAuth.tsx
frontend/OverloadLab-app/src/data/api/apiTrainingRepository.ts
frontend/OverloadLab-app/src/data/api/auth.ts
frontend/OverloadLab-app/src/data/api/authStorage.ts
frontend/OverloadLab-app/src/data/api/config.ts
frontend/OverloadLab-app/src/data/api/http.ts
frontend/OverloadLab-app/src/data/api/types.ts
```

## 8. Pendiente y posibles mejoras

Prioridad alta:

1. Ejecutar `./mvnw test` en entorno del usuario.
2. Hacer prueba E2E manual con los usuarios demo:
   - login;
   - test inicial;
   - sesión en `/hoy`;
   - resultado;
   - historial;
   - logout;
   - política de descanso con `APP_PROGRESSION_ALLOW_TRAIN_BEFORE_AVAILABLE_FROM=false` para verificar `409`.
3. Commitear la integración frontend cuando el usuario lo pida.
4. Actualizar `docs/especificacion-app-flexiones.md`: todavía mezcla fase 1 “frontend local/sin auth” con fase 2 implementada.

Prioridad media:

5. Decidir si el frontend debe consumir `/api/program/*` o mantener el JSON embebido. Hoy hay dos fuentes en frontend/backend.
6. Corregir favicon: `index.html` referencia `/favicon.svg`, pero el archivo nuevo está en `public/images/favicon.svg`.
7. Ajustar `HistoryPage.tsx`: pide `size=500`, pero `TrainingService.history()` limita `size` a `100`. Implementar paginación real o limitar la petición.
8. Limpiar o testear los módulos `src/domain/progression/computeState.ts` y `evaluateSession.ts`; ya no los usa la app.
9. Añadir tests de controller/security/JWT si se quiere cobertura de contrato HTTP.

Prioridad baja / futura:

10. Definir estrategia de producción: PostgreSQL, Flyway, `ddl-auto=validate`, secretos reales, seed desactivado.
11. Revisar defaults de seguridad: `app.jwt.secret` y `app.seed.enabled=true` son adecuados para desarrollo, no producción.
12. Confirmar si sigue en alcance PWA/offline; no hay manifest ni service worker.
13. Confirmar si se requiere programación detallada de mantenimiento semanal; hoy solo se muestra estado de mantenimiento y label del JSON.

## 9. Known gotchas

- `HistoryPage` usa `useHistory(0, 500)`, pero el backend limita el tamaño a 100.
- `ResultPage` depende del estado que `TodayPage` pasa por router; al recargar `/resultado` usa el historial como fallback.
- `apiFetch` hace redirect duro a `/login` en `401` de una petición autenticada; también limpia auth.
- `RequireAuth` solo comprueba existencia de token; la validez real se descubre cuando la API responde `401`.
- El draft de sesión sigue en `localStorage`; eso es intencionado.
- `canTrainBeforeAvailableFrom` es configuración global, no decisión del usuario.
- Los users seed se crean al arrancar si `app.seed.enabled=true`.
- Las migraciones SQL no se ejecutan porque Flyway no está configurado.
- No modificar una sola copia del JSON de programa.
- No volver a poner lógica de `computeState`/`evaluateSession` en el frontend salvo decisión explícita.

## 10. Cómo continuar

Cuando se retome el proyecto:

1. Leer este archivo y `docs/especificacion-app-flexiones.md`.
2. Verificar git status antes de asumir que este snapshot sigue vigente.
3. Ejecutar checks:
   - backend: `./mvnw test` por el usuario;
   - frontend: `npm run lint` y `npm run build` por el agente.
4. Elegir una sola tarea pendiente, preferiblemente en orden de prioridad.
5. Mantener API como fuente de verdad.
6. Actualizar este `AGENTS.md` si cambia arquitectura, estado, comandos o decisiones.
