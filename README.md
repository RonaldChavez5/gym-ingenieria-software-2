# Gym · Ingeniería de Software II

[![CI](https://github.com/RonaldChavez5/gym-ingenieria-software-2/actions/workflows/ci.yml/badge.svg)](https://github.com/RonaldChavez5/gym-ingenieria-software-2/actions/workflows/ci.yml)

Aplicación para que un coach gestione a sus alumnos y les asigne planes de alimentación (y, desde la API, rutinas y contenido de ejercicios). Cada alumno inicia sesión y consulta las indicaciones que su coach le asignó. Versión entregada: **`v1.0.0`**.

## Flujo principal de la versión 1.0

| # | Historia | Qué hace el usuario |
|---|---|---|
| 1 | **HU02** · Inicio de sesión y roles | Coach y alumno inician sesión; cada uno ve solo su sección. Si un alumno entra a una sección de coach, el servidor responde 403 y el cliente muestra «Acceso no autorizado». |
| 2 | **HU06** · Asignar plan de alimentación | El coach elige un alumno de «Mis alumnos» y le crea un plan con comidas y porciones. |
| 3 | **HU08** · Consultar mi alimentación | El alumno ve los planes que su coach le asignó. |

| Inicio de sesión | Coach: detalle del plan | Alumno: mi alimentación | Caso sin permiso (403) |
|---|---|---|---|
| ![Inicio de sesión](docs/evidencias/prototipo2/login.png) | ![Detalle del coach](docs/evidencias/prototipo2/detalle-coach.png) | ![Vista del alumno](docs/evidencias/prototipo2/alumno.png) | ![Sin permiso](docs/evidencias/prototipo2/permiso.png) |

**Pendientes** (implementadas en la API y probadas, sin pantalla en el cliente): HU01 registro de alumno, HU03 asignación y revocación coach–alumno (el cliente solo lista), HU04 y HU05 rutinas, HU07 eliminación de planes, HU09 y HU10 contenido de ejercicios.

## Arquitectura de contenedores

```mermaid
flowchart LR
    U([Usuario]) -->|HTTP :5173| C["Cliente web<br/>React + Vite<br/>(npm run dev)"]
    C -->|"REST + JWT Bearer<br/>http://localhost:8080/api"| B
    subgraph compose["docker compose"]
        B["backend<br/>Spring Boot 3 · Java 17<br/>imagen gym-api"] -->|"JDBC :5432<br/>red interna"| D[("db<br/>PostgreSQL 16")]
        D --- V[(volumen datos-db)]
    end
```

- **backend**: imagen de dos etapas (`backend/Dockerfile`): Maven compila y la imagen final solo lleva el JRE y el jar, con un usuario sin privilegios.
- **db**: PostgreSQL con volumen para los datos y *healthcheck* (`pg_isready`). El backend espera a que esté sano (`depends_on: condition: service_healthy`). El puerto de la base de datos no se publica fuera de Compose.
- **cliente**: corre como en el Prototipo 2 y apunta al backend que levanta Compose.

## Ejecución con Docker (recomendada)

Requiere Docker con Compose v2. Desde un clon limpio:

```sh
git clone https://github.com/RonaldChavez5/gym-ingenieria-software-2.git
cd gym-ingenieria-software-2
cp .env.example .env
docker compose up --build
```

El backend queda en <http://localhost:8080> con un coach y una alumna de ejemplo creados al arrancar. Para el cliente, en otra terminal:

```sh
cd frontend
npm ci
cp .env.example .env.local    # VITE_API_URL=http://localhost:8080/api
npm run dev                   # http://localhost:5173
```

| Cuenta de ejemplo | Correo | Clave |
|---|---|---|
| Coach | `coach@gym.local` | `CambieEstaClave123` |
| Alumna (Ana Pérez) | `alumno@gym.local` | `CambieEstaClave456` |

- API: <http://localhost:8080/api> · Swagger UI: <http://localhost:8080/swagger-ui.html> · Salud: <http://localhost:8080/actuator/health>
- Detener: `docker compose down`. Borrar también los datos: `docker compose down -v`.

### Ejecución sin Docker

Requiere JDK 17 o superior, Maven 3.9 y Node.js 22.12 o superior. Sin `DB_URL` el backend usa H2 en memoria.

```sh
cd backend
cp .env.example .env
mvn spring-boot:run           # http://localhost:8080
```

## Variables de entorno

Las lee `compose.yaml` desde `.env` en la raíz (copia de [`.env.example`](.env.example)). `.env` nunca se sube.

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Base de datos que crea el servicio `db` y con la que se conecta el backend | `gym`, `gym`, `cambie-…` |
| `JWT_SECRET` | Clave HMAC de los JWT. Obligatoria, mínimo 32 bytes (`openssl rand -base64 48`) | — |
| `JWT_DURACION` | Vida del token (ISO-8601, máximo `PT1H`) | `PT15M` |
| `CORS_ORIGINS` | Orígenes del cliente permitidos, separados por comas | `http://localhost:5173` |
| `COACH_NOMBRE`, `COACH_EMAIL`, `COACH_PASSWORD` | Cuenta de coach de la demostración | `coach@gym.local` |
| `DEMO_ALUMNO_NOMBRE`, `DEMO_ALUMNO_EMAIL`, `DEMO_ALUMNO_PASSWORD` | Alumno de ejemplo asignado al coach | `alumno@gym.local` |
| `VITE_API_URL` (cliente, `frontend/.env.local`) | URL base de la API | `http://localhost:8080/api` |

Detalle de las variables solo del backend (perfil HTTPS, H2): [backend/README.md](backend/README.md#variables-de-entorno).

## Pruebas

| Parte | Comando | Qué incluye |
|---|---|---|
| Backend | `cd backend && mvn verify` | Pruebas unitarias (dominio y aplicación, con fakes y Mockito), integración HTTP real con Spring Boot, reporte de JaCoCo en `backend/target/site/jacoco/index.html` y meta de 70 % de líneas en dominio y aplicación |
| Cliente | `cd frontend && npm ci && npm test` | ViewModels e integración del cliente HTTP con MSW |

Ninguna prueba necesita datos preparados a mano ni el backend en marcha.

### Historias del flujo principal y sus pruebas

| Historia | Backend | Cliente |
|---|---|---|
| HU02 · Inicio de sesión y roles | `ApiSeguridadHttpTest`: `login_conCredencialesValidas_responde200ConTokenBearerDeVidaCorta`, `listaDeAlumnos_conTokenDeAlumno_responde403PorRolInsuficiente`, `misRutinas_conTokenDeCoach_responde403PorRolInsuficiente` | `LoginViewModel.test.ts`: «con credenciales válidas guarda la sesión en memoria y navega a la pantalla del rol» |
| HU06 · Asignar plan | `ApiAlimentacionHttpTest`: `crearDevuelve201LocationYDetallePersistido`, `coachSinAsignacionNoPuedeCrearPlan` | `RepositorioAlimentacion.integracion.test.ts`: «crea con Bearer y cuerpo de contrato; consulta el detalle persistido» |
| HU08 · Consultar mi alimentación | `ApiAlimentacionHttpTest`: `alumnoConsultaSuPlanYNoPuedeModificarlo`, `alumnoSinPlanesRecibeListaVacia` | `RepositorioAlimentacion.integracion.test.ts`: «lista los planes propios del alumno y envía paginación» |

## Integración continua

- [`ci.yml`](.github/workflows/ci.yml) corre en cada pull request y en cada push a `main` con tres jobs: **backend** (`mvn verify` y el reporte de cobertura como artefacto `cobertura-jacoco`), **cliente** (`npm ci`, `npm test`, `npm run build`) e **imagen** (construye la imagen de Docker sin publicarla).
- `main` está protegida con un ruleset: exige pull request y los tres checks en verde.
- [`release.yml`](.github/workflows/release.yml): al crear una etiqueta `vX.Y.Z`, vuelve a probar, publica la imagen en `ghcr.io/ronaldchavez5/gym-ingenieria-software-2/gym-api` y crea la release con el jar adjunto.

## Documentación

| Entregable | Archivo |
|---|---|
| Visión, roles, permisos e historias HU01–HU05 | [Requisitos de acceso y rutinas](docs/requisitos-acceso-rutinas.md) |
| Historias HU06–HU10 | [Requisitos y aceptación](docs/requisitos-alimentacion.md) |
| MVP y versiones | [Story map](docs/story-map.md) |
| Glosario, contextos, agregados, clases y Builder | [Dominio](docs/dominio.md) |
| Componentes, estilos, SOLID, Adapter, seguridad y TLS | [Arquitectura](docs/arquitectura.md) |
| Seguridad y disponibilidad | [Calidad de acceso y rutinas](docs/calidad-acceso-rutinas.md) |
| Rendimiento e integración | [Calidad de alimentación](docs/calidad-alimentacion.md) |
| Navegación y estados | [Experiencia de usuario](docs/experiencia-usuario.md) |
| Cliente web: arquitectura MVVM y wireframes | [Cliente](frontend/README.md) |
| Prototipo 2: pruebas, trazabilidad, cobertura y depuración | [Acceso](docs/prototipo2-acceso.md) · [Alimentación](docs/prototipo2-alimentacion.md) · [Informe](docs/prototipo2.pdf) |
| Prototipo 1: documento consolidado | [Documento](docs/documento_final.pdf) |
| Contrato de la API (24 operaciones) y colección Postman | [openapi.yaml](api/openapi.yaml) · [Postman](api/postman/gym.postman_collection.json) |

## Equipo

| Responsable | Alcance |
|---|---|
| Pablo Luna | Acceso, JWT, alumnos, rutinas, arquitectura, cliente base (sesión y HTTP), contenedores e integración continua. |
| Ronald Chávez | Alimentación, contenido, DDD, pantallas de alimentación del cliente, OpenAPI y Postman. |
| Ambos | MVP, Planning Poker, revisión de pull requests, integración, documentos y videos. |

Seguir la [guía de contribución](CONTRIBUTING.md): ramas, pull requests revisados y Conventional Commits. No subir secretos ni archivos `.env`.
