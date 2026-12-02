# Gym · Ingeniería de Software II

Aplicación para que un coach gestione sus alumnos, asigne rutinas y planes de alimentación, y comparta imágenes o videos de ejercicios. Cada alumno consulta sus indicaciones asignadas.

## Estado

- **Acceso, alumnos y rutinas (integrante 1):** backend Spring Boot con registro, login con JWT de 15 minutos, BCrypt, roles COACH/ALUMNO con 401 y 403 diferenciados, asignación coach–alumno, catálogo de ejercicios y CRUD de rutinas con control optimista de versión. Persistencia JDBC (H2 o PostgreSQL), CORS, errores sin trazas y secretos por variables de entorno. Incluye pruebas JUnit de dominio y aplicación (con fakes y con Mockito), pruebas HTTP reales, OpenAPI y colección Postman.
- **Cliente web (Prototipo 2):** React + TypeScript con MVVM. Inicio de sesión real con JWT en memoria, cabecera Bearer, navegación por rol, cierre de sesión, manejo de 401 (vuelve al inicio de sesión) y 403 (mensaje de permiso), selección de alumno del coach, listado, detalle, creación y edición de planes, consulta del alumno y estados de cargando, vacío, error y éxito. Los conflictos 409 conservan la edición y permiten recargar la versión vigente.
- **Alimentación y contenido (integrante 2):** CRUD de planes y contenido multimedia con controladores REST, validación, permisos JWT, repositorios JDBC y control atómico de versiones. Incluye 32 comprobaciones de dominio y aplicación y pruebas de integración HTTP con H2.

## Ejecución en local

Requiere JDK 17 o superior, Maven 3.9 y Node.js 22.12 o superior.

```sh
git clone https://github.com/RonaldChavez5/gym-ingenieria-software-2.git
cd gym-ingenieria-software-2

# 1. Backend (terminal 1)
cd backend
cp .env.example .env          # cambiar valores; JWT_SECRET con: openssl rand -base64 48
mvn spring-boot:run           # http://localhost:8080

# 2. Cliente web (terminal 2)
cd frontend
npm ci
cp .env.example .env.local    # VITE_API_URL=http://localhost:8080/api
npm run dev                   # http://localhost:5173
```

Con los valores de `backend/.env.example` se crean al arrancar un coach (`COACH_*`) y un alumno asignado a él (`DEMO_ALUMNO_*`). Inicie sesión en el cliente con cualquiera de las dos cuentas.

- API: <http://localhost:8080/api> · Swagger UI: <http://localhost:8080/swagger-ui.html> · Salud: <http://localhost:8080/actuator/health>
- Variables de entorno: [backend](backend/README.md#variables-de-entorno) y [cliente](frontend/README.md#ejecutar-en-local). Colección Postman: [api](api/README.md).

## Pruebas y cobertura

| Parte | Todas las pruebas | Cobertura |
|---|---|---|
| Backend | `cd backend && mvn test` | `cd backend && mvn verify` → `backend/target/site/jacoco/index.html` (falla si dominio o aplicación bajan del 70 %) |
| Cliente | `cd frontend && npm ci && npm test` | — |

Ninguna prueba necesita preparar datos a mano ni tener el backend en marcha. Detalle por tipo: [backend](backend/README.md#pruebas) y [cliente](frontend/README.md#pruebas).

## Documentación

| Entregable | Archivo |
|---|---|
| División del trabajo | [Responsabilidades](Division_trabajo_Gym_Prototipo1.pdf) |
| Visión, roles, permisos e historias HU01–HU05 | [Requisitos de acceso y rutinas](docs/requisitos-acceso-rutinas.md) |
| Historias HU06–HU10 | [Requisitos y aceptación](docs/requisitos-alimentacion.md) |
| MVP y versiones | [Story map](docs/story-map.md) |
| Glosario, contextos, agregados, clases y Builder | [Dominio](docs/dominio.md) |
| Componentes, estilos, modelo de cliente, agregado Rutina, SOLID, Adapter, seguridad y TLS | [Arquitectura](docs/arquitectura.md) |
| Seguridad y disponibilidad | [Calidad de acceso y rutinas](docs/calidad-acceso-rutinas.md) |
| Rendimiento e integración | [Calidad](docs/calidad-alimentacion.md) |
| Navegación y estados | [Experiencia de usuario](docs/experiencia-usuario.md) |
| Cliente web: ejecución, pruebas, arquitectura y wireframes | [Cliente](frontend/README.md) |
| Prototipo 2 · acceso: pruebas, trazabilidad HU02, cobertura y breakpoints | [Acceso en el Prototipo 2](docs/prototipo2-acceso.md) |
| Prototipo 2 · alimentación: pruebas, trazabilidad y depuración | [Alimentación en el Prototipo 2](docs/prototipo2-alimentacion.md) |
| Prototipo 2 · documento técnico consolidado | [Informe](docs/prototipo2.pdf) |
| Contrato consolidado de la API (24 operaciones) | [openapi.yaml](api/openapi.yaml) |
| Contratos por módulo (referencia) | [Acceso y rutinas](api/openapi-acceso-rutinas.yaml) · [Alimentación](api/openapi-alimentacion.yaml) |
| Pruebas Postman | [Colección](api/postman/gym.postman_collection.json) |
| Requisitos de entrega global | [Lista de verificación](docs/README.md) |

## Equipo

| Responsable | Alcance |
|---|---|
| Pablo Luna | Acceso, JWT, alumnos, rutinas, arquitectura y configuración común. |
| Ronald Chávez | Alimentación, contenido, DDD, wireframes de su módulo y consolidación de OpenAPI, Postman y documento. |
| Ambos | MVP, Planning Poker, revisión de pull requests, integración y sustentación. |

Seguir la [guía de contribución](CONTRIBUTING.md). Trabajar en ramas y revisar los cambios antes de integrarlos. No subir secretos ni archivos `.env`.

## Entrega conjunta

La API integrada está documentada en [openapi.yaml](api/openapi.yaml), con 24 operaciones. La [colección Postman](api/postman/gym.postman_collection.json) contiene 67 peticiones. El [documento consolidado](docs/documento-final.pdf) reúne requisitos, UX, arquitectura, dominio, API, pruebas y riesgos.

El [tablero GitHub Projects](https://github.com/users/RonaldChavez5/projects/2) contiene las diez historias con responsable y versión. Los módulos están integrados en `main` mediante pull requests revisados. El documento anterior corresponde al Prototipo 1. El Prototipo 2 incorpora el cliente funcional y su [informe técnico](docs/prototipo2.pdf).


## Cierre del Prototipo 2

El flujo funcional y sus pruebas están disponibles en la rama `feature/prototipo2-alimentacion`. La revisión cruzada, el video con la intervención de ambos integrantes y la etiqueta final `v0.2.0` completan la entrega conjunta. El recorrido del video y las evidencias técnicas están en [alimentación](docs/prototipo2-alimentacion.md).
