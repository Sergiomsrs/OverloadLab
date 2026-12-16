# App de progresión de flexiones — Especificación

Documento de partida para el desarrollo. Recoge lo acordado hasta ahora sobre el programa de entrenamiento, las reglas de progresión, la arquitectura y el modelo de datos.

Los datos del programa están en [`progresion_flexiones.json`](./progresion_flexiones.json), extraído de `Progresion_flexiones.pdf`. Este documento no repite las tablas: explica cómo se usan.

---

## 1. Qué es

Una app para seguir una rutina de flexiones por niveles que el autor ya ha hecho varias veces con buenos resultados. El usuario hace un test inicial (máximo de flexiones seguidas), la app lo coloca en un nivel y le va indicando qué sesión toca, con qué series, cuánto descansar y cuándo puede volver a entrenar. Registra lo que hace y decide si pasa a la siguiente sesión o repite.

Alcance inicial: uso personal. Si la app gusta, se quiere poder escalar a más usuarios. Las decisiones de diseño deben dejar esa puerta abierta sin construir ahora lo que no se necesita.

### 1.1 Alcance por fases

- **Fase 1 (actual): documentación + frontend.** Frontend funcional de principio a fin **sin backend**. Sin autenticación. Persistencia local en el navegador.
- **Fase 2 (más adelante): API + base de datos.** API en Spring Boot y Postgres desplegados en el mismo VPS (Postgres levantado con Dokploy, red interna de Docker). Autenticación propia: el backend emite y valida sus propios JWT. No se crea código de backend hasta que el autor lo pida.

Para que el paso a la fase 2 sea barato:
- El acceso a datos va detrás de una interfaz (`TrainingRepository`). En fase 1 la implementación guarda en almacenamiento local del navegador; en fase 2 será una implementación que llame a la API.
- La lógica de progresión (`computeState`) es un módulo TypeScript **puro**: recibe datos y devuelve datos, sin acceso a red, almacenamiento ni reloj interno (la fecha de hoy es un parámetro). Después se portará a Java en el backend, así que debe ser simple y estar bien cubierto por tests.

---

## 2. El programa de entrenamiento

### 2.1 Estructura

- **12 niveles**, elegidos por el resultado del test. En el PDF, cada tabla de nivel se llama "ciclo".
- Cada nivel tiene **sesiones** numeradas (Día 1, Día 2…).
- Cada sesión tiene **series**. Hay dos tipos:
  - `fixed`: hacer exactamente `reps` repeticiones.
  - `amrap`: serie final al máximo posible, con un mínimo objetivo `min_reps`.
- Cada sesión indica el **descanso entre series** (`rest_seconds`, "o más") y el **descanso mínimo tras la sesión** (`rest_after_days`).

### 2.2 Resumen de niveles

| id | Test (reps) | Sesiones por ciclo | Series por sesión (incl. la final al máximo) |
|---|---|---|---|
| `lt5` | 0–4 | 6 | 5 |
| `6-10` | 5–10 | 6 | 5 |
| `11-20` | 11–20 | 6 | 5 |
| `21-25` | 21–25 | 6 | 5 |
| `26-30` | 26–30 | 6 | 5 |
| `31-35` | 31–35 | 3 | 5 / 8 / 8 |
| `36-40` | 36–40 | 3 | 5 / 8 / 8 |
| `41-45` | 41–45 | 3 | 5 / 8 / 8 |
| `46-50` | 46–50 | 3 | 5 / 8 / 8 |
| `51-55` | 51–55 | 3 | 5 / 9 / 9 |
| `56-60` | 56–60 | 3 | 5 / 9 / 9 |
| `60+` | 61 o más | 3 | 5 / 9 / 9 |

Nota: el PDF deja el 5 exacto sin nivel (`<5` y `6-10`). Decisión confirmada: el 5 va al nivel `6-10` (`test_min = 5` en el JSON).

### 2.3 Descansos

- Niveles 1 a 5 (6 sesiones): descanso entre series de 60, 90, 120, 60, 90 y 120 s. Descanso mínimo tras sesión: 1, 1, 2, 1, 1, 2 días.
- Niveles 6 a 12 (3 sesiones): descanso entre series de 60, 45 y 45 s. Descanso mínimo tras sesión: 1, 1, 2 días.

### 2.4 Rutina de mantenimiento

Para quien termina el nivel `60+`. Está en el bloque `maintenance` del JSON: lunes 100 flexiones, miércoles la sesión del nivel `60+` (el PDF no dice cuál; se asume `60+-D1`), viernes test al máximo con mínimo 100, fin de semana descanso. Alternativa del PDF: flexiones cada 2 días, las que se pueda o 100 fijas.

**Fase 1:** al completar `60+` se muestra una pantalla simple de “Programa completado / mantenimiento” (sin agenda semanal detallada ni lógica de mantenimiento).

---

## 3. Formato del JSON (`progresion_flexiones.json`)

Los valores están transcritos tal cual del PDF, sin corregir. Las dudas están marcadas, no resueltas.

```
meta           notas de transcripción y review_flags (posibles erratas, ver §10)
levels[]       id, order, label, test_min, test_max (null en 60+),
               sessions_per_cycle, workouts[]
  workouts[]   id ("26-30-D1"), day, rest_seconds, rest_after_days,
               planned_reps_min, sets[]
    sets[]     n, type ("fixed" | "amrap"), reps (fixed) | min_reps (amrap)
maintenance    rutina de mantenimiento (§2.4)
progression    reglas de progresión (§4)
```

Notas:

- `planned_reps_min` = suma de las series fijas + el mínimo de la serie al máximo. Sirve para mostrar el volumen de la sesión.
- Los ids de nivel incluyen `+` (`60+`). Codificarlos al ponerlos en URLs.
- `test_min` del nivel `6-10` es 5 por decisión confirmada (§2.2).
- **No modificar los valores del JSON.** Si hay que corregir una errata, se hará con una capa de correcciones aparte, previa decisión del autor.

---

## 4. Reglas de progresión

Reconstruidas de la memoria del autor; el PDF no las especifica. Deben poder ajustarse con la experiencia.

1. **Sesión superada:** todas las series fijas hechas con sus repeticiones (`reps_done >= reps`) y la serie al máximo con `reps_done >= min_reps`.
2. **Sesión fallida:** si una serie fija no se completa, o la serie AMRAP queda por debajo de `min_reps`, la sesión cuenta como fallida. Una sesión abandonada a medias también cuenta como fallida completa.
3. **Registro de una sesión fallida/a medias:** la sesión se guarda como fallida y se repite entera. Se registran solo las series que el usuario sí realizó, con sus repeticiones reales (las no realizadas no se registran). El registro sirve como información/historial; la lógica de progresión solo necesita el resultado (`passed`) y la fecha.
4. **Sesión superada → siguiente sesión.** Si era la última del ciclo, se pasa al siguiente nivel sin repetir el test. Si era el último nivel (`60+`), se pasa a mantenimiento (fase 1: pantalla de completado).
5. **Sesión fallida → se repite esa misma sesión.** Se repite en la siguiente fecha disponible según el descanso mínimo (no al día siguiente salvo que el descanso sea 0).
6. **Descanso:** `availableFrom = fecha de la sesión + rest_after_days + 1` (día natural). Se interpreta "descanso mínimo 1 día" como un día entero libre (ej.: entrenas lunes, descanso 1 => disponible miércoles; descanso 2 => jueves). Se aplica igual tras una sesión fallida. El descanso no se puede saltar.
7. **Entrenar antes de `availableFrom`:** permitido, pero la app muestra un aviso (no bloquea). El valor de esta política debe quedar configurable.
8. **Test inicial:** fija el nivel y empieza en la sesión 1. Se puede empezar directamente tras el test (sin espera de descanso). Se puede repetir en cualquier momento; el último test manda.
9. **Intento (`attempt`):** número de vez que se realiza esa misma sesión (`workoutId`) dentro del estado actual. Derivado, no se persiste: `attempt = 1 + nº de sesiones registradas con ese workoutId desde el último test`. Tras un test nuevo, el contador vuelve a 1.
10. **Reinicio de ciclo (opcional, desactivado):** `repeat_cycle_after_consecutive_fails`. Con un número N, al fallar N veces seguidas la misma sesión se reinicia el nivel desde la sesión 1 y el contador de fallos vuelve a 0. Recomendación: empezar desactivado y activarlo con 3 si un nivel se atasca.
11. **Historial y test a mitad:** un test nuevo reinicia el estado (nivel asignado, sesión D1, intento 1). El historial anterior se conserva. Si hay test y sesión el mismo día, el orden de aplicación debe ser determinista (definir en implementación: recomendado aplicar por hora/orden de registro; en fase 1, por orden de creación).
12. Con puerta por sesión, completar la última sesión del ciclo implica haber superado todas las anteriores.

---

## 5. Arquitectura

### 5.1 Fase 1 (actual): frontend sin backend

```mermaid
flowchart LR
    UI[React SPA] --> D[Dominio puro TS\ncomputeState]
    UI --> R[TrainingRepository]
    R --> L[LocalStorageRepository]
    UI --> P[progresion_flexiones.json]
```

| Pieza | Responsabilidad |
|---|---|
| **React** (Vite, TypeScript, TanStack Query, React Router) | Interfaz, temporizador de descanso, sesión en curso. |
| **Dominio puro (TS)** | `computeState`, validación de sesión (`passed`), selección de nivel/sesión, cálculo de `availableFrom`/`attempt`. Sin red, sin storage, sin reloj interno. |
| **`TrainingRepository`** | Interfaz de acceso a datos. Fase 1: implementación local (almacenamiento del navegador). |
| **JSON del programa** | Fuente de verdad del programa, cargada por el front. |

Decisiones de fase 1:
- Sin autenticación.
- La sesión en curso vive en estado local/persistencia local y se guarda como registro al terminar (una sola acción de guardado).
- La fecha usada por la lógica es el **día natural** del usuario (zona `Europe/Madrid`), no un instante UTC.
- La UI permite registrar antes de `availableFrom` pero muestra aviso.
- Los valores provisionales (p. ej. política de aviso por descanso) se centralizan en configuración/constantes, no repartidos por el código.

### 5.2 Fase 2 (implementada: API Spring Boot)

```mermaid
flowchart LR
    R[React SPA] -- "JWT propio" --> API[Spring Boot API]
    R -- "login / registro" --> API
    API -- "JDBC" --> DB[(Postgres en el VPS · Dokploy)]
```

| Pieza | Responsabilidad |
|---|---|
| **React** | Interfaz, temporizador de descanso, estado de la sesión en curso. |
| **Spring Boot** | Autenticación, reglas de progresión, validación y API. Es lo único que escribe en la BD. |
| **Postgres (Dokploy)** | Persistencia del historial y de los usuarios. |

Decisiones de fase 2:

- **Backend Spring Boot** (Web, Data JPA, Security, Flyway, Validation, JWT propio).
- **El programa vive en el backend** como el JSON en el classpath (en git), cargado al arrancar y servido por la API. No hay tablas de programa.
- **El estado se deriva del historial**, no se guarda. No hay tabla `training_state`.
- **Los registros guardan copia de los objetivos** (`target_reps`, `min_reps`) para que corregir el programa no reescriba el historial.
- **La sesión en curso vive en el front** y se envía en **una sola petición al terminar**. El backend recalcula `passed` y no se fía del cliente.
- **Auth:** login y registro en Spring Boot; el backend emite JWT (HS256) y los valida en cada petición. `user_id` sale del `sub` del token.
- **Despliegue:** Spring Boot y Postgres en el mismo VPS mediante Dokploy; front estático bajo el mismo dominio, con proxy de `/api`.

### 5.3 Notas de despliegue con Dokploy (fase 2)

- La API y Postgres se levantan como servicios en Dokploy y se comunican por la **red interna de Docker** (hostname del servicio, puerto 5432). No es necesario exponer Postgres públicamente.
- El esquema y las migraciones los controla **Flyway** al arrancar la API.
- Configurar credenciales y secretos (usuario/password de Postgres, `JWT_SECRET`) como variables de entorno en Dokploy; nunca en git.
- Limitar la memoria de la JVM si el VPS se comparte: `-XX:MaxRAMPercentage=50` o un `-Xmx` fijo.
- Hacer copias de seguridad periódicas del volumen de Postgres.

---

## 6. Modelo de datos (fase 2, Postgres — no implementar en fase 1)

Todas las tablas de entrenamiento llevan `user_id` y el backend filtra siempre por el usuario autenticado.

```sql
create table test_result (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null,
  taken_at          date not null,
  reps              int  not null check (reps >= 0),
  assigned_level_id text not null          -- copia del nivel asignado
);

create table workout_session (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null,
  workout_id   text not null,              -- "26-30-D1"
  level_id     text not null,
  done_on      date not null,
  passed       boolean not null,           -- calculado por el backend
  created_at   timestamptz not null default now()
);

create table set_log (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references workout_session(id) on delete cascade,
  set_n        int  not null,
  type         text not null check (type in ('fixed','amrap')),
  target_reps  int,                        -- series fijas
  min_reps     int,                        -- serie al máximo
  reps_done    int  not null check (reps_done >= 0),
  unique (session_id, set_n)
);
```

Notas:
- Las fechas son el día natural del usuario (zona Europe/Madrid), no instantes UTC.
- En fase 1 no existe BD; el repositorio local debe guardar la información equivalente (tests, sesiones, series realizadas) para poder derivar el estado y mostrar historial.

---

## 7. Lógica de dominio: `computeState`

El corazón de la app. Debe ser una **función pura**: recibe datos y devuelve datos, sin BD, sin red, sin almacenamiento, sin reloj interno (la fecha de hoy es un parámetro).

Firma orientativa (fase 1, TypeScript; portable a Java en fase 2):

```ts
computeState(events: TrainingEvent[], today: LocalDate, program: Program, config: ProgressionConfig): TrainingState
```

`TrainingEvent` es un test o una sesión, ordenados de forma determinista por fecha y orden de registro. `LocalDate` representa un día natural (`YYYY-MM-DD`), no un instante.

Algoritmo:

```text
estado = SIN_TEST
para cada evento:
  Test(reps, fecha):
      nivel = nivelPara(reps); sesión = D1 del nivel; fallosSeguidos = 0
      availableFrom = fecha            // se puede empezar directamente tras el test
  Sesión(workoutId, fecha, passed):
      si passed:
          fallosSeguidos = 0
          avanzar: siguiente sesión | siguiente nivel | MANTENIMIENTO
      si no:
          fallosSeguidos++
          si repeat_cycle_after_consecutive_fails != null
             y fallosSeguidos >= N: sesión = D1 del mismo nivel; fallosSeguidos = 0
      availableFrom = fecha + rest_after_days(workoutId) + 1
devolver estado
```

Estado devuelto (mínimo): `status` (`NO_TEST` | `IN_PROGRESS` | `MAINTENANCE`), `levelId`, `workoutId`, `attempt`, `availableFrom`, `canTrainToday = today >= availableFrom`, `canTrainBeforeAvailableFrom` (política de UI), y datos de la sesión objetivo.

Reglas asociadas:
- `passed` se calcula al guardar la sesión y se almacena. `computeState` usa el valor guardado.
- `attempt = 1 + nº de sesiones registradas con ese workoutId desde el último test` (derivado).
- `levelForReps`: devuelve el nivel cuyo rango incluye `reps` (incluye el 5 en `6-10`).
- La comparación de fechas es por día natural.

Tests unitarios mínimos (sin mocks ni BD):

- Test inicial en cada frontera de nivel, incluido el 5 y el 61.
- Test inicial deja estado disponible el mismo día.
- Sesión superada avanza; última sesión del ciclo pasa de nivel; último nivel pasa a mantenimiento.
- Sesión fallida repite la misma sesión y respeta el descanso.
- AMRAP por debajo de `min_reps` cuenta como fallo.
- Sesión abandonada/a medias guardada como fallida: conserva reps realizadas y la siguiente acción es repetir la sesión.
- Descanso de 1 y de 2 días calculado bien (ej.: lunes + 1 día libre => miércoles).
- Fallo con `rest_after_days = 2` mantiene el descanso (no permite al día siguiente).
- N fallos seguidos con y sin `repeat_cycle_after_consecutive_fails`.
- Un test nuevo en mitad del programa reinicia el estado (y el `attempt` vuelve a 1).

---

## 8. API (fase 2, propuesta de contratos)

No implementar en fase 1. La interfaz `TrainingRepository` del frontend debe mapear de forma natural a estos contratos.

Todas las rutas `/api/me/*` requieren JWT.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/program/levels` | Lista de niveles: id, etiqueta, rango de test, sesiones. |
| `GET` | `/api/program/levels/{levelId}` | Nivel completo con sesiones y series. |
| `GET` | `/api/me/state` | Estado calculado: `status` (`NO_TEST`, `IN_PROGRESS`, `MAINTENANCE`), `levelId`, `workoutId`, `attempt`, `availableFrom`, `canTrainToday`, y la sesión a hacer. |
| `POST` | `/api/me/test` | Cuerpo `{reps}`. Registra el test y devuelve el nivel asignado. |
| `POST` | `/api/me/sessions` | Cuerpo `{workoutId, doneOn, sets:[{n, repsDone}]}`. Valida, calcula `passed`, guarda y devuelve `{passed, state}`. |
| `GET` | `/api/me/history` | Tests y sesiones, paginado. |

Validación de `POST /api/me/sessions`: `workoutId` debe ser la sesión que toca según el estado actual (si no, `409`); cada `n` debe existir en la sesión; `repsDone >= 0`. El backend recalcula `passed` y no se fía del cliente.

---

## 9. Frontend (fase 1)

Pantallas mínimas:
- **Test inicial**: entrada de reps máximas y asignación de nivel.
- **Hoy**: estado actual, sesión que toca, series con acción grande para marcar completada, temporizador de descanso entre series, entrada de repeticiones en la serie AMRAP. Si `today < availableFrom`, muestra aviso pero permite entrenar.
- **Resultado de sesión**: indica si pasó o se repite, y muestra la próxima fecha disponible.
- **Historial / progreso**: listado básico de tests y sesiones.
- **Completado**: pantalla simple de “Programa completado / mantenimiento” al superar `60+` (sin agenda semanal detallada).

Requisitos UX:
- Mobile-first, usable durante el entrenamiento.
- Botones grandes y flujo corto.
- Temporizador de descanso con Screen Wake Lock para evitar que se apague la pantalla durante los descansos.
- La sesión en curso se guarda en almacenamiento local y se puede recuperar al recargar; al terminar se persiste como registro.
- PWA (instalable/offline básico) como objetivo de fase 1.

---

## 10. Puntos abiertos

| # | Tema | Estado / valor provisional |
|---|---|---|
| 1 | **El 5 exacto en el test** | Confirmado: va al nivel `6-10`. |
| 2 | **"Descanso mínimo 1 día"** | Confirmado: día entero libre (`availableFrom = fecha + rest_after_days + 1`). Aplica también si falla. |
| 3 | **Descanso tras el test** | Confirmado para fase 1: sin espera; se puede empezar directamente. |
| 4 | **Reinicio de ciclo tras fallos** | Desactivado (`repeat_cycle_after_consecutive_fails = null`). Activar solo si se decide. |
| 5 | **Entrenar antes de `availableFrom`** | Confirmado: se permite con aviso (no bloqueo). Política configurable. |
| 6 | **Posibles erratas del PDF** | Sin corregir en JSON. Ver tabla siguiente. Cualquier corrección se aplica por capa aparte, previa decisión. |
| 7 | **Mantenimiento** | Fase 1: solo pantalla de completado/mantenimiento. Flujo semanal detallado queda para después. |
| 8 | **Sesión abandonada/a medias** | Confirmado: cuenta como fallida completa; se guardan solo las series realizadas con reps reales; la sesión se repite entera. |
| 9 | **Intento (`attempt`)** | Confirmado: `1 + nº de sesiones registradas con ese workoutId desde el último test`. Se reinicia tras test nuevo. |

### Posibles erratas del PDF (también en `meta.review_flags`)

| Dónde | Gravedad | Qué pasa |
|---|---|---|
| `26-30` D2 | media | `20,25,15,15` rompe el patrón de D1 (`14,18,14,14`) y D3 (`20,27,18,18`). |
| `41-45` D2 y D3, serie 7 | media | 22 y 22, mayores que la serie 6 (18 y 20); en el resto del programa la serie 7 es igual o menor que la 6. |
| `56-60` D2, series 5 y 6 | media | `24, 23`; en todo el PDF las series van en parejas iguales. |
| `46-50` D2, serie 7 | baja | 22 frente a 19 en las series 5 y 6. |
| `51-55` D1, serie 1 | baja | 30, igual que en `46-50` y `56-60`. |
| `60+` frente a `56-60` | baja | Mínimos de la serie al máximo casi iguales (55/59/60 contra 55/58/60). |
| `21-25` | baja | La serie 2 sale muy por encima del patrón; consistente en los 6 días, probablemente intencionado. |
| Test (5 exacto) | alta | El PDF no lo asigna (`<5` y `6-10`). Resuelto por decisión: va a `6-10`. |

---

## 11. Orden de desarrollo sugerido

### Fase 1 (frontend, sin backend)

1. Alinear documentación (este documento) con las decisiones cerradas.
2. Base técnica frontend: React + TS + Vite, TanStack Query, React Router, Vitest; limpiar plantilla.
3. Modelar el programa en TS: tipos, carga del JSON, índices por nivel/sesión, validación básica, capa de correcciones vacía.
4. Implementar `computeState` como función pura con tests unitarios (casos mínimos de §7).
5. Definir `TrainingRepository` y su implementación en almacenamiento local.
6. Construir la UI mobile-first (test, hoy, resultado, historial/progreso, completado) sobre el repositorio y el dominio.
7. Pulir PWA/UX móvil: sesión en curso persistente, Wake Lock, accesibilidad básica.
8. Verificar con tests/lint/typecheck y actualizar esta spec si hay decisiones nuevas.

### Fase 2 (cuando se pida)

1. Proyecto Spring Boot: cargar y validar `progresion_flexiones.json` al arrancar.
2. Portar `computeState` a Java con tests equivalentes.
3. Esquema en Flyway y repositorios.
4. Endpoints y auth con JWT propio emitido y validado por Spring Boot.
5. Conectar frontend a la API mediante una implementación API de `TrainingRepository`.
6. Después, si hace falta: mantenimiento detallado, gráficas de progreso, recordatorios.
