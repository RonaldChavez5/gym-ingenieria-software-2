# Gym · Ingeniería de Software II

Aplicación para que un coach gestione sus alumnos, asigne rutinas y planes de alimentación, y comparta imágenes o videos de ejercicios. Cada alumno consulta sus indicaciones asignadas.

## Estado

- **Acceso, alumnos y rutinas (integrante 1):** backend Spring Boot con registro, login con JWT de 15 minutos, BCrypt, roles COACH/ALUMNO con 401 y 403 diferenciados, asignación coach–alumno, catálogo de ejercicios y CRUD de rutinas con control optimista de versión. Persistencia JDBC (H2 o PostgreSQL), CORS, errores sin trazas y secretos por variables de entorno. Incluye 66 pruebas de dominio y aplicación, pruebas HTTP con MockMvc, OpenAPI y colección Postman.
- **Alimentación y contenido (integrante 2):** CRUD de planes y contenido multimedia con controladores REST, validación, permisos JWT, repositorios JDBC y control atómico de versiones. Incluye 32 comprobaciones de dominio y aplicación y pruebas de integración HTTP con H2.

## Ejecución

Requiere JDK 17 o superior y Maven 3.9.

```sh
git clone https://github.com/RonaldChavez5/gym-ingenieria-software-2.git
cd gym-ingenieria-software-2/backend
cp .env.example .env          # cambiar valores; JWT_SECRET con: openssl rand -base64 48
mvn spring-boot:run
```

- API: <http://localhost:8080/api> · Swagger UI: <http://localhost:8080/swagger-ui.html> · Salud: <http://localhost:8080/actuator/health>
- Pruebas: `mvn test` (completas) o `sh backend/probar.sh` (dominio y aplicación, sin Maven).
- Variables de entorno y detalles: [backend](backend/README.md). Colección Postman: [api](api/README.md).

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
| Diseño web y móvil | [Wireframes](frontend/README.md) |
| Contrato de acceso y rutinas (16 operaciones) | [OpenAPI](api/openapi-acceso-rutinas.yaml) |
| Contrato de alimentación (ocho operaciones) | [OpenAPI](api/openapi-alimentacion.yaml) |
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

El [tablero GitHub Projects](https://github.com/users/RonaldChavez5/projects/2) contiene las diez historias con responsable y versión. Quedan pendientes la sesión real de Planning Poker, el acceso del profesor y la revisión de los pull requests antes de integrar a `main`. El cliente funcional corresponde al Prototipo 2; este prototipo entrega sus wireframes.
